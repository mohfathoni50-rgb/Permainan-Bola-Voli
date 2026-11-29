import { useState } from 'react';
import { ArrowRight, Box, ClipboardCheck, Compass, Play } from 'lucide-react';
import { LEARNING_OBJECTIVES, type SectionId } from '../data/volleyballData';

interface HeroSectionProps {
  onNavigate: (section: SectionId) => void;
  progressPercent: number;
  completedSteps: number;
  totalSteps: number;
}

export function HeroSection({
  onNavigate,
  progressPercent,
  completedSteps,
  totalSteps,
}: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section aria-labelledby="hero-heading" className="py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* 2-Column Hero Split */}
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Content Column */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                <span>PJOK Kelas VIII SMP/MTs</span>
                <span aria-hidden="true">·</span>
                <span>Kurikulum Merdeka Fase D</span>
                <span aria-hidden="true">·</span>
                <span>Media Pembelajaran Interaktif</span>
              </div>

              <h1
                id="hero-heading"
                className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12] [text-wrap:balance]"
              >
                Kuasai Teknik Dasar Permainan Bola Voli Secara Visual &amp; 3D
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
                Pelajari peraturan lapangan, simulasi rotasi posisi pemain, analisis anatomi gerak
                teknik dasar melalui animasi 3D interaktif yang dapat diputar 360°, hingga evaluasi
                pemahaman mandiri.
              </p>

              {/* Primary & Secondary Actions */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('animasi3d')}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  Tonton Animasi 3D
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('materi')}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  Pelajari Materi &amp; Lapangan
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Learning Progress Strip */}
            <div className="mt-8 border-t border-slate-100 pt-5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                <span>Progres Eksplorasi Belajar</span>
                <span className="font-mono tabular-nums text-slate-900">
                  {completedSteps}/{totalSteps} Target ({progressPercent}%)
                </span>
              </div>
              <div
                className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Progres belajar bola voli"
              >
                <div
                  className="h-full rounded-full bg-orange-600 transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Right Media Column */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 lg:col-span-6 min-h-[280px] sm:min-h-[360px]">
            {!imgError ? (
              <img
                src="/src/assets/images/hero_volleyball_action_1795919527182.jpg"
                alt="Siswa SMP bermain bola voli di dalam gedung olahraga dengan bola di atas net"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover lg:h-full"
              />
            ) : (
              <div className="flex h-full min-h-[320px] flex-col items-center justify-center bg-gradient-to-br from-blue-900 via-slate-900 to-orange-900 p-8 text-center text-white">
                <Box className="h-12 w-12 text-orange-400" aria-hidden="true" />
                <p className="mt-3 font-display text-lg font-bold">Permainan Bola Voli Kelas 8</p>
                <p className="mt-1 text-sm text-slate-300">
                  6 Teknik Dasar · Lapangan 18×9m · Simulasi Animasi 3D
                </p>
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white">
              <p className="text-xs font-medium text-orange-300">
                Modul Interaktif · 6 Teknik Dasar
              </p>
              <p className="mt-1 font-display text-lg font-bold">
                Passing, Servis, Smash &amp; Bendungan dalam Tampilan 3D
              </p>
            </div>
          </div>
        </div>

        {/* Tujuan Pembelajaran & Quick Access Strip Below Hero Split */}
        <div className="mt-10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-blue-700">
                Kurikulum Merdeka Fase D · PJOK Kelas VIII
              </p>
              <h2 className="mt-0.5 font-display text-xl font-bold text-slate-900">
                Tujuan Pembelajaran
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tujuan')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
            >
              Lihat Capaian &amp; Indikator Lengkap
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {LEARNING_OBJECTIVES.map((obj) => (
              <div
                key={obj.code}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono font-semibold text-blue-700">
                    <span>{obj.code}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-sans text-slate-500">{obj.focus}</span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-slate-900">
                    {obj.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{obj.description}</p>
                </div>
              </div>
            ))}

            {/* Quick Jump Action Card */}
            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-900 p-5 text-white">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-orange-300">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>Akses Cepat Evaluasi</span>
                </div>
                <h3 className="mt-2 font-display text-base font-bold">
                  Uji Pemahaman Materi
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  Selesaikan 10 soal pilihan ganda dengan pembahasan langsung untuk mengukur penguasaan materi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('evaluasi')}
                className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
              >
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                Mulai Kuis Sekarang
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
