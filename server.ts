import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Simple bounded cache so repeated clicks on the same narration are instant
const ttsCache = new Map<string, string>();
const MAX_CACHE_ENTRIES = 60;

function setCachedAudio(key: string, base64Wav: string) {
  if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) {
      ttsCache.delete(oldestKey);
    }
  }
  ttsCache.set(key, base64Wav);
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Server-side Text-to-Speech endpoint (Coki Sitohang presenter style via Gemini TTS)
  app.post('/api/tts', async (req, res) => {
    try {
      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const mode = typeof req.body?.mode === 'string' ? req.body.mode.trim() : 'narasi';

      if (!rawText) {
        res.status(400).json({ error: 'Teks narasi tidak boleh kosong.' });
        return;
      }

      const clippedText = rawText.slice(0, 3600);
      const cacheKey = `male-v3:${mode}:${clippedText}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
        return;
      }

      const ai = getAiClient();

      const stylePrompt =
        'Adult Indonesian male (laki-laki / pria) television presenter and MC voice with a clear, warm, resonant baritone tone inspired by Coki Sitohang. Speak fluent standard Bahasa Indonesia with crisp diction, confident broadcasting cadence, friendly enthusiasm, and motivating pacing for students.';

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: clippedText,
                speechMetadata: {
                  style: stylePrompt,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Fenrir' },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({
          error: 'Layanan suara tidak mengembalikan data audio. Silakan coba lagi.',
        });
        return;
      }

      setCachedAudio(cacheKey, base64Audio);
      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav', cached: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error('[TTS error]:', message);
      if (message === 'GEMINI_API_KEY_MISSING') {
        res.status(503).json({
          error:
            'Kunci layanan suara AI belum terpasang di Settings > Secrets pada server.',
          code: 'API_KEY_MISSING',
        });
        return;
      }
      if (/403|PERMISSION_DENIED|API_KEY_INVALID|API key not valid/i.test(message)) {
        res.status(403).json({
          error:
            'Akses layanan suara AI ditolak. Periksa GEMINI_API_KEY di panel Settings > Secrets.',
          code: 'API_KEY_INVALID',
        });
        return;
      }
      if (/429|RESOURCE_EXHAUSTED/i.test(message)) {
        res.status(429).json({
          error:
            'Kuota layanan suara AI sementara penuh. Silakan tunggu beberapa saat lalu coba lagi.',
          code: 'RATE_LIMIT',
        });
        return;
      }
      res.status(500).json({
        error: 'Gagal menghasilkan narasi suara. Silakan coba beberapa saat lagi.',
      });
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    // Fallback to index.html for any unmatched non-API route in dev
    app.use(async (req, res, next) => {
      if (req.originalUrl.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        const template = fs.readFileSync(indexPath, 'utf-8');
        const html = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e) {
        next(e);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VoliLab 8 SMPN 3 Balung server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
