import * as THREE from 'three';
import type { AnimationFramePose } from '../../utils/volleyballLogic';

export interface AthleteRig {
  root: THREE.Group;
  pelvis: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  leftHip: THREE.Group;
  leftKnee: THREE.Group;
  rightHip: THREE.Group;
  rightKnee: THREE.Group;
  contactShadow: THREE.Mesh;
}

export interface NetAssembly {
  group: THREE.Group;
  netMeshGroup: THREE.Group;
  setHeight: (meters: number) => void;
}

export function createWoodCourtTexture(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#d49a56';
  ctx.fillRect(0, 0, 512, 512);

  const plankHeight = 32;
  const plankWidth = 128;
  for (let row = 0; row < 512 / plankHeight; row++) {
    const y = row * plankHeight;
    const offset = (row % 2) * (plankWidth / 2);
    for (let col = -1; col < 512 / plankWidth + 1; col++) {
      const x = col * plankWidth + offset;
      const shade = ((row * 7 + col * 13) % 5) * 4 - 8;
      ctx.fillStyle = `rgb(${212 + shade}, ${152 + shade}, ${84 + Math.floor(shade * 0.6)})`;
      ctx.fillRect(x, y, plankWidth - 1, plankHeight - 1);
      ctx.strokeStyle = 'rgba(120, 74, 28, 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, plankWidth, plankHeight);
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 6);
  map.anisotropy = maxAnisotropy;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bctx = bumpCanvas.getContext('2d')!;
  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, 512, 512);
  bctx.strokeStyle = '#333333';
  bctx.lineWidth = 2;
  for (let row = 0; row < 512 / plankHeight; row++) {
    const y = row * plankHeight;
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.lineTo(512, y);
    bctx.stroke();
  }
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(4, 6);

  return { map, bumpMap };
}

export function createVolleyballTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 512, 256);

  // Authentic curved blue & yellow panel bands
  ctx.fillStyle = '#1d4ed8';
  for (let i = 0; i < 6; i++) {
    const x = i * 85;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 35, 85, x - 20, 170, x + 28, 256);
    ctx.lineTo(x + 68, 256);
    ctx.bezierCurveTo(x + 20, 170, x + 75, 85, x + 40, 0);
    ctx.closePath();
    ctx.fill();
  }

  // Subtle seam lines
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 6; i++) {
    const x = i * 85;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 35, 85, x - 20, 170, x + 28, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createNetGridTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 64);

  ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 256; x += 16) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 64);
    ctx.stroke();
  }
  for (let y = 0; y <= 64; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 2);
  return tex;
}

