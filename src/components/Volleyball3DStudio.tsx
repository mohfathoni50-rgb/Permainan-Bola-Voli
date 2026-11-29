import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
  Route,
} from 'lucide-react';
import { TECHNIQUES, VOICE_SCRIPTS, type TechniqueId } from '../data/volleyballData';
import {
  getAnimationPoseAtTime,
  getTrajectorySamples,
} from '../utils/volleyballLogic';
import { CokiNarratorBar } from './CokiNarratorBar';
import {
  applyPoseToAthlete,
  buildAthleteRig,
  buildCourtAndNet,
  createVolleyballTexture,
} from './volleyball3d/sceneBuilder';

type CameraPresetId = 'samping' | 'depan' | 'serong' | 'atas';

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  serong: { label: 'Serong', pos: [4.6, 2.5, 3.6], target: [0, 0.85, -0.5] },
  samping: { label: 'Samping', pos: [5.6, 1.8, -0.4], target: [0, 0.85, -0.5] },
  depan: { label: 'Depan', pos: [0.1, 2.1, 4.8], target: [0, 0.85, -0.7] },
  atas: { label: 'Atas', pos: [0.2, 6.8, 2.5], target: [0, 0.6, -1.0] },
};

const SPEED_OPTIONS = [0.25, 0.5, 1] as const;

interface Volleyball3DStudioProps {
  selectedTechnique: TechniqueId;
  onSelectTechnique: (id: TechniqueId) => void;
}

