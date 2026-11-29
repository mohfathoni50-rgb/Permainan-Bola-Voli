import type { QuizQuestion, TechniqueId } from '../data/volleyballData';

export interface CourtRotationState {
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
  pelvisY: number;
  pelvisZ: number;
  torsoPitch: number;
  torsoYaw: number;
  headPitch: number;
  leftShoulderX: number;
  leftShoulderZ: number;
  leftElbowX: number;
  rightShoulderX: number;
  rightShoulderZ: number;
  rightElbowX: number;
  leftHipX: number;
  leftKneeX: number;
  rightHipX: number;
  rightKneeX: number;
  fingerCurl: number; // 0 = open palm/cupped fingers, 1 = clasped/closed
}

export interface BallPose {
  x: number;
  y: number;
  z: number;
  spinX: number;
  squash: number; // 0 = sphere, 1 = peak contact compression
}

export interface PartnerPose {
  visible: boolean;
  x: number;
  z: number;
  facingYaw: number;
  joints: JointAngles;
}

export interface AnimationFramePose {
  mainX: number;
  joints: JointAngles;
  partner: PartnerPose;
  ball: BallPose;
  phaseIndex: 0 | 1 | 2;
  contactIntensity: number;
}

interface PartnerKeyframe {
  visible: boolean;
  x: number;
  z: number;
  facingYaw: number;
  joints: JointAngles;
}

interface KeyframeEntry {
  t: number;
  mainX?: number;
  joints: JointAngles;
  partner?: PartnerKeyframe;
  ball: Omit<BallPose, 'squash'>;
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
    fingerCurl: lerp(a.fingerCurl, b.fingerCurl, alpha),
  };
}

const NEUTRAL_PARTNER_JOINTS: JointAngles = {
  pelvisY: -0.06,
  pelvisZ: 0,
  torsoPitch: -0.15,
  torsoYaw: 0,
  headPitch: 0.15,
  leftShoulderX: 0.55,
  leftShoulderZ: -0.14,
  leftElbowX: 0.55,
  rightShoulderX: 0.55,
  rightShoulderZ: 0.14,
  rightElbowX: 0.55,
  leftHipX: 0.35,
  leftKneeX: -0.55,
  rightHipX: 0.35,
  rightKneeX: -0.55,
  fingerCurl: 0.15,
};

