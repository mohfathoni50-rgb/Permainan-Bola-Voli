import type { QuizQuestion, TechniqueId } from '../data/volleyballData';

export interface CourtRotationState {
  // Maps zone '1'..'6' to player jersey number
  zones: Record<'1' | '2' | '3' | '4' | '5' | '6', number>;
  rotationCount: number;
}

export const INITIAL_COURT_ROTATION: CourtRotationState = {
  zones: {
    '1': 1,
    '2': 2,
    '3': 3,
    '4': 4,
    '5': 5,
    '6': 6,
  },
  rotationCount: 0,
};

/**
 * Clockwise volleyball rotation looking top-down with net at the top:
 * Front row (near net): 4 (left), 3 (center), 2 (right)
 * Back row (baseline):  5 (left), 6 (center), 1 (right/server)
 *
 * Clockwise movement shifts each player to the next zone:
 * 5 -> 4, 4 -> 3, 3 -> 2, 2 -> 1, 1 -> 6, 6 -> 5
 */
export function rotateCourtPositions(state: CourtRotationState): CourtRotationState {
  const z = state.zones;
  return {
    zones: {
      '4': z['5'],
      '3': z['4'],
      '2': z['3'],
      '1': z['2'],
      '6': z['1'],
      '5': z['6'],
    },
    rotationCount: state.rotationCount + 1,
  };
}

export interface JointAngles {
  pelvisY: number; // height offset from standing hip (meters, 0 = standing)
  pelvisZ: number; // forward/back translation (meters, negative = toward net)
  torsoPitch: number; // radians: negative leans forward toward -Z
  torsoYaw: number; // radians: twist around Y
  headPitch: number;
  leftShoulderX: number; // positive swings arm forward (-Z)
  leftShoulderZ: number; // negative lifts outward (-X), positive brings inward (+X)
  leftElbowX: number; // positive bends forearm upward/forward
  rightShoulderX: number;
  rightShoulderZ: number; // positive lifts outward (+X), negative brings inward (-X)
  rightElbowX: number;
  leftHipX: number; // positive lifts thigh forward (-Z)
  leftKneeX: number; // negative bends shin backward (+Z)
  rightHipX: number;
  rightKneeX: number;
}

export interface BallPose {
  x: number;
  y: number;
  z: number;
  spinX: number;
}

export interface AnimationFramePose {
  joints: JointAngles;
  ball: BallPose;
  phaseIndex: 0 | 1 | 2;
  contactIntensity: number; // 0..1 highlight pulse around ball contact
}

