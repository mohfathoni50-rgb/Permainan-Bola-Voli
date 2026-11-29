import { useState } from 'react';
import { AlertTriangle, CheckCircle, Eye, Play } from 'lucide-react';
import { TECHNIQUES, VOICE_SCRIPTS, type TechniqueId } from '../data/volleyballData';
import { CokiNarratorBar } from './CokiNarratorBar';

interface TechniqueGalleryProps {
  onOpenIn3D: (techniqueId: TechniqueId) => void;
}

export function TechniqueGallery({ onOpenIn3D }: TechniqueGalleryProps) {
  const [selectedTechId, setSelectedTechId] = useState<TechniqueId>('passing-bawah');
  const [activeHotspotId, setActiveHotspotId] = useState<string>('pb-1');
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const technique = TECHNIQUES.find((t) => t.id === selectedTechId) ?? TECHNIQUES[0];
  const activeHotspot =
    technique.hotspots.find((h) => h.id === activeHotspotId) ?? technique.hotspots[0];

  const handleSelectTech = (id: TechniqueId) => {
    setSelectedTechId(id);
    const next = TECHNIQUES.find((t) => t.id === id);
    if (next && next.hotspots.length > 0) {
      setActiveHotspotId(next.hotspots[0].id);
    }
  };

  return (
    <div className="pt-8 border-t border-slate-200">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-blue-700">Bagian 03 · Galeri Visual Teknik Dasar</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Anatomi Gerak &amp; Analisis 6 Teknik Dasar
          </h2>
        </div>
        <p className="text-sm text-slate-600">
          Klik titik nomor pada gambar untuk melihat detail posisi tubuh
        </p>
      </div>

      {/* Technique Selector Segmented Tabs */}
      <div
        className="mt-5 flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1.5"
        role="tablist"
        aria-label="Pilih teknik dasar bola voli"
      >
        {TECHNIQUES.map((t) => {
          const active = t.id === selectedTechId;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectTech(t.id)}
              className={`min-h-10 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.title}
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        <CokiNarratorBar
          compact
          title={`Narasi Teknik · ${technique.title}`}
          subtitle="Penjelasan anatomi gerak, pelaksanaan, dan tips anti-salah"
          script={VOICE_SCRIPTS.techniques[technique.id]}
          mode={`materi-${technique.id}`}
        />
      </div>

      {/* 2-Column Visual Hotspot & Phases Card */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Interactive Hotspot Visual */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-6">
          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100 aspect-[4/3]">
            {!imgErrors[technique.id] ? (
              <img
                src={technique.image}
                alt={technique.imageAlt}
                referrerPolicy="no-referrer"
                onError={() => setImgErrors((prev) => ({ ...prev, [technique.id]: true }))}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-slate-200 p-6 text-center">
                <Eye className="h-10 w-10 text-blue-700" aria-hidden="true" />
                <p className="mt-2 font-display text-lg font-bold text-slate-900">
                  {technique.title}
                </p>
                <p className="mt-1 text-sm text-slate-600">{technique.summary}</p>
              </div>
            )}

            {/* Interactive Hotspot Pin Buttons with Bahasa Indonesia Callout Labels */}
            {technique.hotspots.map((spot, idx) => {
              const isSelected = activeHotspot?.id === spot.id;
              const alignRight = spot.xPercent > 58;
              return (
                <div
                  key={spot.id}
                  style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex items-center gap-1.5"
                >
                  <button
                    type="button"
                    onClick={() => setActiveHotspotId(spot.id)}
                    aria-label={`Titik analisis ${idx + 1}: ${spot.label}`}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 font-mono text-xs font-bold shadow-md transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                      isSelected
                        ? 'scale-110 border-white bg-orange-600 text-white'
                        : 'border-white bg-blue-700/95 text-white hover:scale-105'
                    }`}
                  >
                    {idx + 1}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveHotspotId(spot.id)}
                    className={`hidden sm:inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold shadow-sm whitespace-nowrap transition-colors ${
                      alignRight ? 'order-first' : ''
                    } ${
                      isSelected
                        ? 'bg-orange-600 text-white'
                        : 'bg-slate-900/85 text-white hover:bg-slate-900'
                    }`}
                  >
                    {spot.label}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Active Hotspot Detail Box */}
          {activeHotspot && (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-orange-700">
                <span>Fokus Anatomi Terpilih</span>
                <span className="font-mono text-slate-500">
                  Titik #{technique.hotspots.findIndex((h) => h.id === activeHotspot.id) + 1}
                </span>
              </div>
              <p className="mt-1 font-display text-base font-bold text-slate-900">
                {activeHotspot.label}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{activeHotspot.detail}</p>
            </div>
          )}
        </div>

        {/* Right: Phases, Common Mistakes & Jump to 3D */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
              <span>{technique.category}</span>
              <span aria-hidden="true">·</span>
              <span>Tingkat {technique.difficulty}</span>
            </div>

            <h3 className="mt-2 font-display text-2xl font-bold text-slate-900">
              {technique.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{technique.summary}</p>
            <p className="mt-1.5 text-sm font-medium text-slate-800">
              Tujuan: {technique.purpose}
            </p>

            {/* 3 Movement Phases */}
            <div className="mt-5 space-y-3 border-t border-slate-100 pt-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Tahapan Pelaksanaan Gerak
              </h4>
              {technique.phases.map((phase) => (
                <div
                  key={phase.name}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5"
                >
                  <p className="text-sm font-bold text-slate-900">{phase.name}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{phase.summary}</p>
                </div>
              ))}
            </div>

            {/* Common Mistakes */}
            <div className="mt-5 border-t border-slate-100 pt-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Kesalahan Umum &amp; Cara Memperbaiki
              </h4>
              <div className="mt-3 space-y-2.5">
                {technique.commonMistakes.map((item) => (
                  <div key={item.mistake} className="rounded-lg border border-slate-200 p-3 text-sm">
                    <div className="flex items-start gap-2 text-red-700 font-medium">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Kesalahan: {item.mistake}</span>
                    </div>
                    <div className="mt-1.5 flex items-start gap-2 text-emerald-800">
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Perbaikan: {item.correction}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-500">
              Lihat gerakan lengkap dalam simulasi 3D interaktif
            </span>
            <button
              type="button"
              onClick={() => onOpenIn3D(technique.id)}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              Tonton Animasi 3D
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
