import { useState } from 'react';
import { RotateCw, RotateCcw, CheckCircle2 } from 'lucide-react';
import { BASIC_RULES, COURT_ZONES, VOICE_SCRIPTS } from '../data/volleyballData';
import {
  INITIAL_COURT_ROTATION,
  rotateCourtPositions,
  type CourtRotationState,
} from '../utils/volleyballLogic';
import { CokiNarratorBar } from './CokiNarratorBar';

interface InteractiveCourtProps {
  inspectedZones: string[];
  onInspectZone: (zoneId: string) => void;
}

const ZONE_POSITIONS: {
  key: 'pos4' | 'pos3' | 'pos2' | 'pos5' | 'pos6' | 'pos1';
  zoneNum: '4' | '3' | '2' | '5' | '6' | '1';
  label: string;
  row: 'front' | 'back';
}[] = [
  { key: 'pos4', zoneNum: '4', label: 'Kiri Depan', row: 'front' },
  { key: 'pos3', zoneNum: '3', label: 'Tengah Depan', row: 'front' },
  { key: 'pos2', zoneNum: '2', label: 'Kanan Depan', row: 'front' },
  { key: 'pos5', zoneNum: '5', label: 'Kiri Belakang', row: 'back' },
  { key: 'pos6', zoneNum: '6', label: 'Tengah Belakang', row: 'back' },
  { key: 'pos1', zoneNum: '1', label: 'Kanan Belakang', row: 'back' },
];

