export type NetCategory = 'putra' | 'putri';

export interface TrajectoryInput {
  angleDeg: number; // Launch angle relative to horizontal (-20 to 70 deg)
  speedMs: number; // Initial ball speed (6 to 28 m/s)
  releaseHeightM: number; // Contact height above floor (0.8 to 3.1 m)
  launchDistFromNetM: number; // Distance behind net on own side (0.5 to 9.0 m)
  netCategory: NetCategory;
}

export interface TrajectoryPoint {
  x: number; // Horizontal coordinate relative to own backline (0 to 18+ m; net at x = 9)
  y: number; // Height above floor in meters
  t: number; // Time in seconds
}

export interface TrajectoryAnalysis {
  points: TrajectoryPoint[];
  netHeightM: number;
  heightAtNetM: number;
  netClearanceM: number;
  maxHeightM: number;
  landingX: number; // Distance from own baseline; opponent court is [9, 18]
  flightTimeSec: number;
  kineticEnergyJ: number;
  impactForceN: number;
  reactionTimeToOpponentSec: number;
  status: 'MASUK' | 'SANGKUT_NET' | 'KELUAR_GARIS';
  statusLabel: string;
}

export const VOLLEYBALL_MASS_KG = 0.27; // Standard FIVB volleyball ~260-280 g
export const GRAVITY_MS2 = 9.81;
export const COURT_LENGTH_M = 18;
export const COURT_WIDTH_M = 9;
export const NET_X_M = 9;
export const ATTACK_LINE_FROM_NET_M = 3;
export const CONTACT_DURATION_SEC = 0.015;

export function getNetHeightMeters(category: NetCategory): number {
  return category === 'putra' ? 2.43 : 2.24;
}

export function simulateBallTrajectory(input: TrajectoryInput): TrajectoryAnalysis {
  const netHeightM = getNetHeightMeters(input.netCategory);
  const theta = (input.angleDeg * Math.PI) / 180;
  const vx = Math.max(0.5, input.speedMs * Math.cos(theta));
  const vy = input.speedMs * Math.sin(theta);

  const startX = Math.max(0, NET_X_M - input.launchDistFromNetM);
  const y0 = input.releaseHeightM;

  // Solve y(t) = y0 + vy*t - 0.5*g*t^2 = 0.105 (ball radius floor contact)
  const floorContactY = 0.105;
  const a = -0.5 * GRAVITY_MS2;
  const b = vy;
  const c = Math.max(0, y0 - floorContactY);
  const disc = Math.max(0, b * b - 4 * a * c);
  const flightTimeSec = Math.max(0.05, (-b - Math.sqrt(disc)) / (2 * a));

  const tNet = (NET_X_M - startX) / vx;
  const heightAtNetM =
    tNet >= 0 ? y0 + vy * tNet - 0.5 * GRAVITY_MS2 * tNet * tNet : y0;
  const netClearanceM = heightAtNetM - (netHeightM + 0.105);

  const tPeak = vy > 0 ? vy / GRAVITY_MS2 : 0;
  const maxHeightM =
    tPeak > 0 && tPeak < flightTimeSec
      ? y0 + vy * tPeak - 0.5 * GRAVITY_MS2 * tPeak * tPeak
      : Math.max(y0, heightAtNetM);

  const landingX = startX + vx * flightTimeSec;

  const points: TrajectoryPoint[] = [];
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * flightTimeSec;
    const x = startX + vx * t;
    const y = Math.max(floorContactY, y0 + vy * t - 0.5 * GRAVITY_MS2 * t * t);
    points.push({ x, y, t });
  }

  let status: TrajectoryAnalysis['status'] = 'MASUK';
  let statusLabel = 'Masuk Area Lawan';
  if (netClearanceM < 0) {
    status = 'SANGKUT_NET';
    statusLabel = 'Menyangkut Net';
  } else if (landingX > COURT_LENGTH_M) {
    status = 'KELUAR_GARIS';
    statusLabel = 'Keluar Garis Akhir (>18 m)';
  } else if (landingX <= NET_X_M) {
    status = 'SANGKUT_NET';
    statusLabel = 'Belum Melewati Net';
  }

  const kineticEnergyJ = 0.5 * VOLLEYBALL_MASS_KG * input.speedMs * input.speedMs;
  const impactForceN = (VOLLEYBALL_MASS_KG * input.speedMs) / CONTACT_DURATION_SEC;
  const reactionTimeToOpponentSec = 6 / vx; // Time to cross 6 m into opponent defense zone

  return {
    points,
    netHeightM,
    heightAtNetM,
    netClearanceM,
    maxHeightM,
    landingX,
    flightTimeSec,
    kineticEnergyJ,
    impactForceN,
    reactionTimeToOpponentSec,
    status,
    statusLabel,
  };
}

