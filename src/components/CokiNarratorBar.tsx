import { useEffect, useRef, useState } from 'react';
import { FileText, Loader2, Mic, Pause, Play, Square, Volume2 } from 'lucide-react';

interface CokiNarratorBarProps {
  title: string;
  subtitle: string;
  script: string;
  mode: string;
  compact?: boolean;
  onPlaybackChange?: (active: boolean) => void;
}

// Global singleton playback coordinator so only one narrator audio plays at a time
let activeStopCallback: (() => void) | null = null;
const clientAudioCache = new Map<string, string>();

export function stopAllNarratorAudio() {
  if (activeStopCallback) {
    activeStopCallback();
    activeStopCallback = null;
  }
}

export function CokiNarratorBar({
  title,
  subtitle,
  script,
  mode,
  compact = false,
  onPlaybackChange,
}: CokiNarratorBarProps) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing' | 'paused' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mountedRef = useRef(true);

  const cleanupPlayback = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (mountedRef.current) {
      setStatus((prev) => (prev === 'error' ? 'error' : 'idle'));
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Notify parent when narrator audio is actively speaking or loading
  useEffect(() => {
    onPlaybackChange?.(status === 'loading' || status === 'playing');
  }, [status, onPlaybackChange]);

  // Stop audio when script changes (e.g., switching question, technique, or section)
  useEffect(() => {
    cleanupPlayback();
    setErrorMsg(null);
    setStatus('idle');
  }, [script]);

  const handlePlayOrToggle = async () => {
    if (status === 'playing' && audioRef.current) {
      audioRef.current.pause();
      setStatus('paused');
      return;
    }
    if (status === 'paused' && audioRef.current) {
      try {
        await audioRef.current.play();
        setStatus('playing');
      } catch {
        setStatus('idle');
      }
      return;
    }

    stopAllNarratorAudio();
    activeStopCallback = cleanupPlayback;
    setErrorMsg(null);
    setStatus('loading');

    const cacheKey = `male-v3:${mode}:${script}`;
    try {
      let dataUrl = clientAudioCache.get(cacheKey);

      if (!dataUrl) {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: script, mode }),
        });
        const payload = (await res.json()) as {
          audioBase64?: string;
          mimeType?: string;
          error?: string;
        };
        if (!res.ok || !payload.audioBase64) {
          throw new Error(
            payload.error || 'Gagal memuat suara penjelas dari server.'
          );
        }
        const mime = payload.mimeType || 'audio/wav';
        dataUrl = `data:${mime};base64,${payload.audioBase64}`;
        clientAudioCache.set(cacheKey, dataUrl);
      }

      if (!mountedRef.current) return;

      const audio = new Audio(dataUrl);
      audioRef.current = audio;

      audio.onended = () => {
        if (mountedRef.current) {
          setStatus('idle');
        }
        audioRef.current = null;
      };
      audio.onerror = () => {
        if (mountedRef.current) {
          setStatus('error');
          setErrorMsg('Berkas audio tidak dapat diputar pada peramban.');
        }
        audioRef.current = null;
      };

      await audio.play();
      if (mountedRef.current) {
        setStatus('playing');
      }
    } catch (err) {
      if (!mountedRef.current) return;
      setStatus('error');
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Terjadi kendala saat menyiapkan suara penjelas.'
      );
    }
  };

  const handleBrowserVoiceFallback = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setErrorMsg('Peramban ini tidak mendukung pemutar suara bawaan.');
      return;
    }
    stopAllNarratorAudio();
    activeStopCallback = cleanupPlayback;
    setErrorMsg(null);

    const utter = new SpeechSynthesisUtterance(script);
    utter.lang = 'id-ID';
    utter.rate = 1.0;
    utter.pitch = 0.78;
    const voices = window.speechSynthesis.getVoices();
    const idVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('id'));
    const maleIdVoice =
      idVoices.find(
        (v) =>
          /ardi|andika|budi|dimas|male|pria|laki/i.test(v.name) &&
          !/gadis|damayanti|female|wanita/i.test(v.name)
      ) ??
      idVoices.find((v) => !/gadis|damayanti|female|wanita/i.test(v.name)) ??
      idVoices[0] ??
      voices.find((v) => /male|david|mark|daniel|george/i.test(v.name)) ??
      voices[0];
    if (maleIdVoice) {
      utter.voice = maleIdVoice;
    }
    utter.onend = () => {
      if (mountedRef.current) setStatus('idle');
    };
    utter.onerror = () => {
      if (mountedRef.current) setStatus('idle');
    };
    setStatus('playing');
    window.speechSynthesis.speak(utter);
  };

  const handleStop = () => {
    cleanupPlayback();
    setStatus('idle');
  };

  return (
    <div
      className={`rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 via-white to-orange-50/70 ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white">
            <Mic className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-blue-800">
              <span>{title}</span>
              <span aria-hidden="true">·</span>
              <span className="text-orange-700">Suara Pria · Gaya Presenter Coki Sitohang</span>
            </div>
            <p className="mt-0.5 text-sm font-medium text-slate-800">{subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePlayOrToggle}
            disabled={status === 'loading'}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            {status === 'loading' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Menyiapkan Suara...
              </>
            ) : status === 'playing' ? (
              <>
                <Pause className="h-4 w-4" aria-hidden="true" />
                Jeda Suara
              </>
            ) : status === 'paused' ? (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                Lanjutkan
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                Dengarkan Penjelasan
              </>
            )}
          </button>

          {(status === 'playing' || status === 'paused') && (
            <button
              type="button"
              onClick={handleStop}
              aria-label="Hentikan suara penjelas"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Square className="h-3.5 w-3.5" aria-hidden="true" />
              Stop
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            aria-expanded={showTranscript}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            {showTranscript ? 'Tutup Naskah' : 'Naskah'}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={handleBrowserVoiceFallback}
            className="font-semibold text-blue-700 underline hover:text-blue-900"
          >
            Putar via Suara Peramban
          </button>
        </div>
      )}

      {showTranscript && (
        <p className="mt-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
          {script}
        </p>
      )}
    </div>
  );
}
