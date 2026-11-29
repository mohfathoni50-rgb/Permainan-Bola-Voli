import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Atom,
  Box,
  Calculator,
  CheckCircle2,
  Cpu,
  ShieldAlert,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { VOICE_SCRIPTS, type SectionId, type TechniqueId } from '../data/volleyballData';
import {
  calculateLandingImpact,
  calculateVolleyballMath,
  simulateBallTrajectory,
  VOLLEYBALL_MASS_KG,
  type NetCategory,
} from '../utils/stemPhysics';
import { CokiNarratorBar } from './CokiNarratorBar';

interface StemLabSectionProps {
  onNavigate: (section: SectionId) => void;
  onOpenIn3D: (techId: TechniqueId) => void;
}

type StemPillar = 'sains' | 'teknologi' | 'engineering' | 'matematika';
type TechModuleId = 'kinematika3d' | 'radar' | 'challenge';

const PILLARS: { id: StemPillar; code: string; label: string; icon: typeof Atom }[] = [
  { id: 'sains', code: 'S', label: 'Sains (Fisika)', icon: Atom },
  { id: 'teknologi', code: 'T', label: 'Teknologi', icon: Cpu },
  { id: 'engineering', code: 'E', label: 'Engineering', icon: Wrench },
  { id: 'matematika', code: 'M', label: 'Matematika', icon: Calculator },
];

const PHYSICS_PRESETS = [
  {
    id: 'servis-bawah',
    label: 'Servis Bawah',
    angleDeg: 40,
    speedMs: 12,
    releaseHeightM: 0.95,
    launchDistFromNetM: 9.0,
  },
  {
    id: 'servis-atas',
    label: 'Servis Atas',
    angleDeg: 14,
    speedMs: 15,
    releaseHeightM: 2.25,
    launchDistFromNetM: 9.0,
  },
  {
    id: 'smash',
    label: 'Smash Menukik',
    angleDeg: -10,
    speedMs: 21,
    releaseHeightM: 2.85,
    launchDistFromNetM: 1.2,
  },
  {
    id: 'passing-atas',
    label: 'Passing Atas Melambung',
    angleDeg: 58,
    speedMs: 9,
    releaseHeightM: 1.9,
    launchDistFromNetM: 4.5,
  },
];

const TECH_MODULES: {
  id: TechModuleId;
  title: string;
  subtitle: string;
  spec: string;
  detail: string;
  classroomLink: string;
  targetTech: TechniqueId;
}[] = [
  {
    id: 'kinematika3d',
    title: 'Pelacakan Kinematika & Sendi 3D',
    subtitle: 'Biomekanika Gerak Digital (Motion Capture)',
    spec: '60 fps · 14 Titik Sendi Anatomis',
    detail:
      'Dalam sport science modern, kamera menangkap koordinat bahu, siku, pinggul, dan lutut untuk memeriksa apakah siku benar-benar lurus 180° saat passing bawah dan sudut tolakan lutut optimal saat melompat.',
    classroomLink:
      'Diterapkan langsung pada Studio Animasi 3D VoliLab 8 agar siswa dapat memutar model 360° dan meninjau setiap fase gerak.',
    targetTech: 'passing-bawah',
  },
  {
    id: 'radar',
    title: 'Radar Kecepatan & Estimasi Waktu Reaksi',
    subtitle: 'Sensor Gelombang Doppler di Tepi Lapangan',
    spec: 'Akurasi ±0,5 km/jam · Rentang 20–130 km/jam',
    detail:
      'Radar olahraga mengukur laju bola servis maupun smash tepat setelah perkenaan tangan. Semakin tinggi kecepatan bola, semakin singkat waktu reaksi yang tersisa bagi pemain bertahan di area belakang.',
    classroomLink:
      'Gunakan pengukur kecepatan di bawah untuk menghitung sisa waktu reaksi (t = s / v) penerima servis di lapangan 18 × 9 m.',
    targetTech: 'servis-atas',
  },
  {
    id: 'challenge',
    title: 'Video Challenge & Sensor Batas Garis',
    subtitle: 'Kamera Kecepatan Tinggi (120–240 fps)',
    spec: 'Resolusi Sub-sentimeter · Garis 5 cm',
    detail:
      'Untuk menghindari perdebatan bola masuk/keluar maupun sentuhan net atau antena, teknologi Video Challenge memutar ulang momen kontak bola dalam gerak lambat berdefinisi tinggi.',
    classroomLink:
      'Membantu menumbuhkan sportivitas dan objektivitas aturan saat pertandingan antarregu di sekolah.',
    targetTech: 'block',
  },
];

