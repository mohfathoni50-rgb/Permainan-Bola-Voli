import { ArrowLeft, ArrowRight, CheckCircle2, Target, Users } from 'lucide-react';
import {
  CAPAIAN_PEMBELAJARAN,
  LEARNING_OBJECTIVES,
  PANCASILA_PROFILES,
  VOICE_SCRIPTS,
  type SectionId,
  type TechniqueId,
} from '../data/volleyballData';
import { CokiNarratorBar } from './CokiNarratorBar';

interface TujuanSectionProps {
  onNavigate: (section: SectionId) => void;
  onOpenIn3D: (techId: TechniqueId) => void;
  progressPercent: number;
}

export function TujuanSection({
  onNavigate,
  onOpenIn3D,
  progressPercent,
}: TujuanSectionProps) {
  return (
    <section aria-labelledby="tujuan-heading" className="py-10">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        {/* Header & Module Identity */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-blue-700">
              PJOK Kelas VIII · Kurikulum Merdeka Fase D
            </p>
            <h1
              id="tujuan-heading"
              className="mt-1 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl"
            >
              Capaian &amp; Tujuan Pembelajaran Bola Voli
            </h1>
          </div>
          <div className="text-sm font-medium text-slate-600">
            Progres Belajar Anda:{' '}
            <span className="font-mono font-bold text-blue-700 tabular-nums">
              {progressPercent}%
            </span>
          </div>
        </div>

        <CokiNarratorBar
          title="Narasi Tujuan Pembelajaran"
          subtitle="Dengarkan pengantar Capaian & Tujuan Pembelajaran Bola Voli SMPN 3 Balung"
          script={VOICE_SCRIPTS.tujuan}
          mode="tujuan"
        />

        {/* Capaian Pembelajaran (CP) Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <span>{CAPAIAN_PEMBELAJARAN.elemen}</span>
            <span aria-hidden="true">·</span>
            <span>{CAPAIAN_PEMBELAJARAN.fase}</span>
            <span aria-hidden="true">·</span>
            <span>{CAPAIAN_PEMBELAJARAN.materi}</span>
          </div>
          <h2 className="mt-2 font-display text-lg font-bold text-slate-900">
            Capaian Pembelajaran (CP)
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base">
            {CAPAIAN_PEMBELAJARAN.deskripsi}
          </p>
        </div>

        {/* Daftar Tujuan Pembelajaran (TP) & IKTP */}
        <div>
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-700" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-slate-900">
              Tujuan Pembelajaran &amp; Indikator Ketercapaian
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
            {LEARNING_OBJECTIVES.map((tp) => (
              <article
                key={tp.code}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
                    <span className="font-mono font-bold text-blue-700">{tp.code}</span>
                    <span>{tp.focus}</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                    {tp.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {tp.description}
                  </p>

                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Indikator Ketercapaian (IKTP)
                    </p>
                    <ul className="mt-2.5 space-y-2">
                      {tp.indicators.map((ind) => (
                        <li
                          key={ind}
                          className="flex items-start gap-2 text-sm text-slate-700"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                            aria-hidden="true"
                          />
                          <span>{ind}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      tp.targetTechnique
                        ? onOpenIn3D(tp.targetTechnique)
                        : onNavigate(tp.targetSection)
                    }
                    className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
                  >
                    {tp.actionLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Dimensi Profil Pelajar Pancasila */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-orange-600" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Nilai Karakter &amp; Profil Pelajar Pancasila
            </h2>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {PANCASILA_PROFILES.map((item) => (
              <div
                key={item.dimension}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <p className="font-display text-sm font-bold text-slate-900">
                  {item.dimension}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {item.application}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Module Navigation */}
        <div className="flex items-center justify-between border-t border-slate-200 pt-6">
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke Beranda
          </button>
          <button
            type="button"
            onClick={() => onNavigate('materi')}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Lanjut ke Materi &amp; Lapangan
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