export function createJerseyNumberTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = '#f97316';
  ctx.fillRect(0, 0, 12, 128);
  ctx.fillRect(116, 0, 12, 128);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 68px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('8', 64, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function buildCourtAndNet(maxAnisotropy: number): {
  courtGroup: THREE.Group;
  netAssembly: NetAssembly;
} {
  const courtGroup = new THREE.Group();

  // Outer gymnasium apron
  const apronMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.85,
    metalness: 0.05,
  });
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), apronMat);
  apron.rotation.x = -Math.PI / 2;
  apron.position.y = -0.02;
  apron.receiveShadow = true;
  courtGroup.add(apron);

  // Hardwood playable surface (11m wide x 20m deep)
  const { map: woodMap, bumpMap: woodBump } = createWoodCourtTexture(maxAnisotropy);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: woodMap,
    bumpMap: woodBump,
    bumpScale: 0.008,
    roughness: 0.42,
    metalness: 0.05,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 22), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -2.1);
  floor.receiveShadow = true;
  courtGroup.add(floor);

  // Crisp White Court Lines (offset y = 0.02 + polygonOffset to avoid Z-fighting)
  const lineMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.65,
    metalness: 0.02,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const addLine = (w: number, d: number, x: number, z: number) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lineMat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.02, z);
    mesh.receiveShadow = true;
    courtGroup.add(mesh);
  };

  const netZ = -2.1;
  // Center line (under net)
  addLine(9.05, 0.06, 0, netZ);
  // Home 3m attack line
  addLine(9.05, 0.06, 0, netZ + 3.0);
  // Opponent 3m attack line
  addLine(9.05, 0.06, 0, netZ - 3.0);
  // Home endline (9m from net)
  addLine(9.05, 0.06, 0, netZ + 9.0);
  // Opponent endline
  addLine(9.05, 0.06, 0, netZ - 9.0);
  // Sidelines (18m long)
  addLine(0.06, 18.06, -4.5, netZ);
  addLine(0.06, 18.06, 4.5, netZ);

  // Net Assembly
  const netGroup = new THREE.Group();
  netGroup.position.set(0, 0, netZ);

  const postMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.3,
    metalness: 0.78,
  });
  const padMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.75,
    metalness: 0.05,
  });

  [-4.95, 4.95].forEach((x) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.65, 16), postMat);
    post.position.set(x, 1.325, 0);
    post.castShadow = true;
    netGroup.add(post);

    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 1.9, 16), padMat);
    pad.position.set(x, 0.95, 0);
    pad.castShadow = true;
    netGroup.add(pad);
  });

  const netMeshGroup = new THREE.Group();
  const netTexture = createNetGridTexture();
  const meshMat = new THREE.MeshStandardMaterial({
    map: netTexture,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
    roughness: 0.85,
  });
  const netPlane = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 1.0), meshMat);
  netPlane.position.y = -0.5;
  netMeshGroup.add(netPlane);

  const tapeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.6,
    metalness: 0.05,
  });
  const topTape = new THREE.Mesh(new THREE.BoxGeometry(9.55, 0.075, 0.025), tapeMat);
  topTape.position.y = -0.0375;
  topTape.castShadow = true;
  netMeshGroup.add(topTape);

  const bottomTape = new THREE.Mesh(new THREE.BoxGeometry(9.55, 0.045, 0.02), tapeMat);
  bottomTape.position.y = -0.98;
  netMeshGroup.add(bottomTape);

  // Red & White Antennas at x = +-4.5
  const antWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const antRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
  [-4.5, 4.5].forEach((ax) => {
    for (let seg = 0; seg < 8; seg++) {
      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.1, 10),
        seg % 2 === 0 ? antRed : antWhite
      );
      band.position.set(ax, -0.95 + seg * 0.22 + 0.05, 0);
      netMeshGroup.add(band);
    }
  });

  netMeshGroup.position.y = 2.43; // Default Putra height
  netGroup.add(netMeshGroup);
  courtGroup.add(netGroup);

  return {
    courtGroup,
    netAssembly: {
      group: netGroup,
      netMeshGroup,
      setHeight: (meters: number) => {
        netMeshGroup.position.y = meters;
      },
    },
  };
}