export function StemLabSection({ onNavigate, onOpenIn3D }: StemLabSectionProps) {
  const [activePillar, setActivePillar] = useState<StemPillar>('sains');

  // Science (Physics Trajectory) state
  const [angleDeg, setAngleDeg] = useState(14);
  const [speedMs, setSpeedMs] = useState(15);
  const [releaseHeightM, setReleaseHeightM] = useState(2.25);
  const [launchDistFromNetM, setLaunchDistFromNetM] = useState(9.0);
  const [netCategory, setNetCategory] = useState<NetCategory>('putra');

  // Technology state
  const [selectedTechMod, setSelectedTechMod] = useState<TechModuleId>('kinematika3d');
  const [radarSpeedKmh, setRadarSpeedKmh] = useState(65);

  // Engineering state
  const [playerMassKg, setPlayerMassKg] = useState(52);
  const [jumpHeightM, setJumpHeightM] = useState(0.6);
  const [kneeFlexStopM, setKneeFlexStopM] = useState(0.3);

  // Mathematics state
  const [forearmTiltDeg, setForearmTiltDeg] = useState(45);

  const trajectory = simulateBallTrajectory({
    angleDeg,
    speedMs,
    releaseHeightM,
    launchDistFromNetM,
    netCategory,
  });

  const landing = calculateLandingImpact({
    playerMassKg,
    jumpHeightM,
    kneeFlexStopM,
  });

  const mathData = calculateVolleyballMath(forearmTiltDeg);

  // Radar math for Technology tab
  const radarSpeedMs = radarSpeedKmh / 3.6;
  const reactionTimeSec = 9 / Math.max(1, radarSpeedMs);
  const currentTechObj =
    TECH_MODULES.find((m) => m.id === selectedTechMod) ?? TECH_MODULES[0];

  // SVG coordinate transform for Side-View Physics Stage (x: 0..20m -> 40..660, y: 0..5.2m -> 285..25)
  const mapX = (meters: number) => 40 + (Math.min(20.5, Math.max(0, meters)) / 20.5) * 620;
  const mapY = (meters: number) => 285 - (Math.min(5.2, Math.max(0, meters)) / 5.2) * 255;

  const polylinePoints = trajectory.points
    .map((pt) => `${mapX(pt.x).toFixed(1)},${mapY(pt.y).toFixed(1)}`)
    .join(' ');
  const peakPoint = trajectory.points.reduce(
    (best, pt) => (pt.y > best.y ? pt : best),
    trajectory.points[0]
  );
  const startPt = trajectory.points[0];
  const endPt = trajectory.points[trajectory.points.length - 1];

  return (
    <section aria-labelledby="stem-heading" className="py-10">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-blue-700">
              Pendekatan Lintas Disiplin · PJOK Kelas VIII Terintegrasi STEM
            </p>
            <h1
              id="stem-heading"
              className="mt-1 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl"
            >
              Laboratorium STEM Permainan Bola Voli
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm text-slate-600">
              Eksplorasi konsep Sains, Teknologi, Rekayasa (Engineering), dan Matematika di balik
              setiap gerakan passing, servis, smash, dan bendungan bola voli.
            </p>
          </div>
        </div>

        {/* Male Presenter Narration */}
        <CokiNarratorBar
          title="Narasi Laboratorium STEM Bola Voli"
          subtitle="Dengarkan penjelasan penerapan Sains, Teknologi, Engineering, dan Matematika dalam bola voli"
          script={VOICE_SCRIPTS.stem}
          mode="stem"
        />

        {/* STEM Pillar Selector Tabs */}
        <div
          className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-2"
          role="tablist"
          aria-label="Pilih pilar STEM"
        >
          {PILLARS.map((p) => {
            const Icon = p.icon;
            const active = activePillar === p.id;
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`stem-tab-${p.id}`}
                onClick={() => setActivePillar(p.id)}
                className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{p.label}</span>
              </button>
            );
          })}
        </div>

        {/* ==================== 1. SAINS (FISIKA PARABOLA & IMPULS) ==================== */}
        {activePillar === 'sains' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Stage: Interactive Trajectory Canvas */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-blue-700">
                    Sains · Kinematika Parabola &amp; Hukum II Newton
                  </p>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Simulator Lintasan Bola &amp; Gaya Pukulan
                  </h2>
                </div>

                {/* Status Badge (Dual-coded Icon + Text) */}
                <div
                  data-testid="stem-physics-status"
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold ${
                    trajectory.status === 'MASUK'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-red-200 bg-red-50 text-red-800'
                  }`}
                >
                  {trajectory.status === 'MASUK' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{trajectory.statusLabel}</span>
                </div>
              </div>

              {/* Quick Presets */}
              <div className="mt-4 flex flex-wrap gap-2">
                {PHYSICS_PRESETS.map((preset) => {
                  const isActivePreset =
                    angleDeg === preset.angleDeg &&
                    speedMs === preset.speedMs &&
                    releaseHeightM === preset.releaseHeightM &&
                    launchDistFromNetM === preset.launchDistFromNetM;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setAngleDeg(preset.angleDeg);
                        setSpeedMs(preset.speedMs);
                        setReleaseHeightM(preset.releaseHeightM);
                        setLaunchDistFromNetM(preset.launchDistFromNetM);
                      }}
                      className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                        isActivePreset
                          ? 'border-blue-700 bg-blue-50 text-blue-800'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              {/* Side-View Court Physics SVG */}
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <svg
                  viewBox="0 0 700 320"
                  className="h-auto w-full"
                  role="img"
                  aria-label="Diagram lintasan gerak parabola bola voli melewati net"
                >
                  {/* Horizontal Gridlines (1m..5m) */}
                  {[1, 2, 3, 4, 5].map((m) => (
                    <g key={m}>
                      <line
                        x1={40}
                        y1={mapY(m)}
                        x2={660}
                        y2={mapY(m)}
                        stroke="#e2e8f0"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={34}
                        y={mapY(m) + 4}
                        textAnchor="end"
                        fontSize="10"
                        fill="#64748b"
                        fontFamily="monospace"
                      >
                        {m}m
                      </text>
                    </g>
                  ))}

                  {/* Own side & Opponent court floor */}
                  <rect
                    x={mapX(0)}
                    y={285}
                    width={mapX(9) - mapX(0)}
                    height={8}
                    fill="#3b82f6"
                    opacity={0.85}
                  />
                  <rect
                    x={mapX(9)}
                    y={285}
                    width={mapX(18) - mapX(9)}
                    height={8}
                    fill="#f97316"
                    opacity={0.85}
                  />
                  {/* Out of bounds floor */}
                  <rect
                    x={mapX(18)}
                    y={285}
                    width={mapX(20.5) - mapX(18)}
                    height={8}
                    fill="#cbd5e1"
                  />

                  {/* Attack zone ticks at 6m and 12m */}
                  <line x1={mapX(6)} y1={281} x2={mapX(6)} y2={295} stroke="#1e293b" strokeWidth={1.5} />
                  <line x1={mapX(12)} y1={281} x2={mapX(12)} y2={295} stroke="#1e293b" strokeWidth={1.5} />
                  <line x1={mapX(18)} y1={278} x2={mapX(18)} y2={297} stroke="#dc2626" strokeWidth={2} />

                  {/* Floor distance labels */}
                  <text x={mapX(0)} y={309} textAnchor="middle" fontSize="10" fill="#475569">0 m</text>
                  <text x={mapX(4.5)} y={309} textAnchor="middle" fontSize="10" fill="#1d4ed8">Area Tim (9 m)</text>
                  <text x={mapX(9)} y={309} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0f172a">Net (9 m)</text>
                  <text x={mapX(13.5)} y={309} textAnchor="middle" fontSize="10" fill="#c2410c">Area Lawan (9–18 m)</text>
                  <text x={mapX(18)} y={309} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#dc2626">18 m</text>

                  {/* Net Post & Mesh */}
                  <line
                    x1={mapX(9)}
                    y1={mapY(trajectory.netHeightM)}
                    x2={mapX(9)}
                    y2={285}
                    stroke="#0f172a"
                    strokeWidth={4}
                  />
                  <line
                    x1={mapX(9) - 5}
                    y1={mapY(trajectory.netHeightM)}
                    x2={mapX(9) + 5}
                    y2={mapY(trajectory.netHeightM)}
                    stroke="#f8fafc"
                    strokeWidth={3}
                  />
                  <text
                    x={mapX(9) - 8}
                    y={mapY(trajectory.netHeightM * 0.52)}
                    textAnchor="end"
                    fontSize="10"
                    fontWeight="bold"
                    fill="#0f172a"
                    fontFamily="monospace"
                  >
                    Net {trajectory.netHeightM.toFixed(2)}m
                  </text>

                  {/* Parabolic Trajectory Curve */}
                  <polyline
                    fill="none"
                    stroke={trajectory.status === 'MASUK' ? '#059669' : '#dc2626'}
                    strokeWidth={3}
                    points={polylinePoints}
                  />

                  {/* Start Point */}
                  <circle
                    cx={mapX(startPt.x)}
                    cy={mapY(startPt.y)}
                    r={6}
                    fill="#1d4ed8"
                    stroke="#ffffff"
                    strokeWidth={2}
                  />

                  {/* Peak Point Marker */}
                  <circle
                    cx={mapX(peakPoint.x)}
                    cy={mapY(peakPoint.y)}
                    r={4}
                    fill="#f59e0b"
                  />
                  <text
                    x={mapX(peakPoint.x)}
                    y={Math.max(16, mapY(peakPoint.y) - 9)}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="bold"
                    fill="#b45309"
                    fontFamily="monospace"
                  >
                    Puncak {trajectory.maxHeightM.toFixed(2)} m
                  </text>

                  {/* Landing Point */}
                  <circle
                    cx={mapX(endPt.x)}
                    cy={mapY(endPt.y)}
                    r={7}
                    fill="#facc15"
                    stroke="#0f172a"
                    strokeWidth={2}
                  />
                </svg>
              </div>

              {/* Physics Metric Readouts */}
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">Energi Kinetik (Ek)</p>
                  <p
                    data-testid="stem-kinetic-energy"
                    className="mt-0.5 font-mono text-base font-bold text-slate-900 tabular-nums"
                  >
                    {trajectory.kineticEnergyJ.toFixed(1)} J
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">Gaya Impuls (F)</p>
                  <p className="mt-0.5 font-mono text-base font-bold text-slate-900 tabular-nums">
                    {Math.round(trajectory.impactForceN)} N
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">Celah di Atas Net</p>
                  <p className="mt-0.5 font-mono text-base font-bold text-slate-900 tabular-nums">
                    {trajectory.netClearanceM >= 0 ? '+' : ''}
                    {trajectory.netClearanceM.toFixed(2)} m
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] text-slate-500">Jarak Jatuh Bola</p>
                  <p className="mt-0.5 font-mono text-base font-bold text-slate-900 tabular-nums">
                    {trajectory.landingX.toFixed(2)} m
                  </p>
                </div>
              </div>
            </div>

            {/* Right Deck: Controls & Physics Formulas */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5">
              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Variabel Eksperimen Gerak Bola
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Massa bola standar m = {VOLLEYBALL_MASS_KG} kg · Gravitasi g = 9,81 m/s²
                  </p>
                </div>

                {/* Net Height Toggle */}
                <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                  <span className="text-xs font-semibold text-slate-700">Kategori Net:</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setNetCategory('putra')}
                      className={`min-h-8 rounded-md px-3 py-1 text-xs font-semibold ${
                        netCategory === 'putra'
                          ? 'bg-blue-700 text-white'
                          : 'bg-white text-slate-700 border border-slate-200'
                      }`}
                    >
                      Putra (2,43 m)
                    </button>
                    <button
                      type="button"
                      onClick={() => setNetCategory('putri')}
                      className={`min-h-8 rounded-md px-3 py-1 text-xs font-semibold ${
                        netCategory === 'putri'
                          ? 'bg-orange-600 text-white'
                          : 'bg-white text-slate-700 border border-slate-200'
                      }`}
                    >
                      Putri (2,24 m)
                    </button>
                  </div>
                </div>

                {/* Sliders (labeled with units) */}
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <label htmlFor="slider-angle">Sudut Lontaran (θ)</label>
                    <span className="font-mono font-bold text-blue-700 tabular-nums">
                      {angleDeg}°
                    </span>
                  </div>
                  <input
                    id="slider-angle"
                    type="range"
                    min={-15}
                    max={68}
                    step={1}
                    value={angleDeg}
                    onChange={(e) => setAngleDeg(Number(e.target.value))}
                    className="mt-1.5 w-full accent-blue-700"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <label htmlFor="slider-speed">Kecepatan Awal (v₀)</label>
                    <span className="font-mono font-bold text-blue-700 tabular-nums">
                      {speedMs} m/s ({Math.round(speedMs * 3.6)} km/jam)
                    </span>
                  </div>
                  <input
                    id="slider-speed"
                    type="range"
                    min={7}
                    max={25}
                    step={1}
                    value={speedMs}
                    onChange={(e) => setSpeedMs(Number(e.target.value))}
                    className="mt-1.5 w-full accent-blue-700"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <label htmlFor="slider-height">Tinggi Perkenaan Bola (h₀)</label>
                    <span className="font-mono font-bold text-blue-700 tabular-nums">
                      {releaseHeightM.toFixed(2)} m
                    </span>
                  </div>
                  <input
                    id="slider-height"
                    type="range"
                    min={0.85}
                    max={3.05}
                    step={0.05}
                    value={releaseHeightM}
                    onChange={(e) => setReleaseHeightM(Number(e.target.value))}
                    className="mt-1.5 w-full accent-blue-700"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <label htmlFor="slider-dist">Jarak dari Net</label>
                    <span className="font-mono font-bold text-blue-700 tabular-nums">
                      {launchDistFromNetM.toFixed(1)} m
                    </span>
                  </div>
                  <input
                    id="slider-dist"
                    type="range"
                    min={0.8}
                    max={9.0}
                    step={0.2}
                    value={launchDistFromNetM}
                    onChange={(e) => setLaunchDistFromNetM(Number(e.target.value))}
                    className="mt-1.5 w-full accent-blue-700"
                  />
                </div>
              </div>

              {/* Physics Law Summary */}
              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700 space-y-2">
                <p className="font-bold text-slate-900">Konsep Sains Kelas VIII yang Terjadi:</p>
                <p>
                  <span className="font-mono font-semibold text-blue-800">Ek = ½ · m · v²</span> —
                  Kecepatan pukulan berbanding kuadrat dengan energi gerak bola.
                </p>
                <p>
                  <span className="font-mono font-semibold text-blue-800">F = m · Δv / Δt</span> —
                  Pada kontak tangan ±0,015 detik, lecutan cepat menghasilkan gaya impuls{' '}
                  <span className="font-mono font-bold">{Math.round(trajectory.impactForceN)} N</span>.
                </p>
                <p>
                  <span className="font-mono font-semibold text-blue-800">Waktu Terbang</span>:{' '}
                  <span className="font-mono font-bold">{trajectory.flightTimeSec.toFixed(2)} s</span>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 2. TEKNOLOGI (SPORT SCIENCE & ANALISIS 3D) ==================== */}
        {activePillar === 'teknologi' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
              <p className="text-xs font-medium text-blue-700">
                Teknologi · Inovasi Digital dalam Permainan Bola Voli
              </p>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Eksplorasi Teknologi Pelatihan &amp; Pertandingan Voli
              </h2>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {TECH_MODULES.map((mod) => {
                  const selected = mod.id === selectedTechMod;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => setSelectedTechMod(mod.id)}
                      className={`rounded-xl border p-3.5 text-left transition-colors ${
                        selected
                          ? 'border-blue-700 bg-blue-50 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <p className="font-display text-sm font-bold">{mod.title}</p>
                      <p className="mt-1 text-[11px] font-mono text-slate-500">{mod.spec}</p>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-xs font-mono font-semibold text-blue-700">
                  {currentTechObj.subtitle}
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                  {currentTechObj.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {currentTechObj.detail}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  <strong className="text-slate-900">Penerapan di VoliLab 8:</strong>{' '}
                  {currentTechObj.classroomLink}
                </p>

                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => onOpenIn3D(currentTechObj.targetTech)}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    <Box className="h-4 w-4" aria-hidden="true" />
                    Buka Teknik Terkait di Studio Animasi 3D
                  </button>
                </div>
              </div>
            </div>

            {/* Interactive Radar Reaction Calculator */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
              <div>
                <p className="text-xs font-medium text-orange-600">
                  Simulasi Sensor Radar · Waktu Reaksi Pemain
                </p>
                <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                  Ukur Waktu Reaksi Penerima Bola (Jarak 9 m)
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Geser kecepatan bola hasil pembacaan radar untuk melihat berapa detik waktu
                  bertahan siswa saat menerima servis atau smash.
                </p>

                <div className="mt-5">
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <label htmlFor="slider-radar">Kecepatan Radar Bola</label>
                    <span className="font-mono font-bold text-blue-700 tabular-nums">
                      {radarSpeedKmh} km/jam ({radarSpeedMs.toFixed(1)} m/s)
                    </span>
                  </div>
                  <input
                    id="slider-radar"
                    type="range"
                    min={30}
                    max={115}
                    step={5}
                    value={radarSpeedKmh}
                    onChange={(e) => setRadarSpeedKmh(Number(e.target.value))}
                    className="mt-2 w-full accent-orange-600"
                  />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-[11px] text-slate-500">Waktu Tempuh 9 m</p>
                    <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900 tabular-nums">
                      {reactionTimeSec.toFixed(2)} s
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-[11px] text-slate-500">Tingkat Kesulitan</p>
                    <p className="mt-1 font-display text-base font-bold text-orange-700">
                      {reactionTimeSec < 0.4
                        ? 'Sangat Cepat (Smash)'
                        : reactionTimeSec < 0.65
                          ? 'Menengah (Servis Atas)'
                          : 'Terkontrol (Servis Bawah)'}
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-5 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-600">
                Karena waktu tempuh bola sangat singkat (kurang dari 1 detik), pemain wajib sudah
                mengambil sikap kuda-kuda rendah <em>sebelum</em> bola dipukul lawan.
              </p>
            </div>
          </div>
        )}

        {/* ==================== 3. ENGINEERING (REKAYASA PENDARATAN & ALAT) ==================== */}
        {activePillar === 'engineering' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-blue-700">
                    Engineering · Rekayasa Biomekanika Pendaratan Smash &amp; Block
                  </p>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Simulasi Peredaman Benturan Sendi Lutut
                  </h2>
                </div>

                <div
                  data-testid="stem-engineering-status"
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold ${
                    landing.safetyStatus === 'AMAN'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : landing.safetyStatus === 'WASPADA'
                        ? 'border-amber-200 bg-amber-50 text-amber-800'
                        : 'border-red-200 bg-red-50 text-red-800'
                  }`}
                >
                  {landing.safetyStatus === 'AMAN' ? (
                    <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{landing.safetyLabel}</span>
                </div>
              </div>

              {/* Engineering Diagram: Stiff vs Cushioned Landing */}
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-bold text-slate-900">
                    Kondisi Sendi Saat Mendarat
                  </p>
                  <svg
                    viewBox="0 0 260 175"
                    className="mt-2 h-auto w-full"
                    role="img"
                    aria-label="Diagram sudut tekukan lutut saat mendarat dari smash"
                  >
                    <line x1={20} y1={155} x2={240} y2={155} stroke="#94a3b8" strokeWidth={2} />
                    {/* Torso & Leg stick figure reflecting kneeFlexStopM */}
                    {(() => {
                      const bendRatio = (kneeFlexStopM - 0.06) / 0.3;
                      const hipY = 62 + bendRatio * 28;
                      const kneeX = 130 + 18 + bendRatio * 22;
                      const kneeY = 108 + bendRatio * 10;
                      const headY = hipY - 34;
                      return (
                        <>
                          <circle cx={125} cy={headY} r={10} fill="#1d4ed8" />
                          <line x1={125} y1={headY + 10} x2={130} y2={hipY} stroke="#0f172a" strokeWidth={5} strokeLinecap="round" />
                          <line x1={130} y1={hipY} x2={kneeX} y2={kneeY} stroke="#ea580c" strokeWidth={5} strokeLinecap="round" />
                          <line x1={kneeX} y1={kneeY} x2={130} y2={153} stroke="#ea580c" strokeWidth={5} strokeLinecap="round" />
                          <text x={182} y={kneeY + 4} fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#0f172a">
                            Δy = {kneeFlexStopM.toFixed(2)} m
                          </text>
                        </>
                      );
                    })()}
                  </svg>
                </div>

                <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div>
                    <p className="text-xs text-slate-500">Gaya Benturan ke Lutut (F)</p>
                    <p
                      data-testid="stem-impact-force"
                      className="mt-1 font-mono text-2xl font-extrabold text-slate-900 tabular-nums"
                    >
                      {Math.round(landing.impactForceN).toLocaleString('id-ID')} N
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      Setara{' '}
                      <span className="font-mono font-bold text-slate-900">
                        {landing.bodyWeightMultiple.toFixed(1)}×
                      </span>{' '}
                      berat badan Anda
                    </p>
                  </div>

                  <div className="mt-4">
                    <div className="flex justify-between text-[11px] text-slate-600">
                      <span>Beban Impuls</span>
                      <span className="font-mono tabular-nums">
                        Kecepatan Sentuh {landing.touchdownSpeedMs.toFixed(2)} m/s
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={`h-full rounded-full ${
                          landing.safetyStatus === 'AMAN'
                            ? 'bg-emerald-600'
                            : landing.safetyStatus === 'WASPADA'
                              ? 'bg-amber-500'
                              : 'bg-red-600'
                        }`}
                        style={{
                          width: `${Math.min(100, (landing.bodyWeightMultiple / 11) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Engineering Principles in Volleyball Equipment */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 p-3.5 text-xs">
                  <p className="font-bold text-slate-900">Tekanan Bola Standar</p>
                  <p className="mt-1 font-mono text-blue-700 font-semibold">0,30–0,325 kg/cm²</p>
                  <p className="mt-1 text-slate-600">
                    Panel 18 potong menjaga kestabilan aerodinamika saat bola melayang cepat.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3.5 text-xs">
                  <p className="font-bold text-slate-900">Kabel Penegang Net</p>
                  <p className="mt-1 font-mono text-blue-700 font-semibold">Tiang 2,55 m</p>
                  <p className="mt-1 text-slate-600">
                    Kabel baja atas dan bawah mendistribusikan gaya tarik agar pita net tetap rata.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3.5 text-xs">
                  <p className="font-bold text-slate-900">Sol Sepatu Peredam</p>
                  <p className="mt-1 font-mono text-blue-700 font-semibold">Busa EVA + Karet</p>
                  <p className="mt-1 text-slate-600">
                    Memperpanjang waktu kontak pendaratan dan mencegah selip di lantai GOR.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Engineering Controls */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
              <div className="space-y-4">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Parameter Uji Pendaratan
                </h3>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <label htmlFor="slider-kneeflex">Jarak Mengeper Lutut (Δy)</label>
                    <span className="font-mono font-bold text-blue-700 tabular-nums">
                      {kneeFlexStopM.toFixed(2)} m
                    </span>
                  </div>
                  <input
                    id="slider-kneeflex"
                    type="range"
                    min={0.06}
                    max={0.36}
                    step={0.02}
                    value={kneeFlexStopM}
                    onChange={(e) => setKneeFlexStopM(Number(e.target.value))}
                    className="mt-1.5 w-full accent-blue-700"
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                    <span>0,06 m (Kaku/Berbahaya)</span>
                    <span>0,36 m (Mengeper Ideal)</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <label htmlFor="slider-jump">Tinggi Lompatan (h)</label>
                    <span className="font-mono font-bold text-blue-700 tabular-nums">
                      {jumpHeightM.toFixed(2)} m
                    </span>
                  </div>
                  <input
                    id="slider-jump"
                    type="range"
                    min={0.3}
                    max={0.85}
                    step={0.05}
                    value={jumpHeightM}
                    onChange={(e) => setJumpHeightM(Number(e.target.value))}
                    className="mt-1.5 w-full accent-blue-700"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <label htmlFor="slider-mass">Massa Tubuh Siswa (m)</label>
                    <span className="font-mono font-bold text-blue-700 tabular-nums">
                      {playerMassKg} kg
                    </span>
                  </div>
                  <input
                    id="slider-mass"
                    type="range"
                    min={40}
                    max={75}
                    step={1}
                    value={playerMassKg}
                    onChange={(e) => setPlayerMassKg(Number(e.target.value))}
                    className="mt-1.5 w-full accent-blue-700"
                  />
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700">
                <p className="font-bold text-slate-900">Teorema Usaha-Energi Rekayasa:</p>
                <p className="mt-1 font-mono text-blue-800">
                  F_benturan = m · g · (h + Δy) / Δy
                </p>
                <p className="mt-1.5">
                  Energi potensial jatuh sebesar{' '}
                  <span className="font-mono font-bold">
                    {Math.round(landing.potentialEnergyJ)} J
                  </span>{' '}
                  diserap lebih aman saat kedua ujung kaki mendarat bersamaan dan lutut ditekuk
                  mengeper (Δy &ge; 0,25 m).
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 4. MATEMATIKA (GEOMETRI & SUDUT PANTULAN) ==================== */}
        {activePillar === 'matematika' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
              <p className="text-xs font-medium text-blue-700">
                Matematika · Geometri Sudut Pantulan Lengan &amp; Ukuran Lapangan
              </p>
              <h2 className="mt-1 font-display text-lg font-bold text-slate-900">
                Sudut Kemiringan Lengan Passing Bawah ({forearmTiltDeg}°)
              </h2>

              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-4">
                <svg
                  viewBox="0 0 540 230"
                  className="h-auto w-full"
                  role="img"
                  aria-label="Diagram matematika sudut pantulan passing bawah menuju tosser"
                >
                  {/* Reference horizontal floor */}
                  <line x1={30} y1={200} x2={510} y2={200} stroke="#cbd5e1" strokeWidth={2} />

                  {/* Forearm surface tilted at forearmTiltDeg */}
                  {(() => {
                    const cx = 220;
                    const cy = 150;
                    const rad = (forearmTiltDeg * Math.PI) / 180;
                    const x1 = cx - Math.cos(rad) * 65;
                    const y1 = cy - Math.sin(rad) * 65;
                    const x2 = cx + Math.cos(rad) * 65;
                    const y2 = cy + Math.sin(rad) * 65;

                    // Outgoing vector from reflectionAngleDeg
                    const outRad = (mathData.reflectionAngleDeg * Math.PI) / 180;
                    const ox = cx + Math.cos(outRad) * 145;
                    const oy = cy - Math.sin(outRad) * 145;

                    return (
                      <>
                        {/* Incoming ball path */}
                        <line
                          x1={420}
                          y1={65}
                          x2={cx}
                          y2={cy}
                          stroke="#94a3b8"
                          strokeWidth={2.5}
                          strokeDasharray="6 4"
                        />
                        <text x={350} y={82} fontSize="11" fill="#475569">Bola Datang</text>

                        {/* Forearm board */}
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke="#1d4ed8"
                          strokeWidth={8}
                          strokeLinecap="round"
                        />

                        {/* Outgoing rebound vector */}
                        <line
                          x1={cx}
                          y1={cy}
                          x2={ox}
                          y2={oy}
                          stroke="#059669"
                          strokeWidth={3.5}
                        />
                        <circle cx={ox} cy={oy} r={6} fill="#facc15" stroke="#0f172a" strokeWidth={2} />
                        <text
                          x={Math.min(440, ox + 10)}
                          y={Math.max(22, oy)}
                          fontSize="11"
                          fontWeight="bold"
                          fill="#047857"
                          fontFamily="monospace"
                        >
                          Pantulan {mathData.reflectionAngleDeg}°
                        </text>

                        {/* Horizontal guide at contact */}
                        <line x1={cx - 80} y1={cy} x2={cx + 120} y2={cy} stroke="#cbd5e1" strokeDasharray="3 3" />
                        <text x={cx - 75} y={cy + 18} fontSize="11" fontFamily="monospace" fill="#1d4ed8">
                          Sudut Lengan {forearmTiltDeg}°
                        </text>
                      </>
                    );
                  })()}
                </svg>
              </div>

              <div className="mt-4">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <label htmlFor="slider-armtilt">Atur Sudut Lengan Bawah Terhadap Datar</label>
                  <span className="font-mono font-bold text-blue-700 tabular-nums">
                    {forearmTiltDeg}° → Pantulan {mathData.reflectionAngleDeg}°
                  </span>
                </div>
                <input
                  id="slider-armtilt"
                  type="range"
                  min={25}
                  max={68}
                  step={1}
                  value={forearmTiltDeg}
                  onChange={(e) => setForearmTiltDeg(Number(e.target.value))}
                  className="mt-1.5 w-full accent-blue-700"
                />
                <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800">
                  Hasil Analisis Sudut: {mathData.recommendedTargetZone}
                </p>
              </div>
            </div>

            {/* Right Geometry & Arithmetic Summary */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Perhitungan Geometri Lapangan 18 × 9 m
                </h3>
                <div className="mt-4 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-600">Luas Total Lapangan (18 × 9)</span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {mathData.courtAreaM2} m²
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-600">Luas Area Satu Tim (9 × 9)</span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {mathData.halfCourtAreaM2} m²
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-600">Luas Zona Serang (3 × 9)</span>
                    <span className="font-mono font-bold text-blue-700 tabular-nums">
                      {mathData.attackZoneAreaM2} m² (1/3 Tim)
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-600">Luas Zona Belakang (6 × 9)</span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {mathData.backZoneAreaM2} m² (2/3 Tim)
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-600">Keliling Lapangan 2·(p + l)</span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {mathData.perimeterM} m
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Diagonal Lapangan √(18² + 9²)</span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {mathData.diagonalM.toFixed(2)} m
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700">
                <p className="font-bold text-slate-900">Matematika Sistem Skor &amp; Rasio:</p>
                <p className="mt-1">
                  Dalam sistem <em>rally point</em> 25 poin, jika terjadi skor imbang{' '}
                  <span className="font-mono font-bold">24–24</span> (<em>deuce</em>), pertandingan
                  berlanjut hingga selisih poin memenuhi pertidaksamaan{' '}
                  <span className="font-mono font-bold">|Skor A − Skor B| ≥ 2</span>.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Navigation */}
        <div className="flex items-center justify-between border-t border-slate-200 pt-6">
          <button
            type="button"
            onClick={() => onNavigate('materi')}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke Materi
          </button>
          <button
            type="button"
            onClick={() => onNavigate('animasi3d')}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Lanjut ke Animasi 3D
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
