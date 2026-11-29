import * as THREE from 'three';
import type { AnimationFramePose, JointAngles } from '../../utils/volleyballLogic';

export interface AthleteRig {
  root: THREE.Group;
  pelvis: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  leftFingers: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  rightFingers: THREE.Group;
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

export function createJerseyNumberTexture(
  maxAnisotropy: number,
  jerseyNumber = '8'
): THREE.CanvasTexture {
  // UV wraps around LatheGeometry: phi=0 (u=0/1) is +Z (back), phi=PI (u=0.5) is -Z (chest front)
  // CanvasTexture has flipY=true, so canvas y=0 maps to top (collar, v=1) and y=256 maps to waist (v=0).
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Base royal blue SMPN 3 Balung jersey
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle fabric rib shading
  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  for (let y = 0; y < 256; y += 8) {
    ctx.fillRect(0, y, 512, 2);
  }

  // Orange side piping along left & right ribs (u=0.25 and u=0.75)
  ctx.fillStyle = '#f97316';
  ctx.fillRect(116, 0, 24, 256);
  ctx.fillRect(372, 0, 24, 256);

  // White & orange collar band at top (v=1 => y=0)
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 18);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(0, 18, 512, 6);

  // School name + crisp jersey number on chest (u=0.5 => x=256) and back (u=0/1 => x=0 & 512)
  const drawMarkings = (cx: number) => {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // School label across upper chest / shoulders
    ctx.fillStyle = '#fed7aa';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('SMPN 3 BALUNG', cx, 66);

    // Jersey number
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 88px sans-serif';
    ctx.fillText(jerseyNumber, cx, 134);
    ctx.restore();
  };

  drawMarkings(256);
  drawMarkings(0);
  drawMarkings(512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createGymBannerTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 1024, 0);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.5, '#1e3a8a');
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 192);

  // Orange accent borders
  ctx.fillStyle = '#f97316';
  ctx.fillRect(0, 0, 1024, 10);
  ctx.fillRect(0, 182, 1024, 10);

  // Emblem badges on left & right
  [84, 940].forEach((bx) => {
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(bx, 96, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('V8', bx, 98);
  });

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText('GOR SMPN 3 BALUNG', 512, 76);

  ctx.fillStyle = '#fed7aa';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('MEDIA PEMBELAJARAN BOLA VOLI · PJOK KELAS VIII', 512, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createSidelineLabelTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(0, 0, 1024, 128);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(0, 0, 1024, 10);
  ctx.fillRect(0, 118, 1024, 10);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SMPN 3 BALUNG  ·  BOLA VOLI', 512, 66);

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

  // SMPN 3 BALUNG Sideline Court Apron Strips
  const sidelineTex = createSidelineLabelTexture(maxAnisotropy);
  const sidelineMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: sidelineTex,
    roughness: 0.72,
    metalness: 0.04,
  });
  [-5.25, 5.25].forEach((sx) => {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 0.88), sidelineMat);
    strip.rotation.x = -Math.PI / 2;
    strip.rotation.z = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
    strip.position.set(sx, 0.015, netZ + 1.4);
    strip.receiveShadow = true;
    courtGroup.add(strip);
  });

  // Back-wall GOR SMPN 3 BALUNG Banner behind opponent court (framed cleanly in serong & depan views)
  const bannerTex = createGymBannerTexture(maxAnisotropy);
  const bannerGroup = new THREE.Group();
  bannerGroup.position.set(-1.1, 2.45, -10.8);

  const bannerFrame = new THREE.Mesh(
    new THREE.BoxGeometry(8.6, 1.62, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6, metalness: 0.2 })
  );
  bannerGroup.add(bannerFrame);

  const bannerFace = new THREE.Mesh(
    new THREE.PlaneGeometry(8.32, 1.46),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: bannerTex,
      roughness: 0.65,
      metalness: 0.05,
    })
  );
  bannerFace.position.z = 0.045;
  bannerGroup.add(bannerFace);

  const standMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.6 });
  [-3.85, 3.85].forEach((bx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.55, 12), standMat);
    leg.position.set(bx, -1.2, 0);
    bannerGroup.add(leg);
  });
  courtGroup.add(bannerGroup);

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