interface KeyframeEntry {
  t: number;
  joints: JointAngles;
  ball: BallPose;
  contact?: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function lerpJoints(a: JointAngles, b: JointAngles, alpha: number): JointAngles {
  return {
    pelvisY: lerp(a.pelvisY, b.pelvisY, alpha),
    pelvisZ: lerp(a.pelvisZ, b.pelvisZ, alpha),
    torsoPitch: lerp(a.torsoPitch, b.torsoPitch, alpha),
    torsoYaw: lerp(a.torsoYaw, b.torsoYaw, alpha),
    headPitch: lerp(a.headPitch, b.headPitch, alpha),
    leftShoulderX: lerp(a.leftShoulderX, b.leftShoulderX, alpha),
    leftShoulderZ: lerp(a.leftShoulderZ, b.leftShoulderZ, alpha),
    leftElbowX: lerp(a.leftElbowX, b.leftElbowX, alpha),
    rightShoulderX: lerp(a.rightShoulderX, b.rightShoulderX, alpha),
    rightShoulderZ: lerp(a.rightShoulderZ, b.rightShoulderZ, alpha),
    rightElbowX: lerp(a.rightElbowX, b.rightElbowX, alpha),
    leftHipX: lerp(a.leftHipX, b.leftHipX, alpha),
    leftKneeX: lerp(a.leftKneeX, b.leftKneeX, alpha),
    rightHipX: lerp(a.rightHipX, b.rightHipX, alpha),
    rightKneeX: lerp(a.rightKneeX, b.rightKneeX, alpha),
  };
}

const KEYFRAMES: Record<TechniqueId, KeyframeEntry[]> = {
  'passing-bawah': [
    {
      t: 0,
      joints: {
        pelvisY: -0.14,
        pelvisZ: 0.45,
        torsoPitch: -0.32,
        torsoYaw: 0,
        headPitch: 0.25,
        leftShoulderX: 0.52,
        leftShoulderZ: -0.16,
        leftElbowX: 0.65,
        rightShoulderX: 0.52,
        rightShoulderZ: 0.16,
        rightElbowX: 0.65,
        leftHipX: 0.68,
        leftKneeX: -1.05,
        rightHipX: 0.62,
        rightKneeX: -0.95,
      },
      ball: { x: 0, y: 2.35, z: -2.4, spinX: 0 },
      contact: 0,
    },
    {
      t: 0.35,
      joints: {
        pelvisY: -0.22,
        pelvisZ: 0.45,
        torsoPitch: -0.44,
        torsoYaw: 0,
        headPitch: 0.28,
        leftShoulderX: 0.88,
        leftShoulderZ: 0.39,
        leftElbowX: 0.04,
        rightShoulderX: 0.88,
        rightShoulderZ: -0.39,
        rightElbowX: 0.04,
        leftHipX: 0.85,
        leftKneeX: -1.32,
        rightHipX: 0.8,
        rightKneeX: -1.25,
      },
      ball: { x: 0, y: 1.45, z: -0.7, spinX: 2.5 },
      contact: 0.2,
    },
    {
      t: 0.52,
      joints: {
        pelvisY: -0.12,
        pelvisZ: 0.42,
        torsoPitch: -0.34,
        torsoYaw: 0,
        headPitch: 0.32,
        leftShoulderX: 1.18,
        leftShoulderZ: 0.4,
        leftElbowX: 0.03,
        rightShoulderX: 1.18,
        rightShoulderZ: -0.4,
        rightElbowX: 0.03,
        leftHipX: 0.56,
        leftKneeX: -0.88,
        rightHipX: 0.54,
        rightKneeX: -0.84,
      },
      ball: { x: 0, y: 0.98, z: -0.15, spinX: 4.5 },
      contact: 1,
    },
    {
      t: 0.78,
      joints: {
        pelvisY: -0.04,
        pelvisZ: 0.38,
        torsoPitch: -0.22,
        torsoYaw: 0,
        headPitch: 0.35,
        leftShoulderX: 1.48,
        leftShoulderZ: 0.38,
        leftElbowX: 0.04,
        rightShoulderX: 1.48,
        rightShoulderZ: -0.38,
        rightElbowX: 0.04,
        leftHipX: 0.3,
        leftKneeX: -0.45,
        rightHipX: 0.28,
        rightKneeX: -0.42,
      },
      ball: { x: 0, y: 2.52, z: -1.3, spinX: 7.5 },
      contact: 0.15,
    },
    {
      t: 1,
      joints: {
        pelvisY: -0.09,
        pelvisZ: 0.42,
        torsoPitch: -0.28,
        torsoYaw: 0,
        headPitch: 0.28,
        leftShoulderX: 0.85,
        leftShoulderZ: 0.12,
        leftElbowX: 0.35,
        rightShoulderX: 0.85,
        rightShoulderZ: -0.12,
        rightElbowX: 0.35,
        leftHipX: 0.5,
        leftKneeX: -0.78,
        rightHipX: 0.48,
        rightKneeX: -0.75,
      },
      ball: { x: 0, y: 3.05, z: -2.55, spinX: 10 },
      contact: 0,
    },
  ],

  'passing-atas': [
    {
      t: 0,
      joints: {
        pelvisY: -0.12,
        pelvisZ: 0.45,
        torsoPitch: -0.12,
        torsoYaw: 0,
        headPitch: 0.48,
        leftShoulderX: 2.05,
        leftShoulderZ: -0.32,
        leftElbowX: 1.15,
        rightShoulderX: 2.05,
        rightShoulderZ: 0.32,
        rightElbowX: 1.15,
        leftHipX: 0.55,
        leftKneeX: -0.88,
        rightHipX: 0.5,
        rightKneeX: -0.82,
      },
      ball: { x: 0, y: 3.1, z: -1.65, spinX: 0 },
      contact: 0,
    },
    {
      t: 0.38,
      joints: {
        pelvisY: -0.2,
        pelvisZ: 0.45,
        torsoPitch: -0.08,
        torsoYaw: 0,
        headPitch: 0.56,
        leftShoulderX: 2.25,
        leftShoulderZ: -0.28,
        leftElbowX: 1.32,
        rightShoulderX: 2.25,
        rightShoulderZ: 0.28,
        rightElbowX: 1.32,
        leftHipX: 0.78,
        leftKneeX: -1.18,
        rightHipX: 0.72,
        rightKneeX: -1.12,
      },
      ball: { x: 0, y: 1.98, z: 0.1, spinX: 1.5 },
      contact: 0.3,
    },
    {
      t: 0.52,
      joints: {
        pelvisY: -0.1,
        pelvisZ: 0.44,
        torsoPitch: -0.1,
        torsoYaw: 0,
        headPitch: 0.55,
        leftShoulderX: 2.48,
        leftShoulderZ: -0.18,
        leftElbowX: 0.95,
        rightShoulderX: 2.48,
        rightShoulderZ: 0.18,
        rightElbowX: 0.95,
        leftHipX: 0.45,
        leftKneeX: -0.72,
        rightHipX: 0.42,
        rightKneeX: -0.68,
      },
      ball: { x: 0, y: 1.82, z: 0.25, spinX: 2.2 },
      contact: 1,
    },
    {
      t: 0.78,
      joints: {
        pelvisY: 0.04,
        pelvisZ: 0.42,
        torsoPitch: -0.15,
        torsoYaw: 0,
        headPitch: 0.46,
        leftShoulderX: 2.65,
        leftShoulderZ: -0.12,
        leftElbowX: 0.18,
        rightShoulderX: 2.65,
        rightShoulderZ: 0.12,
        rightElbowX: 0.18,
        leftHipX: 0.15,
        leftKneeX: -0.22,
        rightHipX: 0.15,
        rightKneeX: -0.22,
      },
      ball: { x: 0, y: 2.95, z: -0.85, spinX: 4.5 },
      contact: 0.1,
    },
    {
      t: 1,
      joints: {
        pelvisY: -0.05,
        pelvisZ: 0.43,
        torsoPitch: -0.12,
        torsoYaw: 0,
        headPitch: 0.35,
        leftShoulderX: 2.15,
        leftShoulderZ: -0.25,
        leftElbowX: 0.78,
        rightShoulderX: 2.15,
        rightShoulderZ: 0.25,
        rightElbowX: 0.78,
        leftHipX: 0.35,
        leftKneeX: -0.55,
        rightHipX: 0.32,
        rightKneeX: -0.52,
      },
      ball: { x: 0, y: 3.35, z: -2.05, spinX: 6.5 },
      contact: 0,
    },
  ],

  'servis-bawah': [
    {
      t: 0,
      joints: {
        pelvisY: -0.08,
        pelvisZ: 1.15,
        torsoPitch: -0.24,
        torsoYaw: 0.15,
        headPitch: -0.05,
        leftShoulderX: 0.85,
        leftShoulderZ: 0.06,
        leftElbowX: 0.45,
        rightShoulderX: -0.55,
        rightShoulderZ: 0.12,
        rightElbowX: 0.08,
        leftHipX: 0.48,
        leftKneeX: -0.52,
        rightHipX: -0.22,
        rightKneeX: -0.35,
      },
      ball: { x: -0.12, y: 1.02, z: 0.68, spinX: 0 },
      contact: 0,
    },
    {
      t: 0.32,
      joints: {
        pelvisY: -0.1,
        pelvisZ: 1.12,
        torsoPitch: -0.28,
        torsoYaw: 0.22,
        headPitch: -0.08,
        leftShoulderX: 1.12,
        leftShoulderZ: 0.08,
        leftElbowX: 0.35,
        rightShoulderX: -0.95,
        rightShoulderZ: 0.14,
        rightElbowX: 0.08,
        leftHipX: 0.54,
        leftKneeX: -0.62,
        rightHipX: -0.26,
        rightKneeX: -0.38,
      },
      ball: { x: 0.12, y: 1.24, z: 0.62, spinX: 1 },
      contact: 0.2,
    },
    {
      t: 0.52,
      joints: {
        pelvisY: -0.06,
        pelvisZ: 1.04,
        torsoPitch: -0.22,
        torsoYaw: -0.08,
        headPitch: 0.05,
        leftShoulderX: 0.65,
        leftShoulderZ: -0.12,
        leftElbowX: 0.55,
        rightShoulderX: 0.85,
        rightShoulderZ: -0.08,
        rightElbowX: 0.08,
        leftHipX: 0.42,
        leftKneeX: -0.45,
        rightHipX: -0.12,
        rightKneeX: -0.25,
      },
      ball: { x: 0.18, y: 0.96, z: 0.58, spinX: 3 },
      contact: 1,
    },
    {
      t: 0.78,
      joints: {
        pelvisY: 0,
        pelvisZ: 0.9,
        torsoPitch: -0.12,
        torsoYaw: -0.14,
        headPitch: 0.22,
        leftShoulderX: 0.45,
        leftShoulderZ: -0.16,
        leftElbowX: 0.5,
        rightShoulderX: 1.85,
        rightShoulderZ: -0.05,
        rightElbowX: 0.15,
        leftHipX: 0.22,
        leftKneeX: -0.24,
        rightHipX: 0.35,
        rightKneeX: -0.32,
      },
      ball: { x: 0.12, y: 2.65, z: -1.15, spinX: 8 },
      contact: 0.1,
    },
    {
      t: 1,
      joints: {
        pelvisY: -0.02,
        pelvisZ: 0.72,
        torsoPitch: -0.1,
        torsoYaw: 0,
        headPitch: 0.18,
        leftShoulderX: 0.45,
        leftShoulderZ: -0.15,
        leftElbowX: 0.5,
        rightShoulderX: 0.55,
        rightShoulderZ: 0.15,
        rightElbowX: 0.5,
        leftHipX: 0.15,
        leftKneeX: -0.25,
        rightHipX: 0.32,
        rightKneeX: -0.42,
      },
      ball: { x: 0.04, y: 3.15, z: -2.95, spinX: 14 },
      contact: 0,
    },
  ],

  'servis-atas': [
    {
      t: 0,
      joints: {
        pelvisY: -0.04,
        pelvisZ: 1.15,
        torsoPitch: -0.08,
        torsoYaw: 0.12,
        headPitch: 0.18,
        leftShoulderX: 1.25,
        leftShoulderZ: 0.02,
        leftElbowX: 0.35,
        rightShoulderX: 1.35,
        rightShoulderZ: 0.24,
        rightElbowX: 1.45,
        leftHipX: 0.35,
        leftKneeX: -0.35,
        rightHipX: -0.18,
        rightKneeX: -0.25,
      },
      ball: { x: -0.08, y: 1.56, z: 0.68, spinX: 0 },
      contact: 0,
    },
    {
      t: 0.3,
      joints: {
        pelvisY: -0.02,
        pelvisZ: 1.12,
        torsoPitch: 0.16,
        torsoYaw: 0.38,
        headPitch: 0.52,
        leftShoulderX: 2.35,
        leftShoulderZ: -0.06,
        leftElbowX: 0.18,
        rightShoulderX: 1.95,
        rightShoulderZ: 0.52,
        rightElbowX: 1.65,
        leftHipX: 0.28,
        leftKneeX: -0.28,
        rightHipX: -0.22,
        rightKneeX: -0.32,
      },
      ball: { x: 0.12, y: 2.48, z: 0.65, spinX: 1.5 },
      contact: 0.1,
    },
    {
      t: 0.52,
      joints: {
        pelvisY: 0.05,
        pelvisZ: 1.05,
        torsoPitch: -0.12,
        torsoYaw: -0.14,
        headPitch: 0.45,
        leftShoulderX: 0.85,
        leftShoulderZ: -0.18,
        leftElbowX: 0.65,
        rightShoulderX: 2.95,
        rightShoulderZ: -0.04,
        rightElbowX: 0.08,
        leftHipX: 0.25,
        leftKneeX: -0.22,
        rightHipX: -0.1,
        rightKneeX: -0.15,
      },
      ball: { x: 0.18, y: 2.18, z: 0.68, spinX: 4 },
      contact: 1,
    },
    {
      t: 0.78,
      joints: {
        pelvisY: 0,
        pelvisZ: 0.88,
        torsoPitch: -0.22,
        torsoYaw: -0.28,
        headPitch: 0.18,
        leftShoulderX: 0.42,
        leftShoulderZ: -0.2,
        leftElbowX: 0.5,
        rightShoulderX: 0.75,
        rightShoulderZ: -0.22,
        rightElbowX: 0.25,
        leftHipX: 0.22,
        leftKneeX: -0.26,
        rightHipX: 0.42,
        rightKneeX: -0.38,
      },
      ball: { x: 0.1, y: 2.75, z: -1.45, spinX: 12 },
      contact: 0.1,
    },
    {
      t: 1,
      joints: {
        pelvisY: -0.04,
        pelvisZ: 0.72,
        torsoPitch: -0.14,
        torsoYaw: 0,
        headPitch: 0.15,
        leftShoulderX: 0.45,
        leftShoulderZ: -0.15,
        leftElbowX: 0.45,
        rightShoulderX: 0.45,
        rightShoulderZ: 0.15,
        rightElbowX: 0.45,
        leftHipX: 0.2,
        leftKneeX: -0.32,
        rightHipX: 0.32,
        rightKneeX: -0.45,
      },
      ball: { x: 0.05, y: 2.2, z: -3.45, spinX: 22 },
      contact: 0,
    },
  ],

  smash: [
    {
      t: 0,
      joints: {
        pelvisY: -0.14,
        pelvisZ: 0.65,
        torsoPitch: -0.32,
        torsoYaw: 0.12,
        headPitch: 0.42,
        leftShoulderX: -0.75,
        leftShoulderZ: -0.15,
        leftElbowX: 0.25,
        rightShoulderX: -0.75,
        rightShoulderZ: 0.15,
        rightElbowX: 0.25,
        leftHipX: 0.72,
        leftKneeX: -1.15,
        rightHipX: 0.68,
        rightKneeX: -1.08,
      },
      ball: { x: 0.1, y: 3.15, z: -1.35, spinX: 0 },
      contact: 0,
    },
    {
      t: 0.34,
      joints: {
        pelvisY: 0.48,
        pelvisZ: -0.45,
        torsoPitch: 0.24,
        torsoYaw: 0.42,
        headPitch: 0.48,
        leftShoulderX: 2.45,
        leftShoulderZ: -0.15,
        leftElbowX: 0.35,
        rightShoulderX: 2.1,
        rightShoulderZ: 0.58,
        rightElbowX: 1.68,
        leftHipX: -0.15,
        leftKneeX: -0.82,
        rightHipX: -0.25,
        rightKneeX: -0.95,
      },
      ball: { x: 0.18, y: 2.88, z: -1.15, spinX: 2 },
      contact: 0.2,
    },
    {
      t: 0.54,
      joints: {
        pelvisY: 0.62,
        pelvisZ: -0.9,
        torsoPitch: -0.16,
        torsoYaw: -0.22,
        headPitch: 0.32,
        leftShoulderX: 0.85,
        leftShoulderZ: -0.22,
        leftElbowX: 0.75,
        rightShoulderX: 3.05,
        rightShoulderZ: -0.05,
        rightElbowX: 0.06,
        leftHipX: 0.22,
        leftKneeX: -0.62,
        rightHipX: 0.18,
        rightKneeX: -0.58,
      },
      ball: { x: 0.18, y: 2.74, z: -1.18, spinX: 6 },
      contact: 1,
    },
    {
      t: 0.78,
      joints: {
        pelvisY: -0.16,
        pelvisZ: -1.05,
        torsoPitch: -0.32,
        torsoYaw: -0.12,
        headPitch: 0.14,
        leftShoulderX: 0.45,
        leftShoulderZ: -0.2,
        leftElbowX: 0.6,
        rightShoulderX: 0.65,
        rightShoulderZ: -0.18,
        rightElbowX: 0.35,
        leftHipX: 0.78,
        leftKneeX: -1.25,
        rightHipX: 0.76,
        rightKneeX: -1.22,
      },
      ball: { x: 0.1, y: 1.35, z: -2.85, spinX: 18 },
      contact: 0.1,
    },
    {
      t: 1,
      joints: {
        pelvisY: -0.06,
        pelvisZ: -1.05,
        torsoPitch: -0.16,
        torsoYaw: 0,
        headPitch: 0.18,
        leftShoulderX: 0.55,
        leftShoulderZ: -0.16,
        leftElbowX: 0.45,
        rightShoulderX: 0.55,
        rightShoulderZ: 0.16,
        rightElbowX: 0.45,
        leftHipX: 0.42,
        leftKneeX: -0.68,
        rightHipX: 0.4,
        rightKneeX: -0.65,
      },
      ball: { x: 0.05, y: 0.16, z: -4.1, spinX: 28 },
      contact: 0,
    },
  ],

  block: [
    {
      t: 0,
      joints: {
        pelvisY: -0.14,
        pelvisZ: -1.35,
        torsoPitch: -0.18,
        torsoYaw: 0,
        headPitch: 0.32,
        leftShoulderX: 1.05,
        leftShoulderZ: -0.14,
        leftElbowX: 1.35,
        rightShoulderX: 1.05,
        rightShoulderZ: 0.14,
        rightElbowX: 1.35,
        leftHipX: 0.62,
        leftKneeX: -0.98,
        rightHipX: 0.62,
        rightKneeX: -0.98,
      },
      ball: { x: 0, y: 2.75, z: -3.2, spinX: 0 },
      contact: 0,
    },
    {
      t: 0.35,
      joints: {
        pelvisY: 0.42,
        pelvisZ: -1.45,
        torsoPitch: -0.08,
        torsoYaw: 0,
        headPitch: 0.35,
        leftShoulderX: 2.95,
        leftShoulderZ: 0.08,
        leftElbowX: 0.08,
        rightShoulderX: 2.95,
        rightShoulderZ: -0.08,
        rightElbowX: 0.08,
        leftHipX: 0.12,
        leftKneeX: -0.2,
        rightHipX: 0.12,
        rightKneeX: -0.2,
      },
      ball: { x: 0, y: 2.68, z: -2.35, spinX: 8 },
      contact: 0.3,
    },
    {
      t: 0.54,
      joints: {
        pelvisY: 0.54,
        pelvisZ: -1.48,
        torsoPitch: -0.14,
        torsoYaw: 0,
        headPitch: 0.3,
        leftShoulderX: 3.12,
        leftShoulderZ: 0.1,
        leftElbowX: 0.08,
        rightShoulderX: 3.12,
        rightShoulderZ: -0.1,
        rightElbowX: 0.08,
        leftHipX: 0.1,
        leftKneeX: -0.18,
        rightHipX: 0.1,
        rightKneeX: -0.18,
      },
      ball: { x: 0, y: 2.66, z: -1.85, spinX: 12 },
      contact: 1,
    },
    {
      t: 0.78,
      joints: {
        pelvisY: -0.16,
        pelvisZ: -1.38,
        torsoPitch: -0.2,
        torsoYaw: 0,
        headPitch: 0.18,
        leftShoulderX: 1.35,
        leftShoulderZ: -0.16,
        leftElbowX: 1.15,
        rightShoulderX: 1.35,
        rightShoulderZ: 0.16,
        rightElbowX: 1.15,
        leftHipX: 0.75,
        leftKneeX: -1.18,
        rightHipX: 0.75,
        rightKneeX: -1.18,
      },
      ball: { x: 0, y: 1.55, z: -2.95, spinX: 16 },
      contact: 0.1,
    },
    {
      t: 1,
      joints: {
        pelvisY: -0.06,
        pelvisZ: -1.35,
        torsoPitch: -0.12,
        torsoYaw: 0,
        headPitch: 0.2,
        leftShoulderX: 1.05,
        leftShoulderZ: -0.16,
        leftElbowX: 1.25,
        rightShoulderX: 1.05,
        rightShoulderZ: 0.16,
        rightElbowX: 1.25,
        leftHipX: 0.42,
        leftKneeX: -0.68,
        rightHipX: 0.42,
        rightKneeX: -0.68,
      },
      ball: { x: 0, y: 0.35, z: -3.5, spinX: 20 },
      contact: 0,
    },
  ],
};

export function getAnimationPoseAtTime(
  techniqueId: TechniqueId,
  rawT: number
): AnimationFramePose {
  const t = Math.max(0, Math.min(1, rawT));
  const frames = KEYFRAMES[techniqueId];

  let prev = frames[0];
  let next = frames[frames.length - 1];

  for (let i = 0; i < frames.length - 1; i++) {
    if (t >= frames[i].t && t <= frames[i + 1].t) {
      prev = frames[i];
      next = frames[i + 1];
      break;
    }
  }

  const span = Math.max(0.0001, next.t - prev.t);
  const u = Math.max(0, Math.min(1, (t - prev.t) / span));
  const localAlpha = smoothstep01(u);

  const phaseIndex: 0 | 1 | 2 = t < 0.35 ? 0 : t < 0.7 ? 1 : 2;
  // Natural upward parabolic arc between airborne segments (skip bounce discontinuity at contact peak)
  const isContactSegment = (prev.contact ?? 0) > 0.7 || (next.contact ?? 0) > 0.7;
  const arcLift = isContactSegment ? 0 : 0.26 * 4 * u * (1 - u);

  return {
    joints: lerpJoints(prev.joints, next.joints, localAlpha),
    ball: {
      x: lerp(prev.ball.x, next.ball.x, u),
      y: lerp(prev.ball.y, next.ball.y, u) + arcLift,
      z: lerp(prev.ball.z, next.ball.z, u),
      spinX: lerp(prev.ball.spinX, next.ball.spinX, u),
    },
    phaseIndex,
    contactIntensity: lerp(prev.contact ?? 0, next.contact ?? 0, localAlpha),
  };
}

export function getTrajectorySamples(techniqueId: TechniqueId, count = 24): BallPose[] {
  const samples: BallPose[] = [];
  for (let i = 0; i <= count; i++) {
    const pose = getAnimationPoseAtTime(techniqueId, i / count);
    samples.push(pose.ball);
  }
  return samples;
}

export interface QuizResultSummary {
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  scorePercent: number;
  predicate: 'Sangat Baik' | 'Baik' | 'Cukup' | 'Perlu Latihan';
  passed: boolean;
}

export function calculateQuizResult(
  answers: Record<number, number>,
  questions: QuizQuestion[]
): QuizResultSummary {
  const totalQuestions = questions.length;
  let answeredCount = 0;
  let correctCount = 0;

  for (const q of questions) {
    const picked = answers[q.id];
    if (typeof picked === 'number') {
      answeredCount++;
      if (picked === q.correctIndex) {
        correctCount++;
      }
    }
  }

  const scorePercent =
    totalQuestions === 0 ? 0 : Math.round((correctCount / totalQuestions) * 100);

  let predicate: QuizResultSummary['predicate'] = 'Perlu Latihan';
  if (scorePercent >= 90) {
    predicate = 'Sangat Baik';
  } else if (scorePercent >= 75) {
    predicate = 'Baik';
  } else if (scorePercent >= 60) {
    predicate = 'Cukup';
  }

  return {
    totalQuestions,
    answeredCount,
    correctCount,
    scorePercent,
    predicate,
    passed: scorePercent >= 75,
  };
}

export interface LearningProgressState {
  inspectedZones: string[];
  viewedTechniques3D: TechniqueId[];
  bestQuizScore: number | null;
}

export function calculateLearningProgress(progress: LearningProgressState): {
  percent: number;
  completedSteps: number;
  totalSteps: number;
} {
  // 3 court zones + 4 3D techniques + 1 quiz completion >= 75% (or attempted) = 8 milestones
  const zoneTarget = Math.min(3, progress.inspectedZones.length);
  const techTarget = Math.min(4, progress.viewedTechniques3D.length);
  const quizDone = progress.bestQuizScore !== null ? 1 : 0;

  const totalSteps = 8;
  const completedSteps = zoneTarget + techTarget + quizDone;
  const percent = Math.round((completedSteps / totalSteps) * 100);

  return { percent, completedSteps, totalSteps };
}