export interface LandingEngineeringInput {
  playerMassKg: number; // 40 to 75 kg
  jumpHeightM: number; // 0.3 to 0.85 m
  kneeFlexStopM: number; // 0.06 (stiff) to 0.36 (deep cushion) m
}

export interface LandingEngineeringResult {
  potentialEnergyJ: number;
  touchdownSpeedMs: number;
  impactForceN: number;
  bodyWeightMultiple: number;
  safetyStatus: 'AMAN' | 'WASPADA' | 'RISIKO_TINGGI';
  safetyLabel: string;
}

export function calculateLandingImpact(
  input: LandingEngineeringInput
): LandingEngineeringResult {
  const potentialEnergyJ = input.playerMassKg * GRAVITY_MS2 * input.jumpHeightM;
  const touchdownSpeedMs = Math.sqrt(2 * GRAVITY_MS2 * input.jumpHeightM);
  const stopDist = Math.max(0.05, input.kneeFlexStopM);
  // Work-Energy Theorem: F_avg * d = m*g*(h + d)
  const impactForceN =
    (input.playerMassKg * GRAVITY_MS2 * (input.jumpHeightM + stopDist)) / stopDist;
  const bodyWeightN = input.playerMassKg * GRAVITY_MS2;
  const bodyWeightMultiple = impactForceN / bodyWeightN;

  let safetyStatus: LandingEngineeringResult['safetyStatus'] = 'AMAN';
  let safetyLabel = 'Aman & Teredam Optimal';
  if (bodyWeightMultiple >= 6) {
    safetyStatus = 'RISIKO_TINGGI';
    safetyLabel = 'Risiko Tinggi Cedera Lutut';
  } else if (bodyWeightMultiple >= 4) {
    safetyStatus = 'WASPADA';
    safetyLabel = 'Beban Sedang — Perlu Tekuk Lutut Lebih Dalam';
  }

  return {
    potentialEnergyJ,
    touchdownSpeedMs,
    impactForceN,
    bodyWeightMultiple,
    safetyStatus,
    safetyLabel,
  };
}

export interface VolleyballMathSummary {
  courtAreaM2: number;
  halfCourtAreaM2: number;
  attackZoneAreaM2: number;
  backZoneAreaM2: number;
  perimeterM: number;
  diagonalM: number;
  reflectionAngleDeg: number;
  recommendedTargetZone: string;
}

export function calculateVolleyballMath(
  forearmTiltDeg: number
): VolleyballMathSummary {
  const courtAreaM2 = COURT_LENGTH_M * COURT_WIDTH_M; // 162 m2
  const halfCourtAreaM2 = NET_X_M * COURT_WIDTH_M; // 81 m2
  const attackZoneAreaM2 = ATTACK_LINE_FROM_NET_M * COURT_WIDTH_M; // 27 m2
  const backZoneAreaM2 = halfCourtAreaM2 - attackZoneAreaM2; // 54 m2
  const perimeterM = 2 * (COURT_LENGTH_M + COURT_WIDTH_M); // 54 m
  const diagonalM = Math.hypot(COURT_LENGTH_M, COURT_WIDTH_M);

  // Law of reflection relative to horizontal floor for an incoming ball sloping down at ~20 deg
  const clampedTilt = Math.max(20, Math.min(70, forearmTiltDeg));
  // Forearm normal vector points upward-forward at (90 - tilt) deg from vertical;
  // steep tilt (~40-50 deg) redirects forward ball into high parabola (~60-75 deg)
  const reflectionAngleDeg = Math.max(15, Math.min(85, Math.round(115 - clampedTilt)));

  let recommendedTargetZone = 'Umpan Ideal ke Tosser (Posisi 3)';
  if (reflectionAngleDeg < 45) {
    recommendedTargetZone = 'Pantulan Terlalu Datar — Rawan Langsung Menyeberang Net';
  } else if (reflectionAngleDeg > 78) {
    recommendedTargetZone = 'Pantulan Terlalu Vertikal — Bola Rawan Jatuh di Belakang';
  }

  return {
    courtAreaM2,
    halfCourtAreaM2,
    attackZoneAreaM2,
    backZoneAreaM2,
    perimeterM,
    diagonalM,
    reflectionAngleDeg,
    recommendedTargetZone,
  };
}