export function InteractiveCourt({ inspectedZones, onInspectZone }: InteractiveCourtProps) {
  const [selectedZoneId, setSelectedZoneId] = useState<string>('pos1');
  const [rotation, setRotation] = useState<CourtRotationState>(INITIAL_COURT_ROTATION);
  const [netCategory, setNetCategory] = useState<'putra' | 'putri'>('putra');
  const [showRotationFlow, setShowRotationFlow] = useState(true);

  const activeInfo = COURT_ZONES[selectedZoneId] ?? COURT_ZONES.pos1;

  const handleSelectZone = (id: string) => {
    setSelectedZoneId(id);
    onInspectZone(id);
  };

  const handleRotate = () => {
    setRotation((prev) => rotateCourtPositions(prev));
    setShowRotationFlow(true);
  };

  const handleResetRotation = () => {
    setRotation(INITIAL_COURT_ROTATION);
  };

  return (
    <div className="space-y-10">
      <CokiNarratorBar
        title="Narasi Materi Peraturan & Lapangan"
        subtitle="Penjelasan interaktif peraturan permainan bola voli & rotasi SMPN 3 Balung"
        script={VOICE_SCRIPTS.materi}
        mode="materi"
      />

      {/* Peraturan Dasar Section */}
      <div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-blue-700">Bagian 01 · Konsep &amp; Peraturan</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Peraturan Dasar Permainan Bola Voli
            </h2>
          </div>
          <p className="text-sm text-slate-600">Standar resmi FIVB &amp; PBVSI untuk pembelajaran PJOK Kelas VIII</p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BASIC_RULES.map((rule) => (
            <div key={rule.label} className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">{rule.label}</p>
              <p className="mt-1.5 font-display text-lg font-bold text-slate-900 tabular-nums">
                {rule.value}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{rule.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Lapangan & Simulasi Rotasi Interaktif */}
      <div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-blue-700">Bagian 02 · Eksplorasi Lapangan</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Lapangan Standar (18 × 9 m) &amp; Simulasi Rotasi
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Net Height Toggle */}
            <div
              className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1"
              role="group"
              aria-label="Kategori tinggi net"
            >
              <button
                type="button"
                onClick={() => setNetCategory('putra')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  netCategory === 'putra'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Net Putra · 2,43 m
              </button>
              <button
                type="button"
                onClick={() => setNetCategory('putri')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  netCategory === 'putri'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Net Putri · 2,24 m
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Court Blueprint (Left 7 cols) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="text-sm font-semibold text-slate-900">
                Klik zona pemain atau garis untuk melihat fungsi &amp; aturan
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRotate}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Putar Rotasi (+1)
                </button>
                <button
                  type="button"
                  onClick={handleResetRotation}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset
                </button>
              </div>
            </div>

            {/* Court Visual Container */}
            <div className="mt-4 rounded-xl bg-slate-900 p-4 sm:p-5 text-white">
              {/* Opponent Half (Compact Reference) */}
              <div className="mx-auto max-w-lg">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1.5">
                  <span>Area Lawan (9 m × 9 m)</span>
                  <span>Lebar Lapangan: 9 m</span>
                </div>
                <div className="h-12 rounded-t-lg border-2 border-b-0 border-white/50 bg-amber-600/30 flex items-center justify-center text-xs text-amber-100/80">
                  Bidang Permainan Lawan
                </div>

                {/* Net & Antenna Interactive Bar */}
                <button
                  type="button"
                  onClick={() => handleSelectZone('netAntena')}
                  className={`relative my-1 flex w-full min-h-11 items-center justify-between rounded-md border px-3 py-2 text-left transition-colors ${
                    selectedZoneId === 'netAntena'
                      ? 'border-orange-400 bg-orange-600 text-white'
                      : 'border-white/40 bg-slate-800 text-slate-100 hover:bg-slate-700'
                  }`}
                >
                  <span className="flex items-center gap-2 text-xs font-semibold">
                    <span
                      aria-hidden="true"
                      className="inline-block h-5 w-1.5 rounded-sm bg-gradient-to-b from-red-500 via-white to-red-500"
                    />
                    Net &amp; Antena Pembatas (Panjang 9,5 m)
                  </span>
                  <span className="font-mono text-xs font-semibold tabular-nums">
                    Tinggi: {netCategory === 'putra' ? '2,43 m' : '2,24 m'}
                  </span>
                </button>

                {/* Active Home Half (9m x 9m) */}
                <div className="relative rounded-b-lg border-2 border-t-0 border-white bg-amber-500/85 p-3 sm:p-4 text-slate-950">
                  {/* Clockwise Rotation Flow SVG Overlay */}
                  {showRotationFlow && (
                    <svg
                      viewBox="0 0 300 220"
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
                    >
                      <defs>
                        <marker
                          id="rotArrow"
                          markerWidth="6"
                          markerHeight="6"
                          refX="4"
                          refY="3"
                          orient="auto"
                        >
                          <path d="M0,0 L6,3 L0,6 Z" fill="#0f172a" />
                        </marker>
                      </defs>
                      {/* Clockwise perimeter flow: 5->4->3->2->1->6->5 */}
                      <path
                        d="M 55 170 L 55 55 L 150 55 L 245 55 L 245 170 L 150 170 Z"
                        fill="none"
                        stroke="#0f172a"
                        strokeWidth="2.5"
                        strokeDasharray="6 4"
                        markerMid="url(#rotArrow)"
                      />
                    </svg>
                  )}

                  {/* Front Row (Zona Serang 3m: Pos 4, 3, 2) */}
                  <div className="relative z-10 grid grid-cols-3 gap-2.5 sm:gap-3">
                    {ZONE_POSITIONS.filter((z) => z.row === 'front').map((zone) => {
                      const playerNum = rotation.zones[zone.zoneNum];
                      const isSelected = selectedZoneId === zone.key;
                      return (
                        <button
                          key={zone.key}
                          type="button"
                          onClick={() => handleSelectZone(zone.key)}
                          aria-label={`Posisi ${zone.zoneNum} ${zone.label}, Pemain nomor ${playerNum}`}
                          className={`flex min-h-[76px] flex-col items-center justify-center rounded-lg border-2 px-2 py-2 text-center transition-all ${
                            isSelected
                              ? 'border-blue-800 bg-white text-slate-900 shadow-md ring-2 ring-blue-600/40'
                              : 'border-white/70 bg-white/85 text-slate-900 hover:bg-white'
                          }`}
                        >
                          <span className="text-[11px] font-semibold text-blue-700">
                            Zona {zone.zoneNum} · Depan
                          </span>
                          <span className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-blue-700 font-mono text-sm font-bold text-white tabular-nums">
                            {playerNum}
                          </span>
                          <span className="mt-1 text-[11px] font-medium text-slate-700 leading-tight">
                            {zone.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Garis Serang 3 Meter Interactive Divider */}
                  <button
                    type="button"
                    onClick={() => handleSelectZone('garisSerang')}
                    className={`relative z-10 my-3 flex w-full min-h-9 items-center justify-between rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                      selectedZoneId === 'garisSerang'
                        ? 'bg-blue-800 text-white'
                        : 'bg-white/90 text-slate-900 hover:bg-white'
                    }`}
                  >
                    <span>Garis Serang (Attack Line)</span>
                    <span className="font-mono tabular-nums">3,0 m dari net</span>
                  </button>

                  {/* Back Row (Zona Belakang 6m: Pos 5, 6, 1) */}
                  <div className="relative z-10 grid grid-cols-3 gap-2.5 sm:gap-3">
                    {ZONE_POSITIONS.filter((z) => z.row === 'back').map((zone) => {
                      const playerNum = rotation.zones[zone.zoneNum];
                      const isSelected = selectedZoneId === zone.key;
                      const isServer = zone.zoneNum === '1';
                      return (
                        <button
                          key={zone.key}
                          type="button"
                          onClick={() => handleSelectZone(zone.key)}
                          aria-label={`Posisi ${zone.zoneNum} ${zone.label}, Pemain nomor ${playerNum}${
                            isServer ? ' (Server)' : ''
                          }`}
                          className={`flex min-h-[82px] flex-col items-center justify-center rounded-lg border-2 px-2 py-2 text-center transition-all ${
                            isSelected
                              ? 'border-blue-800 bg-white text-slate-900 shadow-md ring-2 ring-blue-600/40'
                              : 'border-white/70 bg-white/85 text-slate-900 hover:bg-white'
                          }`}
                        >
                          <span className="text-[11px] font-semibold text-slate-600">
                            Zona {zone.zoneNum} · Belakang
                          </span>
                          <span
                            className={`mt-1 inline-flex h-8 w-8 items-center justify-center rounded-full font-mono text-sm font-bold text-white tabular-nums ${
                              isServer ? 'bg-orange-600' : 'bg-slate-800'
                            }`}
                          >
                            {playerNum}
                          </span>
                          <span className="mt-1 text-[11px] font-medium text-slate-700 leading-tight">
                            {isServer ? 'Server (Servis)' : zone.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Area Servis Interactive Bar */}
                <button
                  type="button"
                  onClick={() => handleSelectZone('areaServis')}
                  className={`mt-2 flex w-full min-h-10 items-center justify-between rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                    selectedZoneId === 'areaServis'
                      ? 'border-orange-400 bg-orange-600 text-white'
                      : 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  <span>Area Servis (Belakang Garis Akhir · Lebar 9 m)</span>
                  <span className="font-mono tabular-nums">
                    Rotasi ke-{rotation.rotationCount}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Zone Detail Explanation Panel (Right 5 cols) */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
                <span>{activeInfo.areaType}</span>
                <span className="font-mono font-semibold text-blue-700">{activeInfo.code}</span>
              </div>

              <h3 className="mt-2 font-display text-xl font-bold text-slate-900">
                {activeInfo.title}
              </h3>
              <p className="mt-1 text-sm font-medium text-orange-700">{activeInfo.role}</p>

              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                {activeInfo.description}
              </p>

              <div className="mt-6 border-t border-slate-100 pt-5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Aturan &amp; Tugas Utama
                </h4>
                <ul className="mt-3 space-y-2.5">
                  {activeInfo.keyRules.map((rule) => (
                    <li key={rule} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-blue-700"
                        aria-hidden="true"
                      />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-slate-50 p-4 border border-slate-200">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                <span>Pemain Bertugas Servis (Zona 1)</span>
                <span className="font-mono font-bold text-orange-700 tabular-nums">
                  Pemain #{rotation.zones['1']}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                Zona dijelajahi: <span className="font-mono tabular-nums">{inspectedZones.length}</span> dari 9 elemen lapangan.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