function createLatheLimb(profile: [number, number][], radialSegments = 20): THREE.LatheGeometry {
  const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(pts, radialSegments);
}

function createSneakerGeometry(): THREE.ExtrudeGeometry {
  // Side-view sneaker silhouette extruded along X then centered
  const shape = new THREE.Shape();
  shape.moveTo(-0.12, 0); // toe tip (-Z after rotation)
  shape.quadraticCurveTo(-0.115, 0.032, -0.065, 0.044); // toe box curve
  shape.lineTo(-0.01, 0.072); // tongue / vamp slope
  shape.quadraticCurveTo(0.03, 0.078, 0.068, 0.072); // ankle collar opening
  shape.quadraticCurveTo(0.095, 0.048, 0.092, 0.008); // Achilles heel curve
  shape.lineTo(0.088, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.082,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 3,
  });
  geo.center();
  // Rotate so side profile aligns with Z-axis (toe toward -Z)
  geo.rotateY(-Math.PI / 2);
  return geo;
}

export function buildAthleteRig(
  maxAnisotropy: number,
  jerseyNumber = '8'
): AthleteRig {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xd99b72,
    roughness: 0.56,
    metalness: 0.02,
  });
  const jerseyMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: createJerseyNumberTexture(maxAnisotropy, jerseyNumber),
    roughness: 0.82,
    metalness: 0.03,
  });
  const jerseyTrimMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.8,
    metalness: 0.03,
  });
  const shortsMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.86,
    metalness: 0.02,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x1b1715,
    roughness: 0.42,
    metalness: 0.08,
  });
  const scleraMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.25,
    metalness: 0.02,
  });
  const irisMat = new THREE.MeshStandardMaterial({
    color: 0x1e1b18,
    roughness: 0.15,
    metalness: 0.05,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    roughness: 0.44,
    metalness: 0.08,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.36,
    metalness: 0.08,
  });
  const kneePadMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.9,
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

  const pelvisMesh = new THREE.Mesh(
    createLatheLimb(
      [
        [0.14, -0.08],
        [0.175, -0.02],
        [0.168, 0.04],
        [0.14, 0.085],
      ],
      22
    ),
    shortsMat
  );
  pelvisMesh.scale.set(1.06, 1, 0.74);
  pelvisMesh.castShadow = true;
  pelvis.add(pelvisMesh);

  // Torso Pivot
  const torso = new THREE.Group();
  torso.position.set(0, 0.07, 0);
  pelvis.add(torso);

  // Contoured anatomical athletic torso (waist -> ribcage -> shoulders)
  const chestMesh = new THREE.Mesh(
    createLatheLimb(
      [
        [0.132, 0.0],
        [0.128, 0.09],
        [0.156, 0.22],
        [0.178, 0.34],
        [0.168, 0.41],
        [0.092, 0.445],
      ],
      24
    ),
    jerseyMat
  );
  chestMesh.scale.set(1.08, 1, 0.72);
  chestMesh.castShadow = true;
  torso.add(chestMesh);

  // Sculpted trapezius / shoulder caps
  const collarbone = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.07, 0.25, 8, 14),
    jerseyTrimMat
  );
  collarbone.rotation.z = Math.PI / 2;
  collarbone.position.set(0, 0.395, 0);
  collarbone.scale.set(0.85, 1, 0.85);
  collarbone.castShadow = true;
  torso.add(collarbone);

  // Head Pivot
  const head = new THREE.Group();
  head.position.set(0, 0.48, 0);
  torso.add(head);

  const neck = new THREE.Mesh(
    createLatheLimb(
      [
        [0.062, -0.02],
        [0.052, 0.04],
        [0.054, 0.085],
      ],
      16
    ),
    skinMat
  );
  head.add(neck);

  // Oval human cranium + jawline blend
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.108, 22, 18), skinMat);
  skull.position.set(0, 0.162, 0.005);
  skull.scale.set(0.92, 1.08, 1.0);
  skull.castShadow = true;
  head.add(skull);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.082, 18, 14), skinMat);
  jaw.position.set(0, 0.118, -0.02);
  jaw.scale.set(0.84, 0.92, 0.95);
  head.add(jaw);

  // Ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), skinMat);
    ear.position.set(side * 0.098, 0.155, 0.01);
    ear.scale.set(0.45, 1.1, 0.75);
    head.add(ear);
  });

  // Subtle Nose Bridge facing -Z
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.036, 8), skinMat);
  nose.position.set(0, 0.152, -0.104);
  nose.rotation.x = -Math.PI * 0.42;
  head.add(nose);

  // Eyes & Eyebrows facing -Z
  [-1, 1].forEach((side) => {
    const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), scleraMat);
    eyeWhite.position.set(side * 0.035, 0.172, -0.093);
    eyeWhite.scale.set(1.1, 0.75, 0.55);
    head.add(eyeWhite);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 8, 8), irisMat);
    pupil.position.set(side * 0.035, 0.172, -0.099);
    head.add(pupil);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.006, 0.008), hairMat);
    brow.position.set(side * 0.035, 0.19, -0.095);
    brow.rotation.z = side * -0.08;
    head.add(brow);
  });

  // Natural Hair Cap & Athletic Headband
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.114, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.position.set(0, 0.17, 0.014);
  hairCap.scale.set(0.94, 1.05, 1.02);
  hairCap.rotation.x = -0.22;
  head.add(hairCap);

  const headband = new THREE.Mesh(new THREE.TorusGeometry(0.109, 0.013, 10, 26), accentMat);
  headband.rotation.x = Math.PI / 2 - 0.14;
  headband.position.set(0, 0.196, 0.002);
  headband.scale.set(0.94, 1.04, 1);
  head.add(headband);

  // Organic curved ponytail using CatmullRomCurve3 + TubeGeometry
  const ponytailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.18, 0.11),
    new THREE.Vector3(0, 0.15, 0.165),
    new THREE.Vector3(0, 0.08, 0.195),
    new THREE.Vector3(0, 0.0, 0.185),
  ]);
  const ponytail = new THREE.Mesh(
    new THREE.TubeGeometry(ponytailCurve, 12, 0.028, 10, false),
    hairMat
  );
  ponytail.castShadow = true;
  head.add(ponytail);

  // Build Sculpted Arm with Articulated Fingers
  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.22, 0.41, 0);
    torso.add(shoulder);

    // Deltoid muscle cap + jersey sleeve
    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), jerseyTrimMat);
    deltoid.scale.set(0.95, 1.15, 0.95);
    shoulder.add(deltoid);

    const upperArm = new THREE.Mesh(
      createLatheLimb(
        [
          [0.038, -0.26],
          [0.043, -0.18],
          [0.048, -0.09],
          [0.049, -0.02],
        ],
        16
      ),
      skinMat
    );
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.26, 0);
    shoulder.add(elbow);

    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.039, 12, 10), skinMat);
    elbow.add(elbowJoint);

    // Tapered forearm (muscular near elbow, sleek wrist)
    const forearm = new THREE.Mesh(
      createLatheLimb(
        [
          [0.028, -0.24],
          [0.031, -0.17],
          [0.042, -0.07],
          [0.039, 0.0],
        ],
        16
      ),
      skinMat
    );
    forearm.castShadow = true;
    elbow.add(forearm);

    const wristband = new THREE.Mesh(
      new THREE.CylinderGeometry(0.033, 0.032, 0.042, 14),
      accentMat
    );
    wristband.position.y = -0.215;
    elbow.add(wristband);

    // Palm
    const palm = new THREE.Mesh(
      new THREE.BoxGeometry(0.058, 0.068, 0.024),
      skinMat
    );
    palm.position.y = -0.275;
    palm.castShadow = true;
    elbow.add(palm);

    // Thumb angled naturally inward
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, 0.028, 4, 8), skinMat);
    thumb.position.set(-side * 0.032, -0.268, -0.008);
    thumb.rotation.z = side * -0.45;
    elbow.add(thumb);

    // Articulated Fingers Group pivoting from knuckles
    const fingers = new THREE.Group();
    fingers.position.set(0, -0.308, 0);
    elbow.add(fingers);

    const fingerOffsets = [-0.02, -0.007, 0.007, 0.02];
    const fingerLengths = [0.042, 0.048, 0.044, 0.036];
    fingerOffsets.forEach((fx, i) => {
      const f = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.0068, fingerLengths[i], 4, 8),
        skinMat
      );
      f.position.set(fx, -fingerLengths[i] * 0.5 - 0.006, 0);
      f.castShadow = true;
      fingers.add(f);
    });

    return { shoulder, elbow, fingers };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Build Sculpted Leg with Contoured Kneepad & Athletic Sneaker
  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.1, -0.04, 0);
    pelvis.add(hip);

    const shortsLeg = new THREE.Mesh(
      createLatheLimb(
        [
          [0.066, -0.14],
          [0.075, -0.06],
          [0.08, 0.01],
        ],
        16
      ),
      shortsMat
    );
    shortsLeg.castShadow = true;
    hip.add(shortsLeg);

    const thigh = new THREE.Mesh(
      createLatheLimb(
        [
          [0.052, -0.39],
          [0.058, -0.28],
          [0.068, -0.13],
        ],
        16
      ),
      skinMat
    );
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.4, 0);
    hip.add(knee);

    const kneePad = new THREE.Mesh(
      createLatheLimb(
        [
          [0.053, -0.055],
          [0.061, 0.0],
          [0.054, 0.055],
        ],
        16
      ),
      kneePadMat
    );
    kneePad.castShadow = true;
    knee.add(kneePad);

    const calf = new THREE.Mesh(
      createLatheLimb(
        [
          [0.034, -0.35],
          [0.042, -0.25],
          [0.055, -0.14],
          [0.048, -0.05],
        ],
        16
      ),
      skinMat
    );
    calf.castShadow = true;
    knee.add(calf);

    const sock = new THREE.Mesh(
      createLatheLimb(
        [
          [0.036, -0.42],
          [0.037, -0.32],
        ],
        14
      ),
      shoeMat
    );
    knee.add(sock);

    const sneaker = new THREE.Mesh(createSneakerGeometry(), shoeMat);
    sneaker.position.set(0, -0.425, -0.025);
    sneaker.castShadow = true;
    knee.add(sneaker);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.018, 0.22), accentMat);
    sole.position.set(0, -0.463, -0.025);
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
    leftFingers: leftArm.fingers,
    rightShoulder: rightArm.shoulder,
    rightElbow: rightArm.elbow,
    rightFingers: rightArm.fingers,
    leftHip: leftLeg.hip,
    leftKnee: leftLeg.knee,
    rightHip: rightLeg.hip,
    rightKnee: rightLeg.knee,
    contactShadow,
  };
}