const HIDDEN_PARTNER: PartnerKeyframe = {
  visible: false,
  x: 2.5,
  z: 0,
  facingYaw: 0,
  joints: NEUTRAL_PARTNER_JOINTS,
};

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
        fingerCurl: 0.3,
      },
      partner: {
        visible: true,
        x: 0.92,
        z: -1.25,
        facingYaw: Math.PI * 0.82,
        joints: {
          ...NEUTRAL_PARTNER_JOINTS,
          pelvisY: -0.1,
          headPitch: 0.18,
          leftShoulderX: 0.9,
          leftElbowX: 0.85,
          rightShoulderX: 0.9,
          rightElbowX: 0.85,
          leftHipX: 0.52,
          leftKneeX: -0.82,
          rightHipX: 0.48,
          rightKneeX: -0.78,
        },
      },
      ball: { x: 0, y: 2.38, z: -2.4, spinX: 0 },
      contact: 0,
    },
    {
      t: 0.36,
      joints: {
        pelvisY: -0.24,
        pelvisZ: 0.46,
        torsoPitch: -0.45,
        torsoYaw: 0,
        headPitch: 0.28,
        leftShoulderX: 0.85,
        leftShoulderZ: 0.39,
        leftElbowX: 0.04,
        rightShoulderX: 0.85,
        rightShoulderZ: -0.39,
        rightElbowX: 0.04,
        leftHipX: 0.88,
        leftKneeX: -1.35,
        rightHipX: 0.82,
        rightKneeX: -1.28,
        fingerCurl: 0.9,
      },
      partner: {
        visible: true,
        x: 0.92,
        z: -1.25,
        facingYaw: Math.PI * 0.82,
        joints: {
          ...NEUTRAL_PARTNER_JOINTS,
          pelvisY: -0.12,
          headPitch: 0.2,
          leftShoulderX: 1.15,
          leftElbowX: 0.95,
          rightShoulderX: 1.15,
          rightElbowX: 0.95,
          leftHipX: 0.55,
          leftKneeX: -0.86,
          rightHipX: 0.52,
          rightKneeX: -0.82,
        },
      },
      ball: { x: 0, y: 1.42, z: -0.62, spinX: 2.5 },
      contact: 0.15,
    },
    {
      // Exact forearm contact moment (ball touches forearms at y = 0.96, z = -0.04)
      t: 0.51,
      joints: {
        pelvisY: -0.18,
        pelvisZ: 0.44,
        torsoPitch: -0.38,
        torsoYaw: 0,
        headPitch: 0.3,
        leftShoulderX: 1.12,
        leftShoulderZ: 0.4,
        leftElbowX: 0.03,
        rightShoulderX: 1.12,
        rightShoulderZ: -0.4,
        rightElbowX: 0.03,
        leftHipX: 0.72,
        leftKneeX: -1.12,
        rightHipX: 0.68,
        rightKneeX: -1.06,
        fingerCurl: 0.95,
      },
      partner: {
        visible: true,
        x: 0.9,
        z: -1.26,
        facingYaw: Math.PI * 0.82,
        joints: {
          ...NEUTRAL_PARTNER_JOINTS,
          pelvisY: -0.1,
          headPitch: 0.32,
          leftShoulderX: 1.45,
          leftShoulderZ: -0.18,
          leftElbowX: 1.05,
          rightShoulderX: 1.45,
          rightShoulderZ: 0.18,
          rightElbowX: 1.05,
        },
      },
      ball: { x: 0, y: 0.96, z: -0.04, spinX: 4.5 },
      contact: 1,
    },
    {
      t: 0.62,
      joints: {
        pelvisY: -0.08,
        pelvisZ: 0.41,
        torsoPitch: -0.28,
        torsoYaw: 0,
        headPitch: 0.34,
        leftShoulderX: 1.38,
        leftShoulderZ: 0.39,
        leftElbowX: 0.04,
        rightShoulderX: 1.38,
        rightShoulderZ: -0.39,
        rightElbowX: 0.04,
        leftHipX: 0.42,
        leftKneeX: -0.65,
        rightHipX: 0.4,
        rightKneeX: -0.62,
        fingerCurl: 0.9,
      },
      partner: {
        visible: true,
        x: 0.88,
        z: -1.28,
        facingYaw: Math.PI * 0.84,
        joints: {
          ...NEUTRAL_PARTNER_JOINTS,
          pelvisY: -0.12,
          torsoPitch: -0.08,
          headPitch: 0.46,
          leftShoulderX: 1.95,
          leftShoulderZ: -0.24,
          leftElbowX: 1.15,
          rightShoulderX: 1.95,
          rightShoulderZ: 0.24,
          rightElbowX: 1.15,
          fingerCurl: 0.1,
        },
      },
      ball: { x: 0.24, y: 1.72, z: -0.45, spinX: 6.2 },
      contact: 0.25,
    },
    {
      t: 0.82,
      joints: {
        pelvisY: -0.04,
        pelvisZ: 0.39,
        torsoPitch: -0.22,
        torsoYaw: 0,
        headPitch: 0.35,
        leftShoulderX: 1.48,
        leftShoulderZ: 0.36,
        leftElbowX: 0.08,
        rightShoulderX: 1.48,
        rightShoulderZ: -0.36,
        rightElbowX: 0.08,
        leftHipX: 0.3,
        leftKneeX: -0.45,
        rightHipX: 0.28,
        rightKneeX: -0.42,
        fingerCurl: 0.6,
      },
      partner: {
        visible: true,
        x: 0.86,
        z: -1.3,
        facingYaw: Math.PI * 0.85,
        joints: {
          ...NEUTRAL_PARTNER_JOINTS,
          pelvisY: -0.15,
          torsoPitch: -0.08,
          headPitch: 0.52,
          leftShoulderX: 2.25,
          leftShoulderZ: -0.22,
          leftElbowX: 1.2,
          rightShoulderX: 2.25,
          rightShoulderZ: 0.22,
          rightElbowX: 1.2,
          leftHipX: 0.62,
          leftKneeX: -0.96,
          rightHipX: 0.58,
          rightKneeX: -0.9,
          fingerCurl: 0.08,
        },
      },
      ball: { x: 0.62, y: 2.65, z: -0.98, spinX: 8.5 },
      contact: 0,
    },
    {
      t: 1,
      joints: {
        pelvisY: -0.1,
        pelvisZ: 0.43,
        torsoPitch: -0.28,
        torsoYaw: 0,
        headPitch: 0.28,
        leftShoulderX: 0.8,
        leftShoulderZ: 0.1,
        leftElbowX: 0.38,
        rightShoulderX: 0.8,
        rightShoulderZ: -0.1,
        rightElbowX: 0.38,
        leftHipX: 0.52,
        leftKneeX: -0.82,
        rightHipX: 0.5,
        rightKneeX: -0.78,
        fingerCurl: 0.35,
      },
      partner: {
        visible: true,
        x: 0.86,
        z: -1.3,
        facingYaw: Math.PI * 0.85,
        joints: {
          ...NEUTRAL_PARTNER_JOINTS,
          pelvisY: -0.1,
          torsoPitch: -0.1,
          headPitch: 0.5,
          leftShoulderX: 2.38,
          leftShoulderZ: -0.18,
          leftElbowX: 1.02,
          rightShoulderX: 2.38,
          rightShoulderZ: 0.18,
          rightElbowX: 1.02,
          fingerCurl: 0.1,
        },
      },
      ball: { x: 0.82, y: 1.96, z: -1.18, spinX: 10.5 },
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
        fingerCurl: 0.12,
      },
      partner: {
        visible: true,
        x: -1.35,
        z: 0.35,
        facingYaw: -0.15,
        joints: {
          ...NEUTRAL_PARTNER_JOINTS,
          pelvisY: -0.08,
          torsoPitch: -0.2,
          headPitch: 0.28,
          leftShoulderX: 0.5,
          leftElbowX: 0.6,
          rightShoulderX: 0.5,
          rightElbowX: 0.6,
        },
      },
      ball: { x: 0.45, y: 3.15, z: -1.35, spinX: 0 },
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
        leftShoulderX: 2.24,
        leftShoulderZ: -0.26,
        leftElbowX: 1.32,
        rightShoulderX: 2.24,
        rightShoulderZ: 0.26,
        rightElbowX: 1.32,
        leftHipX: 0.78,
        leftKneeX: -1.18,
        rightHipX: 0.72,
        rightKneeX: -1.12,
        fingerCurl: 0.08,
      },
      partner: {
        visible: true,
        x: -1.32,
        z: 0.05,
        facingYaw: -0.18,
        joints: {
          ...NEUTRAL_PARTNER_JOINTS,
          pelvisY: -0.12,
          torsoPitch: -0.24,
          headPitch: 0.35,
          leftShoulderX: 0.35,
          leftElbowX: 0.5,
          rightShoulderX: -0.25,
          rightElbowX: 0.45,
          leftHipX: 0.55,
          leftKneeX: -0.65,
          rightHipX: -0.2,
          rightKneeX: -0.45,
        },
      },
      ball: { x: 0.05, y: 2.06, z: 0.08, spinX: 1.5 },
      contact: 0.25,
    },
    {
      // Fingertips cushion the ball just above forehead
      t: 0.51,
      joints: {
        pelvisY: -0.14,
        pelvisZ: 0.44,
        torsoPitch: -0.1,
        torsoYaw: 0.14,
        headPitch: 0.55,
        leftShoulderX: 2.44,
        leftShoulderZ: -0.18,
        leftElbowX: 1.05,
        rightShoulderX: 2.44,
        rightShoulderZ: 0.18,
        rightElbowX: 1.05,
        leftHipX: 0.56,
        leftKneeX: -0.88,
        rightHipX: 0.52,
        rightKneeX: -0.84,
        fingerCurl: 0.15,
      },
      partner: {
        visible: true,
        x: -1.28,
        z: -0.35,
        facingYaw: -0.12,
        joints: {
          ...NEUTRAL_PARTNER_JOINTS,
          pelvisY: -0.18,
          torsoPitch: -0.35,
          headPitch: 0.4,
          leftShoulderX: -0.75,
          leftElbowX: 0.25,
          rightShoulderX: -0.75,
          rightElbowX: 0.25,
          leftHipX: 0.8,
          leftKneeX: -1.2,
          rightHipX: 0.78,
          rightKneeX: -1.16,
        },
      },
      ball: { x: 0, y: 1.84, z: 0.24, spinX: 2.2 },
      contact: 1,
    },
    {
      t: 0.64,
      joints: {
        pelvisY: 0.02,
        pelvisZ: 0.42,
        torsoPitch: -0.15,
        torsoYaw: 0.22,
        headPitch: 0.48,
        leftShoulderX: 2.66,
        leftShoulderZ: -0.12,
        leftElbowX: 0.22,
        rightShoulderX: 2.66,
        rightShoulderZ: 0.12,
        rightElbowX: 0.22,
        leftHipX: 0.2,
        leftKneeX: -0.3,
        rightHipX: 0.18,
        rightKneeX: -0.28,
        fingerCurl: 0.02,
      },
      partner: {
        visible: true,
        x: -1.25,
        z: -0.72,
        facingYaw: -0.05,
        joints: {
          ...NEUTRAL_PARTNER_JOINTS,
          pelvisY: 0.18,
          torsoPitch: 0.1,
          headPitch: 0.45,
          leftShoulderX: 2.1,
          leftElbowX: 0.4,
          rightShoulderX: 1.6,
          rightElbowX: 1.2,
          leftHipX: 0.1,
          leftKneeX: -0.45,
          rightHipX: 0.08,
          rightKneeX: -0.42,
        },
      },
      ball: { x: -0.46, y: 2.52, z: -0.32, spinX: 3.4 },
      contact: 0.15,
    },
    {
      t: 0.82,
      joints: {
        pelvisY: 0.04,
        pelvisZ: 0.42,
        torsoPitch: -0.15,
        torsoYaw: 0.22,
        headPitch: 0.44,
        leftShoulderX: 2.62,
        leftShoulderZ: -0.12,
        leftElbowX: 0.18,
        rightShoulderX: 2.62,
        rightShoulderZ: 0.12,
        rightElbowX: 0.18,
        leftHipX: 0.15,
        leftKneeX: -0.22,
        rightHipX: 0.15,
        rightKneeX: -0.22,
        fingerCurl: 0.04,
      },
      partner: {
        visible: true,
        x: -1.22,
        z: -0.98,
        facingYaw: 0,
        joints: {
          ...NEUTRAL_PARTNER_JOINTS,
          pelvisY: 0.48,
          torsoPitch: 0.2,
          torsoYaw: 0.32,
          headPitch: 0.44,
          leftShoulderX: 2.35,
          leftShoulderZ: -0.15,
          leftElbowX: 0.35,
          rightShoulderX: 2.05,
          rightShoulderZ: 0.52,
          rightElbowX: 1.6,
          leftHipX: -0.1,
          leftKneeX: -0.75,
          rightHipX: -0.15,
          rightKneeX: -0.82,
          fingerCurl: 0.02,
        },
      },
      ball: { x: -0.94, y: 3.04, z: -0.88, spinX: 5.0 },
      contact: 0,
    },
    {
      t: 1,
      joints: {
        pelvisY: -0.05,
        pelvisZ: 0.43,
        torsoPitch: -0.12,
        torsoYaw: 0.12,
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
        fingerCurl: 0.12,
      },
      partner: {
        visible: true,
        x: -1.2,
        z: -1.1,
        facingYaw: 0,
        joints: {
          ...NEUTRAL_PARTNER_JOINTS,
          pelvisY: 0.56,
          torsoPitch: -0.14,
          torsoYaw: -0.18,
          headPitch: 0.32,
          leftShoulderX: 0.9,
          leftElbowX: 0.7,
          rightShoulderX: 2.95,
          rightShoulderZ: -0.04,
          rightElbowX: 0.08,
          leftHipX: 0.2,
          leftKneeX: -0.55,
          rightHipX: 0.18,
          rightKneeX: -0.52,
          fingerCurl: 0,
        },
      },
      ball: { x: -1.04, y: 2.66, z: -1.18, spinX: 6.8 },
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
        fingerCurl: 0.2,
      },
      ball: { x: -0.14, y: 1.0, z: 0.68, spinX: 0 },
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
        rightShoulderX: -0.98,
        rightShoulderZ: 0.14,
        rightElbowX: 0.08,
        leftHipX: 0.54,
        leftKneeX: -0.62,
        rightHipX: -0.26,
        rightKneeX: -0.38,
        fingerCurl: 0.35,
      },
      ball: { x: 0.12, y: 1.24, z: 0.62, spinX: 1 },
      contact: 0.15,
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
        rightShoulderX: 0.88,
        rightShoulderZ: -0.08,
        rightElbowX: 0.06,
        leftHipX: 0.42,
        leftKneeX: -0.45,
        rightHipX: -0.12,
        rightKneeX: -0.25,
        fingerCurl: 0.85,
      },
      ball: { x: 0.19, y: 0.94, z: 0.56, spinX: 3 },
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
        rightShoulderX: 1.88,
        rightShoulderZ: -0.05,
        rightElbowX: 0.15,
        leftHipX: 0.22,
        leftKneeX: -0.24,
        rightHipX: 0.35,
        rightKneeX: -0.32,
        fingerCurl: 0.4,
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
        fingerCurl: 0.2,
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
        fingerCurl: 0.1,
      },
      ball: { x: -0.12, y: 1.54, z: 0.66, spinX: 0 },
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
        fingerCurl: 0.05,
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
        rightElbowX: 0.06,
        leftHipX: 0.25,
        leftKneeX: -0.22,
        rightHipX: -0.1,
        rightKneeX: -0.15,
        fingerCurl: 0,
      },
      ball: { x: 0.19, y: 2.18, z: 0.68, spinX: 4 },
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
        fingerCurl: 0.15,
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
        fingerCurl: 0.2,
      },
      ball: { x: 0.05, y: 2.2, z: -3.45, spinX: 22 },
      contact: 0,
    },
  ],

  smash: [
    {
      // Step 1 of approach while Tosser (#3) sets the ball
      t: 0,
      joints: {
        pelvisY: -0.04,
        pelvisZ: 0.95,
        torsoPitch: -0.22,
        torsoYaw: 0.05,
        headPitch: 0.35,
        leftShoulderX: 0.45,
        leftShoulderZ: -0.15,
        leftElbowX: 0.65,
        rightShoulderX: -0.35,
        rightShoulderZ: 0.15,
        rightElbowX: 0.55,
        leftHipX: 0.52,
        leftKneeX: -0.45,
        rightHipX: -0.28,
        rightKneeX: -0.42,
        fingerCurl: 0.1,
      },
      partner: {
        visible: true,
        x: -1.05,
        z: -1.18,
        facingYaw: -Math.PI * 0.48,
        joints: {
          ...NEUTRAL_PARTNER_JOINTS,
          pelvisY: -0.12,
          torsoPitch: -0.08,
          headPitch: 0.52,
          leftShoulderX: 2.42,
          leftShoulderZ: -0.18,
          leftElbowX: 1.05,
          rightShoulderX: 2.42,
          rightShoulderZ: 0.18,
          rightElbowX: 1.05,
          leftHipX: 0.55,
          leftKneeX: -0.88,
          rightHipX: 0.52,
          rightKneeX: -0.84,
          fingerCurl: 0.12,
        },
      },
      ball: { x: -0.84, y: 2.02, z: -1.18, spinX: 0 },
      contact: 0,
    },
    {
      // Step 2 plant + two-arm backswing crouch as set arcs upward
      t: 0.22,
      joints: {
        pelvisY: -0.18,
        pelvisZ: 0.15,
        torsoPitch: -0.38,
        torsoYaw: 0.14,
        headPitch: 0.45,
        leftShoulderX: -0.82,
        leftShoulderZ: -0.16,
        leftElbowX: 0.22,
        rightShoulderX: -0.82,
        rightShoulderZ: 0.16,
        rightElbowX: 0.22,
        leftHipX: 0.84,
        leftKneeX: -1.25,
        rightHipX: 0.78,
        rightKneeX: -1.18,
        fingerCurl: 0.08,
      },
      partner: {
        visible: true,
        x: -1.05,
        z: -1.18,
        facingYaw: -Math.PI * 0.48,
        joints: {
          ...NEUTRAL_PARTNER_JOINTS,
          pelvisY: 0.02,
          torsoPitch: -0.12,
          headPitch: 0.45,
          leftShoulderX: 2.64,
          leftShoulderZ: -0.12,
          leftElbowX: 0.22,
          rightShoulderX: 2.64,
          rightShoulderZ: 0.12,
          rightElbowX: 0.22,
          leftHipX: 0.2,
          leftKneeX: -0.3,
          rightHipX: 0.18,
          rightKneeX: -0.28,
          fingerCurl: 0.02,
        },
      },
      ball: { x: -0.22, y: 3.16, z: -1.17, spinX: 1.2 },
      contact: 0,
    },
    {
      // Takeoff & arched bow draw at peak climb; Tosser watches in cover stance
      t: 0.38,
      joints: {
        pelvisY: 0.48,
        pelvisZ: -0.5,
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
        fingerCurl: 0.02,
      },
      partner: {
        visible: true,
        x: -1.08,
        z: -1.18,
        facingYaw: -Math.PI * 0.42,
        joints: {
          ...NEUTRAL_PARTNER_JOINTS,
          pelvisY: -0.06,
          headPitch: 0.34,
        },
      },
      ball: { x: 0.14, y: 2.95, z: -1.14, spinX: 2.5 },
      contact: 0.18,
    },
    {
      // Peak spike strike above net
      t: 0.53,
      joints: {
        pelvisY: 0.62,
        pelvisZ: -0.88,
        torsoPitch: -0.18,
        torsoYaw: -0.24,
        headPitch: 0.3,
        leftShoulderX: 0.82,
        leftShoulderZ: -0.22,
        leftElbowX: 0.78,
        rightShoulderX: 3.04,
        rightShoulderZ: -0.04,
        rightElbowX: 0.05,
        leftHipX: 0.24,
        leftKneeX: -0.62,
        rightHipX: 0.2,
        rightKneeX: -0.58,
        fingerCurl: 0,
      },
      partner: {
        visible: true,
        x: -1.12,
        z: -1.15,
        facingYaw: -Math.PI * 0.35,
        joints: {
          ...NEUTRAL_PARTNER_JOINTS,
          pelvisY: -0.12,
          torsoPitch: -0.26,
          headPitch: 0.38,
          leftHipX: 0.6,
          leftKneeX: -0.92,
          rightHipX: 0.55,
          rightKneeX: -0.88,
        },
      },
      ball: { x: 0.19, y: 2.75, z: -1.16, spinX: 6 },
      contact: 1,
    },
    {
      // Two-foot cushioned landing
      t: 0.78,
      joints: {
        pelvisY: -0.18,
        pelvisZ: -1.05,
        torsoPitch: -0.34,
        torsoYaw: -0.1,
        headPitch: 0.14,
        leftShoulderX: 0.45,
        leftShoulderZ: -0.2,
        leftElbowX: 0.6,
        rightShoulderX: 0.65,
        rightShoulderZ: -0.18,
        rightElbowX: 0.35,
        leftHipX: 0.82,
        leftKneeX: -1.28,
        rightHipX: 0.8,
        rightKneeX: -1.24,
        fingerCurl: 0.25,
      },
      partner: {
        visible: true,
        x: -1.12,
        z: -1.15,
        facingYaw: -Math.PI * 0.25,
        joints: {
          ...NEUTRAL_PARTNER_JOINTS,
          pelvisY: -0.1,
          headPitch: 0.2,
        },
      },
      ball: { x: 0.1, y: 1.25, z: -2.9, spinX: 18 },
      contact: 0.08,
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
        fingerCurl: 0.25,
      },
      partner: {
        visible: true,
        x: -1.12,
        z: -1.15,
        facingYaw: -0.2,
        joints: NEUTRAL_PARTNER_JOINTS,
      },
      ball: { x: 0.05, y: 0.14, z: -4.25, spinX: 28 },
      contact: 0,
    },
  ],

  block: [
    {
      t: 0,
      mainX: -0.32,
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
        fingerCurl: 0.05,
      },
      partner: {
        visible: true,
        x: 0.32,
        z: -1.35,
        facingYaw: 0,
        joints: {
          pelvisY: -0.14,
          pelvisZ: 0,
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
          fingerCurl: 0.05,
        },
      },
      ball: { x: 0, y: 2.75, z: -3.2, spinX: 0 },
      contact: 0,
    },
    {
      t: 0.35,
      mainX: -0.3,
      joints: {
        pelvisY: 0.42,
        pelvisZ: -1.45,
        torsoPitch: -0.08,
        torsoYaw: 0,
        headPitch: 0.35,
        leftShoulderX: 2.95,
        leftShoulderZ: 0.08,
        leftElbowX: 0.06,
        rightShoulderX: 2.95,
        rightShoulderZ: -0.14,
        rightElbowX: 0.06,
        leftHipX: 0.12,
        leftKneeX: -0.2,
        rightHipX: 0.12,
        rightKneeX: -0.2,
        fingerCurl: 0,
      },
      partner: {
        visible: true,
        x: 0.3,
        z: -1.45,
        facingYaw: 0,
        joints: {
          pelvisY: 0.42,
          pelvisZ: 0,
          torsoPitch: -0.08,
          torsoYaw: 0,
          headPitch: 0.35,
          leftShoulderX: 2.95,
          leftShoulderZ: 0.14,
          leftElbowX: 0.06,
          rightShoulderX: 2.95,
          rightShoulderZ: -0.08,
          rightElbowX: 0.06,
          leftHipX: 0.12,
          leftKneeX: -0.2,
          rightHipX: 0.12,
          rightKneeX: -0.2,
          fingerCurl: 0,
        },
      },
      ball: { x: 0, y: 2.68, z: -2.32, spinX: 8 },
      contact: 0.3,
    },
    {
      t: 0.53,
      mainX: -0.28,
      joints: {
        pelvisY: 0.54,
        pelvisZ: -1.48,
        torsoPitch: -0.14,
        torsoYaw: 0,
        headPitch: 0.3,
        leftShoulderX: 3.12,
        leftShoulderZ: 0.08,
        leftElbowX: 0.06,
        rightShoulderX: 3.12,
        rightShoulderZ: -0.14,
        rightElbowX: 0.06,
        leftHipX: 0.1,
        leftKneeX: -0.18,
        rightHipX: 0.1,
        rightKneeX: -0.18,
        fingerCurl: 0,
      },
      partner: {
        visible: true,
        x: 0.28,
        z: -1.48,
        facingYaw: 0,
        joints: {
          pelvisY: 0.54,
          pelvisZ: 0,
          torsoPitch: -0.14,
          torsoYaw: 0,
          headPitch: 0.3,
          leftShoulderX: 3.12,
          leftShoulderZ: 0.14,
          leftElbowX: 0.06,
          rightShoulderX: 3.12,
          rightShoulderZ: -0.08,
          rightElbowX: 0.06,
          leftHipX: 0.1,
          leftKneeX: -0.18,
          rightHipX: 0.1,
          rightKneeX: -0.18,
          fingerCurl: 0,
        },
      },
      ball: { x: 0, y: 2.66, z: -1.82, spinX: 12 },
      contact: 1,
    },
    {
      t: 0.78,
      mainX: -0.32,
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
        fingerCurl: 0.15,
      },
      partner: {
        visible: true,
        x: 0.32,
        z: -1.38,
        facingYaw: 0,
        joints: {
          pelvisY: -0.16,
          pelvisZ: 0,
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
          fingerCurl: 0.15,
        },
      },
      ball: { x: 0, y: 1.55, z: -2.95, spinX: 16 },
      contact: 0.1,
    },
    {
      t: 1,
      mainX: -0.32,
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
        fingerCurl: 0.15,
      },
      partner: {
        visible: true,
        x: 0.32,
        z: -1.35,
        facingYaw: 0,
        joints: {
          pelvisY: -0.06,
          pelvisZ: 0,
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
          fingerCurl: 0.15,
        },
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
  const isContactSegment = (prev.contact ?? 0) > 0.7 || (next.contact ?? 0) > 0.7;
  const arcLift = isContactSegment ? 0 : 0.24 * 4 * u * (1 - u);
  const contactIntensity = lerp(prev.contact ?? 0, next.contact ?? 0, localAlpha);
  const squash = Math.pow(Math.max(0, contactIntensity), 2.2);

  const prevPartner = prev.partner ?? HIDDEN_PARTNER;
  const nextPartner = next.partner ?? HIDDEN_PARTNER;

  return {
    mainX: lerp(prev.mainX ?? 0, next.mainX ?? 0, localAlpha),
    joints: lerpJoints(prev.joints, next.joints, localAlpha),
    partner: {
      visible: prevPartner.visible || nextPartner.visible,
      x: lerp(prevPartner.x, nextPartner.x, localAlpha),
      z: lerp(prevPartner.z, nextPartner.z, localAlpha),
      facingYaw: lerp(prevPartner.facingYaw, nextPartner.facingYaw, localAlpha),
      joints: lerpJoints(prevPartner.joints, nextPartner.joints, localAlpha),
    },
    ball: {
      x: lerp(prev.ball.x, next.ball.x, u),
      y: lerp(prev.ball.y, next.ball.y, u) + arcLift,
      z: lerp(prev.ball.z, next.ball.z, u),
      spinX: lerp(prev.ball.spinX, next.ball.spinX, u),
      squash,
    },
    phaseIndex,
    contactIntensity,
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

export const QUESTION_TIME_LIMIT_SECONDS = 10;

export function isQuestionTimedOut(picked: number | undefined): boolean {
  return picked === -1;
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
    if (typeof picked === 'number' && picked >= 0) {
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
  const zoneTarget = Math.min(3, progress.inspectedZones.length);
  const techTarget = Math.min(4, progress.viewedTechniques3D.length);
  const quizDone = progress.bestQuizScore !== null ? 1 : 0;

  const totalSteps = 8;
  const completedSteps = zoneTarget + techTarget + quizDone;
  const percent = Math.round((completedSteps / totalSteps) * 100);

  return { percent, completedSteps, totalSteps };
}