export function buildAthleteRig(maxAnisotropy: number): AthleteRig {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xe6ad85,
    roughness: 0.68,
    metalness: 0.02,
  });
  const jerseyMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: createJerseyNumberTexture(maxAnisotropy),
    roughness: 0.6,
    metalness: 0.04,
  });
  const jerseyTrimMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.6,
    metalness: 0.04,
  });
  const shortsMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.78,
    metalness: 0.03,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x1e1b18,
    roughness: 0.52,
    metalness: 0.05,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    roughness: 0.4,
    metalness: 0.1,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.45,
    metalness: 0.08,
  });
  const kneePadMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.85,
    metalness: 0.02,
  });

  // Ground Contact Shadow
  const shadowGeo = new THREE.CircleGeometry(0.42, 24);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x0f172a,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.024;
  root.add(contactShadow);

  // Pelvis (hip height at 0.90m standing)
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.9, 0);
  root.add(pelvis);

  const pelvisMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.21), shortsMat);
  pelvisMesh.castShadow = true;
  pelvis.add(pelvisMesh);

  // Torso Pivot
  const torso = new THREE.Group();
  torso.position.set(0, 0.07, 0);
  pelvis.add(torso);

  const chestMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.145, 0.44, 16), jerseyMat);
  chestMesh.position.y = 0.22;
  chestMesh.castShadow = true;
  torso.add(chestMesh);

  const shoulderYoke = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.09, 0.2), jerseyTrimMat);
  shoulderYoke.position.y = 0.41;
  shoulderYoke.castShadow = true;
  torso.add(shoulderYoke);

  // Head Pivot
  const head = new THREE.Group();
  head.position.set(0, 0.48, 0);
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.09, 12), skinMat);
  neck.position.y = 0.03;
  head.add(neck);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 16), skinMat);
  skull.position.y = 0.15;
  skull.castShadow = true;
  head.add(skull);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.121, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.position.set(0, 0.16, 0.015);
  hairCap.rotation.x = -0.25;
  head.add(hairCap);

  const headband = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.016, 8, 24), accentMat);
  headband.rotation.x = Math.PI / 2 - 0.12;
  headband.position.set(0, 0.19, 0);
  head.add(headband);

  const ponytail = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.22, 12), hairMat);
  ponytail.position.set(0, 0.14, 0.15);
  ponytail.rotation.x = Math.PI * 0.72;
  head.add(ponytail);

  // Build Arm helper
  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.22, 0.41, 0);
    torso.add(shoulder);

    const shoulderJoint = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), jerseyTrimMat);
    shoulder.add(shoulderJoint);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.26, 12), skinMat);
    upperArm.position.y = -0.13;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.26, 0);
    shoulder.add(elbow);

    const elbowSphere = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), skinMat);
    elbow.add(elbowSphere);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.25, 12), skinMat);
    forearm.position.y = -0.125;
    forearm.castShadow = true;
    elbow.add(forearm);

    const wristband = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.045, 12), accentMat);
    wristband.position.y = -0.22;
    elbow.add(wristband);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.11, 0.03), skinMat);
    hand.position.y = -0.295;
    hand.castShadow = true;
    elbow.add(hand);

    return { shoulder, elbow };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Build Leg helper
  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.1, -0.04, 0);
    pelvis.add(hip);

    const shortsLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.16, 12), shortsMat);
    shortsLeg.position.y = -0.07;
    shortsLeg.castShadow = true;
    hip.add(shortsLeg);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.055, 0.28, 12), skinMat);
    thigh.position.y = -0.25;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.4, 0);
    hip.add(knee);

    const kneePad = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.056, 0.11, 12), kneePadMat);
    kneePad.castShadow = true;
    knee.add(kneePad);

    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.04, 0.34, 12), skinMat);
    calf.position.y = -0.19;
    calf.castShadow = true;
    knee.add(calf);

    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.041, 0.11, 12), shoeMat);
    sock.position.y = -0.36;
    knee.add(sock);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.075, 0.21), shoeMat);
    shoe.position.set(0, -0.43, -0.035);
    shoe.castShadow = true;
    knee.add(shoe);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.025, 0.22), accentMat);
    sole.position.set(0, -0.46, -0.035);
    knee.add(sole);

    return { hip, knee };
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  return {
    root,
    pelvis,
    torso,
    head,
    leftShoulder: leftArm.shoulder,
    leftElbow: leftArm.elbow,
    rightShoulder: rightArm.shoulder,
    rightElbow: rightArm.elbow,
    leftHip: leftLeg.hip,
    leftKnee: leftLeg.knee,
    rightHip: rightLeg.hip,
    rightKnee: rightLeg.knee,
    contactShadow,
  };
}

export function applyPoseToAthlete(rig: AthleteRig, pose: AnimationFramePose): void {
  const j = pose.joints;
  rig.pelvis.position.set(0, 0.9 + j.pelvisY, j.pelvisZ);
  rig.torso.rotation.set(j.torsoPitch, j.torsoYaw, 0);
  rig.head.rotation.set(j.headPitch, 0, 0);

  rig.leftShoulder.rotation.set(j.leftShoulderX, 0, j.leftShoulderZ);
  rig.leftElbow.rotation.set(j.leftElbowX, 0, 0);

  rig.rightShoulder.rotation.set(j.rightShoulderX, 0, j.rightShoulderZ);
  rig.rightElbow.rotation.set(j.rightElbowX, 0, 0);

  rig.leftHip.rotation.set(j.leftHipX, 0, 0);
  rig.leftKnee.rotation.set(j.leftKneeX, 0, 0);

  rig.rightHip.rotation.set(j.rightHipX, 0, 0);
  rig.rightKnee.rotation.set(j.rightKneeX, 0, 0);

  // Contact shadow follows player horizontally and shrinks slightly when jumping
  rig.contactShadow.position.set(0, 0.024, j.pelvisZ);
  const jumpHeight = Math.max(0, j.pelvisY);
  const shadowScale = Math.max(0.58, 1 - jumpHeight * 0.55);
  rig.contactShadow.scale.set(shadowScale, shadowScale, 1);
  (rig.contactShadow.material as THREE.MeshBasicMaterial).opacity =
    0.38 * shadowScale;
}
