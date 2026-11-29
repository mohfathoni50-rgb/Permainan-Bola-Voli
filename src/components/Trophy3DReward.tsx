import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Music, Pause, Play, RotateCcw, Sparkles, Trophy, VolumeX } from 'lucide-react';
import { stopChampionAnthem } from '../utils/soundEffects';

interface Trophy3DRewardProps {
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  predicate: string;
  isAnthemPlaying?: boolean;
  onToggleAnthem?: () => void;
}

type LightTheme = 'champions' | 'emas';

const _dummy = new THREE.Object3D();

function createPlaqueTexture(
  maxAnisotropy: number,
  scorePercent: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 192);
  grad.addColorStop(0, '#92400e');
  grad.addColorStop(0.5, '#facc15');
  grad.addColorStop(1, '#b45309');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.fillStyle = '#1e1b18';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('CHAMPIONS VOLILAB 8', 256, 56);

  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('SMPN 3 BALUNG', 256, 100);

  ctx.font = 'bold 26px monospace';
  ctx.fillText(`SKOR AKHIR: ${scorePercent}%`, 256, 144);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createHaloGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(128, 128, 4, 128, 128, 126);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  grad.addColorStop(0.25, 'rgba(125, 211, 252, 0.65)');
  grad.addColorStop(0.55, 'rgba(59, 130, 246, 0.22)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLightBeamTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
  grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.25)');
  grad.addColorStop(0.78, 'rgba(255, 255, 255, 0.06)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStarCrestTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 256, 256);

  // Subtle emblem ring
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 128, 108, 0, Math.PI * 2);
  ctx.stroke();

  // 8-star circle motif inspired by European championship crest
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const sx = 128 + Math.cos(angle) * 68;
    const sy = 128 + Math.sin(angle) * 68;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    for (let p = 0; p < 5; p++) {
      const a1 = (p * 2 * Math.PI) / 5 - Math.PI / 2;
      const a2 = a1 + Math.PI / 5;
      const rOut = 20;
      const rIn = 8;
      if (p === 0) ctx.moveTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
      else ctx.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
      ctx.lineTo(Math.cos(a2) * rIn, Math.sin(a2) * rIn);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function Trophy3DReward({
  scorePercent,
  correctCount,
  totalQuestions,
  predicate,
  isAnthemPlaying = false,
  onToggleAnthem,
}: Trophy3DRewardProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [isRotating, setIsRotating] = useState(true);
  const [lightTheme, setLightTheme] = useState<LightTheme>('champions');
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    return () => {
      stopChampionAnthem();
    };
  }, []);

  const stateRef = useRef({
    isRotating: true,
    lightTheme: 'champions' as LightTheme,
    resetRequested: false,
  });

  const refs = useRef<{
    requestRender?: () => void;
    applyTheme?: (theme: LightTheme) => void;
  }>({});

  useEffect(() => {
    stateRef.current.isRotating = isRotating;
    if (isRotating) {
      refs.current.requestRender?.();
    }
  }, [isRotating]);

  useEffect(() => {
    stateRef.current.lightTheme = lightTheme;
    refs.current.applyTheme?.(lightTheme);
    refs.current.requestRender?.();
  }, [lightTheme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const probeCanvas = document.createElement('canvas');
    const probeGl = probeCanvas.getContext('webgl2');
    if (!probeGl) {
      setWebglUnavailable(true);
      return;
    }
    const debugExt = probeGl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = String(
      probeGl.getParameter(
        debugExt ? debugExt.UNMASKED_RENDERER_WEBGL : probeGl.RENDERER
      )
    );
    probeGl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
      rendererStr
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 400;
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060b19);
    scene.fog = new THREE.FogExp2(0x060b19, 0.085);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 40);
    const defaultCamPos = new THREE.Vector3(0, 1.85, 4.35);
    const defaultTarget = new THREE.Vector3(0, 1.18, 0);
    camera.position.copy(defaultCamPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 2.4;
    controls.maxDistance = 6.5;
    controls.maxPolarAngle = Math.PI * 0.54;
    controls.minPolarAngle = Math.PI * 0.16;

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Lighting Rig: Warm Overhead Key + Champions Blue/Gold Rim & Ceremony Spotlights
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.9);
    scene.add(hemiLight);

    const keySpot = new THREE.SpotLight(0xfffbeb, 5.2, 16, Math.PI / 4.8, 0.65, 1.4);
    keySpot.position.set(1.8, 5.2, 3.2);
    keySpot.target.position.set(0, 1.15, 0);
    keySpot.castShadow = !isSoftwareGl;
    keySpot.shadow.mapSize.width = 1024;
    keySpot.shadow.mapSize.height = 1024;
    keySpot.shadow.bias = -0.0005;
    keySpot.shadow.normalBias = 0.02;
    scene.add(keySpot);
    scene.add(keySpot.target);

    const rimLeft = new THREE.PointLight(0x38bdf8, 6.5, 10, 1.5);
    rimLeft.position.set(-2.3, 2.2, -1.6);
    scene.add(rimLeft);

    const rimRight = new THREE.PointLight(0xfbbf24, 5.5, 10, 1.5);
    rimRight.position.set(2.3, 1.9, 1.4);
    scene.add(rimRight);

    const underGlow = new THREE.PointLight(0x60a5fa, 3.8, 6, 1.6);
    underGlow.position.set(0, 0.45, 0.9);
    scene.add(underGlow);

    // Stage Podium & Ground Contact Shadow
    const stageGroup = new THREE.Group();
    const stageMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.35,
      metalness: 0.45,
    });
    const stageMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.55, 1.78, 0.16, 48),
      stageMat
    );
    stageMesh.position.y = -0.08;
    stageMesh.receiveShadow = true;
    stageGroup.add(stageMesh);

    const stageTrimMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
    });
    const stageRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.56, 0.018, 12, 64),
      stageTrimMat
    );
    stageRim.rotation.x = Math.PI / 2;
    stageRim.position.y = 0.004;
    stageGroup.add(stageRim);

    const floorRingMat = new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const floorRing = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 1.38, 64),
      floorRingMat
    );
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = 0.015;
    stageGroup.add(floorRing);

    const contactShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.64, 32),
      new THREE.MeshBasicMaterial({
        color: 0x020617,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.012;
    stageGroup.add(contactShadow);
    scene.add(stageGroup);

    // Champions League "Big Ears" Trophy Composite Group (bottom-center grounded at y=0)
    const trophyGroup = new THREE.Group();

    // Shared PBR Materials
    const silverMat = new THREE.MeshPhysicalMaterial({
      color: 0xf1f5f9,
      metalness: 0.96,
      roughness: 0.11,
      clearcoat: 0.85,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.5,
    });
    const innerCupMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.85,
      roughness: 0.35,
    });
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbbf24,
      metalness: 0.94,
      roughness: 0.16,
      clearcoat: 0.65,
      envMapIntensity: 1.35,
    });
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x0b1120,
      roughness: 0.28,
      metalness: 0.22,
    });

    // 1. Tiered Obsidian Pedestal Base (y = 0 .. 0.36)
    const plinthProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.56, 0.0),
      new THREE.Vector2(0.56, 0.055),
      new THREE.Vector2(0.5, 0.095),
      new THREE.Vector2(0.47, 0.13),
      new THREE.Vector2(0.45, 0.3),
      new THREE.Vector2(0.48, 0.33),
      new THREE.Vector2(0.41, 0.36),
      new THREE.Vector2(0.0, 0.36),
    ];
    const plinthMesh = new THREE.Mesh(
      new THREE.LatheGeometry(plinthProfile, 48),
      plinthMat
    );
    plinthMesh.castShadow = true;
    plinthMesh.receiveShadow = true;
    trophyGroup.add(plinthMesh);

    // Golden Pedestal Accent Rings
    [0.095, 0.335].forEach((ry, idx) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(idx === 0 ? 0.505 : 0.455, 0.013, 12, 48),
        goldMat
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = ry;
      trophyGroup.add(ring);
    });

    // Curved Front Championship Plaque
    const plaqueTex = createPlaqueTexture(maxAnisotropy, scorePercent);
    const plaqueGeo = new THREE.CylinderGeometry(
      0.462,
      0.462,
      0.145,
      24,
      1,
      true,
      -Math.PI * 0.24,
      Math.PI * 0.48
    );
    const plaqueMesh = new THREE.Mesh(
      plaqueGeo,
      new THREE.MeshStandardMaterial({
        map: plaqueTex,
        metalness: 0.65,
        roughness: 0.28,
      })
    );
    plaqueMesh.position.y = 0.215;
    trophyGroup.add(plaqueMesh);

    // 2. Classic Champions League Stem + Flared Chalice Cup (y = 0.36 .. 1.96)
    const cupProfile = [
      new THREE.Vector2(0.0, 0.36),
      new THREE.Vector2(0.32, 0.36),
      new THREE.Vector2(0.28, 0.42),
      new THREE.Vector2(0.16, 0.52),
      new THREE.Vector2(0.125, 0.66),
      new THREE.Vector2(0.165, 0.74), // stem decorative knot
      new THREE.Vector2(0.125, 0.82),
      new THREE.Vector2(0.18, 0.94),
      new THREE.Vector2(0.27, 1.15),
      new THREE.Vector2(0.34, 1.42),
      new THREE.Vector2(0.39, 1.68),
      new THREE.Vector2(0.455, 1.92),
      new THREE.Vector2(0.47, 1.96),
      new THREE.Vector2(0.425, 1.96),
    ];
    const cupBody = new THREE.Mesh(
      new THREE.LatheGeometry(cupProfile, 56),
      silverMat
    );
    cupBody.castShadow = true;
    trophyGroup.add(cupBody);

    // Interior Dark Metallic Bowl Lining
    const innerCup = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.0, 1.44),
          new THREE.Vector2(0.26, 1.56),
          new THREE.Vector2(0.37, 1.76),
          new THREE.Vector2(0.425, 1.955),
        ],
        40
      ),
      innerCupMat
    );
    trophyGroup.add(innerCup);

    // Rolled Silver Upper Rim Lip & Golden Crown Ring
    const upperRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.448, 0.025, 16, 56),
      silverMat
    );
    upperRim.rotation.x = Math.PI / 2;
    upperRim.position.y = 1.955;
    trophyGroup.add(upperRim);

    const stemGoldRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.168, 0.016, 12, 36),
      goldMat
    );
    stemGoldRing.rotation.x = Math.PI / 2;
    stemGoldRing.position.y = 0.74;
    trophyGroup.add(stemGoldRing);

    // Engraved Star Crest Medallion on Front of Cup
    const crestTex = createStarCrestTexture(maxAnisotropy);
    const crestDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.175, 32),
      new THREE.MeshStandardMaterial({
        map: crestTex,
        transparent: true,
        metalness: 0.75,
        roughness: 0.2,
      })
    );
    crestDisc.position.set(0, 1.46, 0.365);
    crestDisc.rotation.x = -0.22;
    trophyGroup.add(crestDisc);

    // 3. Iconic Twin Sweeping "Big Ears" Handles (-1 & +1)
    ([-1, 1] as const).forEach((side) => {
      const handleCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.2, 0.94, 0),
        new THREE.Vector3(side * 0.48, 1.04, 0),
        new THREE.Vector3(side * 0.8, 1.4, 0),
        new THREE.Vector3(side * 0.88, 1.84, 0),
        new THREE.Vector3(side * 0.76, 2.2, 0),
        new THREE.Vector3(side * 0.56, 2.22, 0),
        new THREE.Vector3(side * 0.45, 2.0, 0),
        new THREE.Vector3(side * 0.44, 1.86, 0),
      ]);
      const handleGeo = new THREE.TubeGeometry(handleCurve, 48, 0.044, 14, false);
      const handleMesh = new THREE.Mesh(handleGeo, silverMat);
      handleMesh.castShadow = true;
      trophyGroup.add(handleMesh);

      // Decorative Ribbed Handle Sleeves / Mount Caps
      [
        [side * 0.21, 0.95],
        [side * 0.44, 1.88],
      ].forEach(([cx, cy]) => {
        const cap = new THREE.Mesh(
          new THREE.SphereGeometry(0.056, 14, 12),
          goldMat
        );
        cap.position.set(cx, cy, 0);
        trophyGroup.add(cap);
      });
    });

    trophyGroup.rotation.y = 0.18;
    scene.add(trophyGroup);

    // 4. Volumetric Light Effects: Radial Glow Halo + Overhead Soft-Fading Light Beams + Orbiting Star Sparkles
    const glowGroup = new THREE.Group();

    const haloMat = new THREE.SpriteMaterial({
      map: createHaloGlowTexture(),
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloSprite = new THREE.Sprite(haloMat);
    haloSprite.position.set(0, 1.45, -0.35);
    haloSprite.scale.set(3.4, 3.4, 1);
    glowGroup.add(haloSprite);

    const beamMat = new THREE.MeshBasicMaterial({
      map: createLightBeamTexture(),
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const beams: THREE.Mesh[] = [];
    const beamConfigs = [
      { x: 0, z: 0, rotZ: 0, rotX: 0, rBot: 1.15 },
      { x: -0.95, z: -0.25, rotZ: -0.26, rotX: 0.08, rBot: 0.85 },
      { x: 0.95, z: -0.25, rotZ: 0.26, rotX: 0.08, rBot: 0.85 },
    ];
    beamConfigs.forEach((cfg) => {
      const beam = new THREE.Mesh(
        new THREE.ConeGeometry(cfg.rBot, 4.4, 28, 1, true),
        beamMat
      );
      beam.position.set(cfg.x, 2.2, cfg.z);
      beam.rotation.z = cfg.rotZ;
      beam.rotation.x = cfg.rotX;
      glowGroup.add(beam);
      beams.push(beam);
    });
    scene.add(glowGroup);

    // Orbiting Starlight Sparkles (InstancedMesh)
    const SPARKLE_COUNT = 34;
    const sparkleGeo = new THREE.OctahedronGeometry(0.032, 0);
    const sparkleMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sparkles = new THREE.InstancedMesh(
      sparkleGeo,
      sparkleMat,
      SPARKLE_COUNT
    );
    sparkles.frustumCulled = false;

    const sparkleSeeds = Array.from({ length: SPARKLE_COUNT }, (_, i) => ({
      angle: (i / SPARKLE_COUNT) * Math.PI * 2,
      radius: 0.72 + ((i * 37) % 10) * 0.08,
      speed: 0.38 + ((i * 19) % 7) * 0.09,
      yOffset: ((i * 53) % 100) / 100,
      scale: 0.55 + ((i * 23) % 8) * 0.11,
    }));
    scene.add(sparkles);

    const applyTheme = (theme: LightTheme) => {
      if (theme === 'champions') {
        rimLeft.color.setHex(0x38bdf8);
        rimRight.color.setHex(0xfbbf24);
        underGlow.color.setHex(0x60a5fa);
        haloMat.color.setHex(0x60a5fa);
        beamMat.color.setHex(0x7dd3fc);
        stageTrimMat.color.setHex(0x38bdf8);
        floorRingMat.color.setHex(0x60a5fa);
        sparkleMat.color.setHex(0xe0f2fe);
      } else {
        rimLeft.color.setHex(0xfbbf24);
        rimRight.color.setHex(0xf97316);
        underGlow.color.setHex(0xfacc15);
        haloMat.color.setHex(0xfbbf24);
        beamMat.color.setHex(0xfde047);
        stageTrimMat.color.setHex(0xfbbf24);
        floorRingMat.color.setHex(0xfacc15);
        sparkleMat.color.setHex(0xfef08a);
      }
    };
    refs.current.applyTheme = applyTheme;
    applyTheme(stateRef.current.lightTheme);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let elapsed = 0;
    let lastTime = performance.now();
    let renderScheduled = false;

    const updateAnimation = (dt: number) => {
      elapsed += dt;

      if (stateRef.current.isRotating) {
        trophyGroup.rotation.y += dt * 0.42;
      }

      if (stateRef.current.resetRequested) {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          defaultCamPos.x,
          7,
          dt
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          defaultCamPos.y,
          7,
          dt
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          defaultCamPos.z,
          7,
          dt
        );
        controls.target.copy(defaultTarget);
        if (camera.position.distanceToSquared(defaultCamPos) < 0.001) {
          camera.position.copy(defaultCamPos);
          stateRef.current.resetRequested = false;
        }
      }

      // Dynamic light shimmer & halo pulse
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.2);
      haloMat.opacity = 0.6 + pulse * 0.24;
      const haloScale = 3.25 + pulse * 0.35;
      haloSprite.scale.set(haloScale, haloScale, 1);
      beamMat.opacity = 0.4 + pulse * 0.14;
      rimLeft.intensity = 6.0 + Math.sin(elapsed * 1.9) * 1.1;
      rimRight.intensity = 5.2 + Math.cos(elapsed * 2.1) * 1.0;

      // Update orbiting golden/starlight sparkles
      for (let i = 0; i < SPARKLE_COUNT; i++) {
        const s = sparkleSeeds[i];
        const a = s.angle + elapsed * s.speed;
        const yLoop = ((s.yOffset + elapsed * 0.14) % 1) * 2.45 + 0.15;
        const rPulse = s.radius + Math.sin(elapsed * 1.6 + i) * 0.06;
        _dummy.position.set(
          Math.cos(a) * rPulse,
          yLoop,
          Math.sin(a) * rPulse
        );
        _dummy.rotation.set(elapsed * 1.5 + i, elapsed * 1.2, 0);
        const tw = s.scale * (0.65 + 0.35 * Math.sin(elapsed * 3.5 + i * 1.7));
        _dummy.scale.setScalar(tw);
        _dummy.updateMatrix();
        sparkles.setMatrixAt(i, _dummy.matrix);
      }
      sparkles.instanceMatrix.needsUpdate = true;
      controls.update();
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      renderScheduled = false;
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      updateAnimation(dt);
      renderer.render(scene, camera);

      const keepLooping =
        stateRef.current.isRotating || stateRef.current.resetRequested;
      if (keepLooping) {
        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      }
    };

    const requestRender = () => {
      if (disposed || renderScheduled) return;
      renderScheduled = true;
      lastTime = performance.now();
      frameId = requestAnimationFrame(tick);
    };
    refs.current.requestRender = requestRender;

    controls.addEventListener('start', () => {
      stateRef.current.resetRequested = false;
    });
    controls.addEventListener('change', () => {
      if (!stateRef.current.isRotating && !stateRef.current.resetRequested) {
        requestRender();
      }
    });

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    requestRender();

    return () => {
      disposed = true;
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.dispose();
      renderer.dispose();
    };
  }, [scorePercent]);

  return (
    <div
      data-testid="trophy-3d-reward"
      className="mt-6 overflow-hidden rounded-2xl border border-blue-900/40 bg-slate-950 text-white shadow-lg"
    >
      {/* Reward Banner Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/90 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400 border border-amber-400/30">
            <Trophy className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-sky-300">
              Reward Penghargaan Juara · SMPN 3 Balung
            </p>
            <h4 className="font-display text-base font-bold text-white sm:text-lg">
              Piala 3D Champions VoliLab 8 ({predicate})
            </h4>
          </div>
        </div>
        <div className="rounded-lg border border-amber-400/30 bg-amber-500/15 px-3 py-1.5 font-mono text-xs font-bold text-amber-300 tabular-nums">
          {correctCount}/{totalQuestions} Benar · {scorePercent}%
        </div>
      </div>

      {/* 3D Canvas Stage */}
      <div className="relative">
        <div
          ref={mountRef}
          data-testid="trophy-3d-canvas"
          className="h-[340px] w-full sm:h-[400px]"
        />

        {webglUnavailable && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950 p-6 text-center">
            <Trophy className="h-12 w-12 text-amber-400" aria-hidden="true" />
            <p className="mt-2 font-display text-lg font-bold text-white">
              Selamat! Piala Juara Champions VoliLab 8 ({scorePercent}%)
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Peramban Anda belum mendukung tampilan 3D WebGL.
            </p>
          </div>
        )}

        {/* Top-Right Drag Hint (solid bg, no backdrop-blur) */}
        <div className="pointer-events-none absolute top-3 right-3 rounded-lg border border-slate-700 bg-slate-900/90 px-2.5 py-1 text-[11px] text-slate-300">
          Seret piala untuk putar 360° · Gulir untuk zoom
        </div>

        {/* Bottom Dock Controls (solid bg, no backdrop-blur over WebGL) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-900/95 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsRotating((v) => !v)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {isRotating ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  Jeda Putaran
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  Putar Piala
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                stateRef.current.resetRequested = true;
                refs.current.requestRender?.();
              }}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Sudut
            </button>

            {onToggleAnthem && (
              <button
                type="button"
                onClick={onToggleAnthem}
                data-testid="toggle-anthem-btn"
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isAnthemPlaying
                    ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                    : 'border border-amber-400/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                }`}
              >
                {isAnthemPlaying ? (
                  <>
                    <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                    Hentikan Lagu Juara
                  </>
                ) : (
                  <>
                    <Music className="h-3.5 w-3.5" aria-hidden="true" />
                    Putar Lagu Juara
                  </>
                )}
              </button>
            )}
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Pilih tema efek cahaya piala"
          >
            <span className="inline-flex items-center gap-1 text-xs text-slate-400 mr-1">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Efek Cahaya:
            </span>
            <button
              type="button"
              onClick={() => setLightTheme('champions')}
              className={`min-h-8 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                lightTheme === 'champions'
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Biru Liga
            </button>
            <button
              type="button"
              onClick={() => setLightTheme('emas')}
              className={`min-h-8 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                lightTheme === 'emas'
                  ? 'bg-amber-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Emas Juara
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