function applyJointAnglesToRig(rig: AthleteRig, j: JointAngles): void {
  rig.pelvis.position.set(0, 0.9 + j.pelvisY, j.pelvisZ);
  rig.torso.rotation.set(j.torsoPitch, j.torsoYaw, 0);
  rig.head.rotation.set(j.headPitch, 0, 0);

  rig.leftShoulder.rotation.set(j.leftShoulderX, 0, j.leftShoulderZ);
  rig.leftElbow.rotation.set(j.leftElbowX, 0, 0);
  rig.leftFingers.rotation.set(j.fingerCurl * 1.15, 0, 0);

  rig.rightShoulder.rotation.set(j.rightShoulderX, 0, j.rightShoulderZ);
  rig.rightElbow.rotation.set(j.rightElbowX, 0, 0);
  rig.rightFingers.rotation.set(j.fingerCurl * 1.15, 0, 0);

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

export function applyPoseToAthlete(
  rig: AthleteRig,
  pose: AnimationFramePose,
  partnerRig?: AthleteRig
): void {
  rig.root.position.set(pose.mainX, 0, 0);
  applyJointAnglesToRig(rig, pose.joints);

  if (partnerRig) {
    partnerRig.root.visible = pose.partner.visible;
    if (pose.partner.visible) {
      partnerRig.root.position.set(pose.partner.x, 0, pose.partner.z);
      partnerRig.root.rotation.y = pose.partner.facingYaw;
      applyJointAnglesToRig(partnerRig, pose.partner.joints);
    }
  }
}