export function Volleyball3DStudio({
  selectedTechnique,
  onSelectTechnique,
}: Volleyball3DStudioProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<number>(0.5);
  const [progress, setProgress] = useState(0); // 0..1
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('serong');
  const [netCategory, setNetCategory] = useState<'putra' | 'putri'>('putra');
  const [showTrajectory, setShowTrajectory] = useState(true);
  const [hudExpanded, setHudExpanded] = useState(true);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Mutable state bridge so WebGL mounts once without teardown on UI state changes
  const stateRef = useRef({
    technique: selectedTechnique,
    isPlaying: true,
    speed: 0.5,
    progress: 0,
    netHeight: 2.43,
    showTrajectory: true,
    cameraTargetPos: new THREE.Vector3(...CAMERA_PRESETS.serong.pos),
    controlsTargetPos: new THREE.Vector3(...CAMERA_PRESETS.serong.target),
    cameraTransitioning: false,
  });

  const sceneRefs = useRef<{
    requestRender?: () => void;
    updateTrajectory?: (tech: TechniqueId) => void;
    updateCourtOffset?: (tech: TechniqueId) => void;
    updateNetHeight?: (h: number) => void;
    setTrajectoryVisible?: (v: boolean) => void;
  }>({});

  const activeTech =
    TECHNIQUES.find((t) => t.id === selectedTechnique) ?? TECHNIQUES[0];
  const currentPose = getAnimationPoseAtTime(selectedTechnique, progress);
  const currentPhase = activeTech.phases[currentPose.phaseIndex];

  // Sync React props/state into refs without recreating WebGLRenderer
  useEffect(() => {
    stateRef.current.technique = selectedTechnique;
    stateRef.current.progress = 0;
    setProgress(0);
    sceneRefs.current.updateTrajectory?.(selectedTechnique);
    sceneRefs.current.updateCourtOffset?.(selectedTechnique);
    sceneRefs.current.requestRender?.();
  }, [selectedTechnique]);

  useEffect(() => {
    stateRef.current.isPlaying = isPlaying;
    if (isPlaying) {
      sceneRefs.current.requestRender?.();
    }
  }, [isPlaying]);

  useEffect(() => {
    stateRef.current.speed = speed;
  }, [speed]);

  useEffect(() => {
    const h = netCategory === 'putra' ? 2.43 : 2.24;
    stateRef.current.netHeight = h;
    sceneRefs.current.updateNetHeight?.(h);
    sceneRefs.current.requestRender?.();
  }, [netCategory]);

  useEffect(() => {
    stateRef.current.showTrajectory = showTrajectory;
    sceneRefs.current.setTrajectoryVisible?.(showTrajectory);
    sceneRefs.current.requestRender?.();
  }, [showTrajectory]);

  const handleCameraPreset = (presetId: CameraPresetId) => {
    setCameraPreset(presetId);
    const p = CAMERA_PRESETS[presetId];
    stateRef.current.cameraTargetPos.set(...p.pos);
    stateRef.current.controlsTargetPos.set(...p.target);
    stateRef.current.cameraTransitioning = true;
    sceneRefs.current.requestRender?.();
  };

  const handleScrub = (val: number) => {
    setIsPlaying(false);
    stateRef.current.isPlaying = false;
    stateRef.current.progress = val;
    setProgress(val);
    sceneRefs.current.requestRender?.();
  };

  const handleRestart = () => {
    stateRef.current.progress = 0;
    setProgress(0);
    setIsPlaying(true);
    stateRef.current.isPlaying = true;
    sceneRefs.current.requestRender?.();
  };

  // Single WebGL Mount
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Software WebGL detection per skill specification
    const probeCanvas = document.createElement('canvas');
    const probeGl = probeCanvas.getContext('webgl2');
    if (!probeGl) {
      setWebglUnavailable(true);
      return;
    }
    const debugExt = probeGl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = String(
      probeGl.getParameter(debugExt ? debugExt.UNMASKED_RENDERER_WEBGL : probeGl.RENDERER)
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
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1e293b);
    scene.fog = new THREE.FogExp2(0x1e293b, 0.032);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS.serong.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.serong.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.0;
    controls.maxDistance = 12.0;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;

    controls.addEventListener('start', () => {
      stateRef.current.cameraTransitioning = false;
    });

    // Three-point warm/cool arena lighting
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x334155, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.55);
    keyLight.position.set(5, 9, 4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.55);
    rimLight.position.set(-5, 5, -6);
    scene.add(rimLight);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Court & Net
    const { courtGroup, netAssembly } = buildCourtAndNet(maxAnisotropy);
    scene.add(courtGroup);

    // Athlete Rigs (Pemain 1 #8 & Pemain 2 #3 SMPN 3 Balung)
    const athlete = buildAthleteRig(maxAnisotropy, '8');
    scene.add(athlete.root);

    const partnerAthlete = buildAthleteRig(maxAnisotropy, '3');
    partnerAthlete.root.visible = false;
    scene.add(partnerAthlete.root);

    // Volleyball + Ground Shadow + Contact Highlight Ring
    const ballMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: createVolleyballTexture(maxAnisotropy),
      roughness: 0.36,
      metalness: 0.04,
    });
    const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(0.105, 28, 20), ballMat);
    ballMesh.castShadow = true;
    scene.add(ballMesh);

    const ballShadowMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    const ballShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.14, 24),
      ballShadowMat
    );
    ballShadow.rotation.x = -Math.PI / 2;
    ballShadow.position.y = 0.024;
    scene.add(ballShadow);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const contactRing = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.22, 28), ringMat);
    scene.add(contactRing);

    // Ball Trajectory Arc Line
    const trajectoryCount = 32;
    const trajectoryGeo = new THREE.BufferGeometry();
    const trajectoryPositions = new Float32Array((trajectoryCount + 1) * 3);
    trajectoryGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(trajectoryPositions, 3)
    );
    const trajectoryMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
    });
    const trajectoryLine = new THREE.Line(trajectoryGeo, trajectoryMat);
    scene.add(trajectoryLine);

    const updateTrajectory = (tech: TechniqueId) => {
      const pts = getTrajectorySamples(tech, trajectoryCount);
      const attr = trajectoryGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < pts.length; i++) {
        attr.setXYZ(i, pts[i].x, pts[i].y, pts[i].z);
      }
      attr.needsUpdate = true;
      trajectoryGeo.computeBoundingSphere();
    };

    const updateCourtOffset = (tech: TechniqueId) => {
      // For serves, shift court so endline sits authentically right in front of server at z = 1.0
      courtGroup.position.z =
        tech === 'servis-bawah' || tech === 'servis-atas' ? -5.9 : 0;
    };

    sceneRefs.current.updateTrajectory = updateTrajectory;
    sceneRefs.current.updateCourtOffset = updateCourtOffset;
    sceneRefs.current.updateNetHeight = (h: number) => netAssembly.setHeight(h);
    sceneRefs.current.setTrajectoryVisible = (v: boolean) => {
      trajectoryLine.visible = v;
    };

    updateTrajectory(stateRef.current.technique);
    updateCourtOffset(stateRef.current.technique);
    netAssembly.setHeight(stateRef.current.netHeight);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Reusable scratch vectors (zero GC in loop)
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let lastHudSync = 0;
    let renderScheduled = false;

    const applyFrame = (dt: number) => {
      const st = stateRef.current;

      if (st.isPlaying) {
        const clipDuration = 2.8; // seconds per full 1x cycle
        st.progress = (st.progress + (dt * st.speed) / clipDuration) % 1;
        const now = performance.now();
        if (now - lastHudSync > 100) {
          lastHudSync = now;
          setProgress(st.progress);
        }
      }

      const pose = getAnimationPoseAtTime(st.technique, st.progress);
      applyPoseToAthlete(athlete, pose, partnerAthlete);

      ballMesh.position.set(pose.ball.x, pose.ball.y, pose.ball.z);
      ballMesh.rotation.x = pose.ball.spinX;
      ballMesh.rotation.z = pose.ball.spinX * 0.12;
      const squashAmt = pose.ball.squash * 0.16;
      ballMesh.scale.set(
        1 + squashAmt * 0.72,
        1 - squashAmt,
        1 + squashAmt * 0.72
      );

      ballShadow.position.set(pose.ball.x, 0.024, pose.ball.z);
      const bShadowScale = Math.max(0.45, 1.15 - pose.ball.y * 0.18);
      ballShadow.scale.set(bShadowScale, bShadowScale, 1);
      ballShadowMat.opacity = Math.max(0.08, 0.34 - pose.ball.y * 0.07);

      contactRing.position.copy(ballMesh.position);
      contactRing.lookAt(camera.position);
      ringMat.opacity = pose.contactIntensity * 0.85;
      const ringScale = 1 + (1 - pose.contactIntensity) * 0.45;
      contactRing.scale.set(ringScale, ringScale, 1);

      if (st.cameraTransitioning) {
        const lambda = 7;
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          st.cameraTargetPos.x,
          lambda,
          dt
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          st.cameraTargetPos.y,
          lambda,
          dt
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          st.cameraTargetPos.z,
          lambda,
          dt
        );
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          st.controlsTargetPos.x,
          lambda,
          dt
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          st.controlsTargetPos.y,
          lambda,
          dt
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          st.controlsTargetPos.z,
          lambda,
          dt
        );

        if (
          camera.position.distanceToSquared(st.cameraTargetPos) < 0.0005 &&
          controls.target.distanceToSquared(st.controlsTargetPos) < 0.0005
        ) {
          st.cameraTransitioning = false;
        }
      }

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

    const stepLoop = () => {
      if (disposed) return;
      renderScheduled = false;
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      applyFrame(dt);
      renderer.render(scene, camera);

      const keepRunning = stateRef.current.isPlaying || stateRef.current.cameraTransitioning;
      if (keepRunning) {
        if (isSoftwareGl) {
          afterDraw(stepLoop);
        } else {
          frameId = requestAnimationFrame(stepLoop);
        }
      }
    };

    const requestRender = () => {
      if (disposed || renderScheduled) return;
      renderScheduled = true;
      lastTime = performance.now();
      frameId = requestAnimationFrame(stepLoop);
    };

    sceneRefs.current.requestRender = requestRender;
    controls.addEventListener('change', () => {
      if (!stateRef.current.isPlaying && !stateRef.current.cameraTransitioning) {
        requestRender();
      }
    });

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    // WebGL context loss safety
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
  }, []);

  return (
    <section aria-labelledby="studio3d-heading" className="py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header & Technique Selector Strip */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium text-blue-700">
              Studio Animasi 3D SMPN 3 Balung · Putar 360° &amp; Gerak Lambat
            </p>
            <h2
              id="studio3d-heading"
              className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl"
            >
              Video Animasi 3D Teknik Dasar Bola Voli
            </h2>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1.5"
            role="tablist"
            aria-label="Pilih animasi teknik dasar 3D"
          >
            {TECHNIQUES.map((t) => {
              const active = t.id === selectedTechnique;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectTechnique(t.id)}
                  className={`min-h-10 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.shortTitle}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 3D Viewport Stage */}
        <div className="relative mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-sm">
          {/* Isolated WebGL Mount Container */}
          <div
            ref={mountRef}
            data-testid="volleyball-3d-canvas"
            data-technique={selectedTechnique}
            data-playing={isPlaying ? 'true' : 'false'}
            className="h-[460px] w-full sm:h-[560px] lg:h-[600px]"
          />

          {webglUnavailable && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 p-6 text-center text-white">
              <p className="font-display text-lg font-bold">
                WebGL tidak tersedia pada peramban ini
              </p>
              <p className="mt-1 text-sm text-slate-300">
                Silakan gunakan peramban modern atau lihat ilustrasi anatomi pada tab Materi.
              </p>
            </div>
          )}

          {/* Top-Left Compact Live Phase Annotation (solid rgba, no backdrop-blur over WebGL) */}
          <div className="pointer-events-none absolute top-4 left-4 max-w-sm rounded-xl border border-slate-700 bg-slate-900/92 px-4 py-3 text-white">
            <div className="flex items-center justify-between gap-3 text-xs text-orange-300 font-medium">
              <span>{activeTech.title}</span>
              <span className="font-mono tabular-nums">
                {Math.round(progress * 100)}%
              </span>
            </div>
            <p className="mt-0.5 font-display text-sm font-bold text-white">
              {currentPhase.name}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              {currentPhase.keyCue}
            </p>
          </div>

          {/* Top-Right Orbit Hint */}
          <div className="pointer-events-none hidden sm:block absolute top-4 right-4 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs text-slate-300">
            Seret untuk putar 360° · Gulir untuk zoom
          </div>

          {/* Collapsible Bottom Control Dock (no backdrop-filter over WebGL) */}
          <div className="absolute inset-x-0 bottom-3 flex flex-col items-center px-3">
            <button
              type="button"
              onClick={() => setHudExpanded((prev) => !prev)}
              aria-expanded={hudExpanded}
              className="mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-slate-700 bg-slate-900/95 px-3 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              {hudExpanded ? (
                <>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  Sembunyikan Kontrol
                </>
              ) : (
                <>
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  Tampilkan Kontrol
                </>
              )}
            </button>

            {hudExpanded && (
              <div className="w-full max-w-4xl rounded-xl border border-slate-700 bg-slate-900/95 p-3.5 text-white shadow-lg">
                {/* Row 1: Timeline Scrubber with Phase Labels */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[11px] font-medium text-slate-400">
                    <span className={currentPose.phaseIndex === 0 ? 'text-orange-300 font-semibold' : ''}>
                      1. Persiapan
                    </span>
                    <span className={currentPose.phaseIndex === 1 ? 'text-orange-300 font-semibold' : ''}>
                      2. Pelaksanaan / Perkenaan
                    </span>
                    <span className={currentPose.phaseIndex === 2 ? 'text-orange-300 font-semibold' : ''}>
                      3. Gerak Lanjutan
                    </span>
                  </div>
                  <label htmlFor="anim-scrubber" className="sr-only">
                    Garis waktu animasi teknik 3D
                  </label>
                  <input
                    id="anim-scrubber"
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={progress}
                    onChange={(e) => handleScrub(parseFloat(e.target.value))}
                    className="h-2 w-full cursor-pointer accent-orange-500"
                  />
                </div>

                {/* Row 2: Playback, Speed, Camera & Net Controls */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
                  {/* Playback & Speed */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap hover:bg-blue-700"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                          Jeda
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          Putar
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleRestart}
                      aria-label="Ulangi animasi dari awal"
                      className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 whitespace-nowrap hover:bg-slate-700"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Ulang
                    </button>

                    <div
                      className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-800 p-0.5"
                      role="group"
                      aria-label="Kecepatan putar animasi"
                    >
                      {SPEED_OPTIONS.map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => setSpeed(spd)}
                          className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                            speed === spd
                              ? 'bg-orange-600 text-white'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {spd}x
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Camera Angle Presets & Utilities */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400 mr-1">
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      Sudut:
                    </span>
                    {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((presetKey) => (
                      <button
                        key={presetKey}
                        type="button"
                        onClick={() => handleCameraPreset(presetKey)}
                        className={`min-h-8 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                          cameraPreset === presetKey
                            ? 'bg-slate-100 text-slate-900 font-semibold'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {CAMERA_PRESETS[presetKey].label}
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => setShowTrajectory((v) => !v)}
                      aria-pressed={showTrajectory}
                      className={`inline-flex min-h-8 items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                        showTrajectory
                          ? 'border-sky-500/60 bg-sky-950 text-sky-200'
                          : 'border-slate-700 bg-slate-800 text-slate-400'
                      }`}
                    >
                      <Route className="h-3.5 w-3.5" aria-hidden="true" />
                      Jejak Bola
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setNetCategory((prev) => (prev === 'putra' ? 'putri' : 'putra'))
                      }
                      className="min-h-8 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 font-mono text-xs font-medium text-slate-200 whitespace-nowrap hover:bg-slate-700"
                    >
                      Net: {netCategory === 'putra' ? '2,43m' : '2,24m'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Audio Penjelasan Gaya Presenter Coki Sitohang (di luar viewport WebGL) */}
        <div className="mt-4">
          <CokiNarratorBar
            compact
            title={`Penjelasan Audio 3D · ${activeTech.title}`}
            subtitle={
              currentPose.partner.visible
                ? 'Simulasi 2 Pemain SMPN 3 Balung (#8 & #3)'
                : 'Simulasi Servis Tunggal SMPN 3 Balung (#8)'
            }
            script={VOICE_SCRIPTS.techniques[selectedTechnique]}
            mode={`animasi3d-${selectedTechnique}`}
          />
        </div>

        {/* Synchronized Biomechanical Phase Summary Strip Under 3D Viewport */}
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {activeTech.phases.map((phase, idx) => {
            const isActivePhase = currentPose.phaseIndex === idx;
            return (
              <button
                key={phase.name}
                type="button"
                onClick={() =>
                  handleScrub((phase.timeRange[0] + phase.timeRange[1]) / 2)
                }
                className={`rounded-xl border p-4 text-left transition-colors ${
                  isActivePhase
                    ? 'border-blue-700 bg-blue-50/70'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-display text-sm font-bold ${
                      isActivePhase ? 'text-blue-800' : 'text-slate-900'
                    }`}
                  >
                    {phase.name}
                  </span>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {Math.round(phase.timeRange[0] * 100)}–{Math.round(phase.timeRange[1] * 100)}%
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {phase.summary}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
