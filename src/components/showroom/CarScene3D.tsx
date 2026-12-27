import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import type { BodyType, PaintFinish, ShowroomEnv } from '../../types';

export interface CarScene3DProps {
  bodyType?: BodyType;
  modelUrl?: string | null;
  paintColor: string;
  paintFinish: PaintFinish;
  wheelType: string;
  caliperColor: string;
  seatColor: string;
  lightsOn: boolean;
  doorsOpen: boolean;
  interiorView: boolean;
  environment: ShowroomEnv;
  autoRotate: boolean;
  fallbackImageUrl?: string;
  className?: string;
}

function getFinishParams(finish: PaintFinish) {
  switch (finish) {
    case 'matte':
      return { roughness: 0.46, metalness: 0.42, clearcoat: 0.16, clearcoatRoughness: 0.52, envMapIntensity: 1.25 };
    case 'satin':
      return { roughness: 0.28, metalness: 0.72, clearcoat: 0.62, clearcoatRoughness: 0.22, envMapIntensity: 1.5 };
    case 'gloss':
      return { roughness: 0.1, metalness: 0.38, clearcoat: 1.0, clearcoatRoughness: 0.03, envMapIntensity: 1.8 };
    case 'metallic':
    default:
      return { roughness: 0.18, metalness: 0.9, clearcoat: 1.0, clearcoatRoughness: 0.035, envMapIntensity: 1.9 };
  }
}

function getWheelFinish(wheelType: string) {
  switch (wheelType) {
    case 'blade-22':
      return {
        primary: { color: 0x151922, metalness: 0.75, roughness: 0.32, clearcoat: 0.5 },
        secondary: { color: 0x38bdf8, metalness: 0.9, roughness: 0.18, clearcoat: 0.85 },
      };
    case 'spoke-21':
      return {
        primary: { color: 0xc4bdb2, metalness: 0.95, roughness: 0.18, clearcoat: 0.75 },
        secondary: { color: 0x262c36, metalness: 0.85, roughness: 0.28, clearcoat: 0.5 },
      };
    case 'disc-22':
      return {
        primary: { color: 0x0d1118, metalness: 0.88, roughness: 0.14, clearcoat: 1.0 },
        secondary: { color: 0xdbe4f0, metalness: 0.98, roughness: 0.1, clearcoat: 1.0 },
      };
    case 'turbine-21':
    default:
      return {
        primary: { color: 0xe2e8f0, metalness: 0.97, roughness: 0.12, clearcoat: 0.92 },
        secondary: { color: 0x1b2029, metalness: 0.85, roughness: 0.26, clearcoat: 0.6 },
      };
  }
}

function getEnvironmentPalette(env: ShowroomEnv) {
  switch (env) {
    case 'city':
      return {
        bg: 0x050914,
        fog: 0x050914,
        floor: 0x0a101d,
        topStrip: new THREE.Color(5.0, 6.8, 9.5),
        sideStripA: new THREE.Color(1.8, 5.2, 9.0),
        sideStripB: new THREE.Color(3.5, 3.2, 7.6),
        key: 0xbae6fd,
        rim: 0x38bdf8,
        ambient: 0.5,
      };
    case 'desert':
      return {
        bg: 0x16110e,
        fog: 0x1c1510,
        floor: 0x231a14,
        topStrip: new THREE.Color(8.0, 6.2, 4.5),
        sideStripA: new THREE.Color(6.8, 4.2, 2.2),
        sideStripB: new THREE.Color(2.6, 3.8, 5.0),
        key: 0xffd7ad,
        rim: 0xf59e0b,
        ambient: 0.58,
      };
    case 'track':
      return {
        bg: 0x06080d,
        fog: 0x080b12,
        floor: 0x12151c,
        topStrip: new THREE.Color(7.8, 8.2, 8.8),
        sideStripA: new THREE.Color(6.2, 1.5, 2.4),
        sideStripB: new THREE.Color(2.0, 5.2, 8.0),
        key: 0xffffff,
        rim: 0x38bdf8,
        ambient: 0.52,
      };
    case 'studio':
    default:
      return {
        bg: 0x050609,
        fog: 0x050609,
        floor: 0x0b0e15,
        topStrip: new THREE.Color(8.2, 8.6, 9.4),
        sideStripA: new THREE.Color(2.4, 5.2, 8.2),
        sideStripB: new THREE.Color(5.0, 5.5, 6.4),
        key: 0xf0f7ff,
        rim: 0x38bdf8,
        ambient: 0.48,
      };
  }
}

function buildStudioEnvironmentTexture(renderer: THREE.WebGLRenderer, env: ShowroomEnv): THREE.Texture {
  const palette = getEnvironmentPalette(env);
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(palette.bg);

  // Longitudinal overhead softbox light strips for realistic automotive clearcoat reflections
  const stripMatTop = new THREE.MeshBasicMaterial({ color: palette.topStrip });
  [-3.2, 0, 3.2].forEach((x) => {
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 16), stripMatTop);
    bar.position.set(x, 7.2, 0);
    bar.rotation.x = Math.PI / 2;
    envScene.add(bar);
  });

  // Left & right studio rim bounce panels
  const sideMatA = new THREE.MeshBasicMaterial({ color: palette.sideStripA });
  const sidePanelL = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.6), sideMatA);
  sidePanelL.position.set(9.2, 2.5, 0);
  sidePanelL.rotation.y = -Math.PI / 2;
  envScene.add(sidePanelL);

  const sideMatB = new THREE.MeshBasicMaterial({ color: palette.sideStripB });
  const sidePanelR = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.6), sideMatB);
  sidePanelR.position.set(-9.2, 2.5, 0);
  sidePanelR.rotation.y = Math.PI / 2;
  envScene.add(sidePanelR);

  // Front & rear horizon fill cards
  const fillMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 3.2, 3.9) });
  const frontCard = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.4), fillMat);
  frontCard.position.set(0, 2.3, 10.5);
  frontCard.rotation.y = Math.PI;
  envScene.add(frontCard);

  const rearCard = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.4), fillMat);
  rearCard.position.set(0, 2.4, -10.5);
  envScene.add(rearCard);

  const target = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return target.texture;
}

function createSoftShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 512);
  const grad = ctx.createRadialGradient(128, 256, 18, 128, 256, 124);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.95)');
  grad.addColorStop(0.6, 'rgba(0, 0, 0, 0.65)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.save();
  ctx.translate(128, 256);
  ctx.scale(1, 1.95);
  ctx.translate(-128, -256);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);
  ctx.restore();
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function resolveDefaultModelUrl(bodyType?: BodyType, modelUrl?: string | null): string {
  if (modelUrl && modelUrl.trim().length > 0) return modelUrl;
  if (bodyType === 'hypercar' || bodyType === 'roadster') {
    return '/models/hypercar-v12.glb';
  }
  return '/models/concept-gt.glb';
}

/**
 * Computes exact trigonometric framing distance so the full 4.55m vehicle (including open doors)
 * fits comfortably inside narrow mobile portrait screens AND wide 16:9 Windows monitors at every 360° angle.
 */
function computeExteriorCameraPos(aspect: number): THREE.Vector3 {
  const vFovRad = THREE.MathUtils.degToRad(38);
  const tanHalfV = Math.tan(vFovRad / 2);
  const tanHalfH = tanHalfV * Math.max(0.45, aspect);
  const minTan = Math.min(tanHalfV, tanHalfH);
  // Bounding radius 2.55m covers half-car length (2.28m) + studio margin at any rotation yaw
  const radius = aspect < 1 ? 2.72 : 2.22;
  const dist = radius / minTan;
  const dir = new THREE.Vector3(0.63, 0.24, 0.74).normalize();
  return dir.multiplyScalar(dist);
}

export function CarScene3D({
  bodyType = 'hypercar',
  modelUrl,
  paintColor,
  paintFinish,
  wheelType,
  caliperColor,
  seatColor,
  lightsOn,
  doorsOpen,
  interiorView,
  environment,
  autoRotate,
  fallbackImageUrl,
  className = '',
}: CarScene3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState<number | null>(0);

  const effectiveModelUrl = resolveDefaultModelUrl(bodyType, modelUrl);

  const refs = useRef<{
    renderer?: THREE.WebGLRenderer;
    scene?: THREE.Scene;
    camera?: THREE.PerspectiveCamera;
    controls?: OrbitControls;
    envTex?: THREE.Texture;
    bodyMats: THREE.MeshPhysicalMaterial[];
    rimPrimaryMats: THREE.MeshPhysicalMaterial[];
    rimSecondaryMats: THREE.MeshPhysicalMaterial[];
    caliperMats: THREE.MeshPhysicalMaterial[];
    seatMats: THREE.MeshPhysicalMaterial[];
    glassMats: THREE.MeshPhysicalMaterial[];
    headlightMats: THREE.MeshStandardMaterial[];
    taillightMats: THREE.MeshStandardMaterial[];
    headSpots: THREE.SpotLight[];
    doorLeft?: THREE.Object3D;
    doorRight?: THREE.Object3D;
    hasArticulatedDoors: boolean;
    steeringTarget?: THREE.Vector3;
    envGroup?: THREE.Group;
    floorMat?: THREE.MeshStandardMaterial;
    keyLight?: THREE.DirectionalLight;
    rimLight?: THREE.PointLight;
    ambientLight?: THREE.AmbientLight;
    targetCamPos?: THREE.Vector3;
    targetLookAt?: THREE.Vector3;
    aspect: number;
    doorsOpen: boolean;
    interiorView: boolean;
    autoRotate: boolean;
    paintColor: string;
    paintFinish: PaintFinish;
    wheelType: string;
    caliperColor: string;
    seatColor: string;
    lightsOn: boolean;
  }>({
    bodyMats: [],
    rimPrimaryMats: [],
    rimSecondaryMats: [],
    caliperMats: [],
    seatMats: [],
    glassMats: [],
    headlightMats: [],
    taillightMats: [],
    headSpots: [],
    hasArticulatedDoors: false,
    aspect: 1.5,
    doorsOpen,
    interiorView,
    autoRotate,
    paintColor,
    paintFinish,
    wheelType,
    caliperColor,
    seatColor,
    lightsOn,
  });

  refs.current.doorsOpen = doorsOpen;
  refs.current.interiorView = interiorView;
  refs.current.autoRotate = autoRotate;
  refs.current.paintColor = paintColor;
  refs.current.paintFinish = paintFinish;
  refs.current.wheelType = wheelType;
  refs.current.caliperColor = caliperColor;
  refs.current.seatColor = seatColor;
  refs.current.lightsOn = lightsOn;

  const syncMaterials = () => {
    const r = refs.current;
    const fp = getFinishParams(r.paintFinish);
    r.bodyMats.forEach((mat) => {
      mat.color.set(r.paintColor);
      mat.roughness = fp.roughness;
      mat.metalness = fp.metalness;
      mat.clearcoat = fp.clearcoat;
      mat.clearcoatRoughness = fp.clearcoatRoughness;
      mat.envMapIntensity = fp.envMapIntensity;
      mat.needsUpdate = true;
    });

    const wf = getWheelFinish(r.wheelType);
    r.rimPrimaryMats.forEach((mat) => {
      mat.color.setHex(wf.primary.color);
      mat.metalness = wf.primary.metalness;
      mat.roughness = wf.primary.roughness;
      mat.clearcoat = wf.primary.clearcoat;
      mat.needsUpdate = true;
    });
    r.rimSecondaryMats.forEach((mat) => {
      mat.color.setHex(wf.secondary.color);
      mat.metalness = wf.secondary.metalness;
      mat.roughness = wf.secondary.roughness;
      mat.clearcoat = wf.secondary.clearcoat;
      mat.needsUpdate = true;
    });

    r.caliperMats.forEach((mat) => {
      mat.color.set(r.caliperColor);
    });

    r.seatMats.forEach((mat) => {
      mat.color.set(r.seatColor);
    });

    r.headlightMats.forEach((mat) => {
      mat.emissive.setHex(0xbae6fd);
      mat.emissiveIntensity = r.lightsOn ? 5.2 : 0.06;
    });
    r.taillightMats.forEach((mat) => {
      mat.emissive.setHex(0xff1744);
      mat.emissiveIntensity = r.lightsOn ? 3.8 : 0.14;
    });
    r.headSpots.forEach((s) => {
      s.intensity = r.lightsOn ? 22 : 0;
    });

    const clearCabinGlass = r.interiorView || (r.doorsOpen && !r.hasArticulatedDoors);
    r.glassMats.forEach((mat) => {
      mat.opacity = clearCabinGlass ? 0.28 : 0.72;
    });
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;
    const aspect = width / height;
    refs.current.aspect = aspect;

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const palette = getEnvironmentPalette(environment);
    scene.background = new THREE.Color(palette.bg);
    scene.fog = new THREE.Fog(palette.fog, 12, 30);

    const envTex = buildStudioEnvironmentTexture(renderer, environment);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(38, aspect, 0.08, 100);
    camera.position.copy(computeExteriorCameraPos(aspect));

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.minDistance = 0.25;
    controls.maxDistance = 16;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.target.set(0, 0.52, 0);
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 0.7;

    controls.addEventListener('start', () => {
      refs.current.targetCamPos = undefined;
      refs.current.targetLookAt = undefined;
    });

    // Studio Direct + Rim Lighting
    const ambientLight = new THREE.AmbientLight(0xdbeafe, palette.ambient);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(palette.key, 1.75);
    keyLight.position.set(5, 8.5, 5.5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(palette.rim, 12, 16);
    rimLight.position.set(-4.2, 2.2, -3.5);
    scene.add(rimLight);

    // Satin Obsidian Studio Podium Floor
    const floorMat = new THREE.MeshStandardMaterial({
      color: palette.floor,
      roughness: 0.24,
      metalness: 0.78,
      envMapIntensity: 0.85,
    });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(28, 72), floorMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Precision Studio Turntable Rings
    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(2.72, 2.748, 96),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
    );
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = 0.006;
    scene.add(innerRing);

    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(3.15, 3.165, 96),
      new THREE.MeshBasicMaterial({ color: 0x94a3b8, side: THREE.DoubleSide, transparent: true, opacity: 0.26 })
    );
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.005;
    scene.add(outerRing);

    // Forward Headlight Floor Projection Spotlights
    const headSpots: THREE.SpotLight[] = [];
    [-0.68, 0.68].forEach((x) => {
      const spot = new THREE.SpotLight(0xdbeafe, lightsOn ? 22 : 0, 14, Math.PI / 5.2, 0.65, 1.3);
      spot.position.set(x, 0.62, 2.05);
      spot.target.position.set(x * 1.15, 0.0, 8.2);
      scene.add(spot, spot.target);
      headSpots.push(spot);
    });

    const envGroup = new THREE.Group();
    scene.add(envGroup);

    const carRoot = new THREE.Group();
    scene.add(carRoot);

    // Soft Ground Contact AO Shadow Plane (fast 60 FPS single-pass grounding)
    const softShadowTex = createSoftShadowTexture();
    const shadowMat = new THREE.MeshBasicMaterial({
      map: softShadowTex,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 5.15), shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.012;
    carRoot.add(shadowPlane);

    refs.current = {
      ...refs.current,
      renderer,
      scene,
      camera,
      controls,
      envTex,
      bodyMats: [],
      rimPrimaryMats: [],
      rimSecondaryMats: [],
      caliperMats: [],
      seatMats: [],
      glassMats: [],
      headlightMats: [],
      taillightMats: [],
      headSpots,
      doorLeft: undefined,
      doorRight: undefined,
      hasArticulatedDoors: false,
      steeringTarget: undefined,
      envGroup,
      floorMat,
      keyLight,
      rimLight,
      ambientLight,
    };

    setLoadingProgress(8);
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');
    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);

    let disposed = false;

    loader.load(
      effectiveModelUrl,
      (gltf) => {
        if (disposed) return;
        const rawModel = gltf.scene;

        const isHyperV12 = effectiveModelUrl.includes('hypercar-v12');
        if (isHyperV12) {
          rawModel.rotation.y = Math.PI;
        }

        rawModel.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(rawModel);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxHorizontal = Math.max(size.x, size.z) || 4.5;
        const normScale = 4.55 / maxHorizontal;

        rawModel.scale.setScalar(normScale);
        rawModel.position.set(
          -center.x * normScale,
          -box.min.y * normScale,
          -center.z * normScale
        );
        rawModel.updateMatrixWorld(true);

        shadowPlane.scale.set((size.x * normScale) / 2.2, (size.z * normScale) / 4.55, 1);
        if (isHyperV12) {
          new THREE.TextureLoader().load('/models/car_ao.png', (aoTex) => {
            if (disposed) return;
            shadowMat.map = aoTex;
            shadowMat.blending = THREE.MultiplyBlending;
            shadowMat.premultipliedAlpha = true;
            shadowMat.toneMapped = false;
            shadowMat.opacity = 1;
            shadowMat.needsUpdate = true;
            shadowPlane.rotation.z = Math.PI;
          });
        }

        const bodyMats: THREE.MeshPhysicalMaterial[] = [];
        const rimPrimaryMats: THREE.MeshPhysicalMaterial[] = [];
        const rimSecondaryMats: THREE.MeshPhysicalMaterial[] = [];
        const caliperMats: THREE.MeshPhysicalMaterial[] = [];
        const seatMats: THREE.MeshPhysicalMaterial[] = [];
        const glassMats: THREE.MeshPhysicalMaterial[] = [];
        const headlightMats: THREE.MeshStandardMaterial[] = [];
        const taillightMats: THREE.MeshStandardMaterial[] = [];

        const sharedCaliperMat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(refs.current.caliperColor),
          metalness: 0.75,
          roughness: 0.22,
          clearcoat: 0.9,
        });
        caliperMats.push(sharedCaliperMat);

        const sharedRimPrimary = new THREE.MeshPhysicalMaterial({
          color: 0xe2e8f0,
          metalness: 0.97,
          roughness: 0.12,
          clearcoat: 0.92,
        });
        const sharedRimSecondary = new THREE.MeshPhysicalMaterial({
          color: 0x1b2029,
          metalness: 0.85,
          roughness: 0.26,
          clearcoat: 0.6,
        });
        rimPrimaryMats.push(sharedRimPrimary);
        rimSecondaryMats.push(sharedRimSecondary);

        const sharedSeatMat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(refs.current.seatColor),
          roughness: 0.62,
          metalness: 0.08,
          sheen: 0.65,
          sheenRoughness: 0.45,
          sheenColor: new THREE.Color(0x94a3b8),
        });
        seatMats.push(sharedSeatMat);

        // Single-pass high-reflection smoked automotive glass (60 FPS on mobile without transmission double-pass)
        const sharedGlassMat = new THREE.MeshPhysicalMaterial({
          color: 0x0b1320,
          metalness: 0.22,
          roughness: 0.025,
          transparent: true,
          opacity: 0.72,
          clearcoat: 1.0,
          clearcoatRoughness: 0.02,
          envMapIntensity: 2.15,
        });
        glassMats.push(sharedGlassMat);

        const carbonRoofMat = new THREE.MeshPhysicalMaterial({
          color: 0x0c0f15,
          metalness: 0.7,
          roughness: 0.25,
          clearcoat: 0.9,
          clearcoatRoughness: 0.07,
          envMapIntensity: 1.45,
        });

        const emblemMat = new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          metalness: 0.9,
          roughness: 0.2,
          emissive: new THREE.Color(0x38bdf8),
          emissiveIntensity: 0.25,
        });

        const seenBodySourceMats = new Map<THREE.Material, THREE.MeshPhysicalMaterial>();

        const primaryBodyNodes = new Set([
          'body',
          'BodyHood',
          'BodyPillars',
          'BodyRearPanelsColor1',
          'BodyDoorLColor1',
          'BodyDoorRColor1',
          'BodyDoorLMirrorColor1',
          'BodyDoorRMirrorColor1',
        ]);

        const secondaryCarbonNodes = new Set([
          'BodyRoofPanel',
          'BodyPanelsColor2',
          'BodyHoodTopgrill',
          'BodyDoorLColor2',
          'BodyDoorRColor2',
          'BodyDoorLHandle02',
          'BodyDoorRHandle02',
          'BodyDoorLMirrorColor2',
          'BodyDoorRMirrorColor2',
        ]);

        rawModel.traverse((child) => {
          if (child.name === 'License Plate') {
            child.visible = false;
            return;
          }

          if (!(child instanceof THREE.Mesh)) return;

          const nodeName = child.name;
          const nodeLower = nodeName.toLowerCase();

          const mapSingleMaterial = (mat: THREE.Material): THREE.Material => {
            const matName = mat.name || '';
            const matLower = matName.toLowerCase();

            if (nodeName === 'InteriorSteeringEmblem' || matName === 'Ferrari_Yellow' || nodeName === 'yellow_trim') {
              return emblemMat;
            }

            if (
              matName.startsWith('Paint 1') ||
              matName === 'Body_Color' ||
              primaryBodyNodes.has(nodeName)
            ) {
              const cached = seenBodySourceMats.get(mat);
              if (cached) return cached;
              const std = mat as THREE.MeshStandardMaterial;
              const phys = new THREE.MeshPhysicalMaterial({
                color: new THREE.Color(refs.current.paintColor),
                normalMap: std.normalMap || null,
                normalScale: std.normalScale ? std.normalScale.clone() : new THREE.Vector2(0.35, 0.35),
                aoMap: std.aoMap || null,
                aoMapIntensity: std.aoMapIntensity ?? 1,
                side: std.side,
              });
              seenBodySourceMats.set(mat, phys);
              bodyMats.push(phys);
              return phys;
            }

            if (matName.startsWith('Paint 2') || secondaryCarbonNodes.has(nodeName)) {
              return carbonRoofMat;
            }

            if (
              (matLower.includes('glass') && !matLower.includes('taillight') && !matLower.includes('projector')) ||
              nodeName === 'BodyWindshield' ||
              nodeName === 'BodyRearwindow' ||
              nodeName === 'BodyWindowsRearSides' ||
              nodeName === 'BodyDoorLWindow' ||
              nodeName === 'BodyDoorRWindow' ||
              nodeName === 'glass'
            ) {
              return sharedGlassMat;
            }

            if (matName === 'Rim1' || nodeLower.startsWith('rim_')) {
              return sharedRimPrimary;
            }
            if (matName === 'Rim2' || nodeName === 'centre') {
              return sharedRimSecondary;
            }

            if (matName === 'Brake' || nodeName === 'brakes' || nodeName.endsWith('BrakePad')) {
              return sharedCaliperMat;
            }

            if (
              matName.startsWith('Interior 3') ||
              nodeName === 'InteriorSeatsColor1' ||
              nodeName === 'InteriorDashSides' ||
              nodeName === 'leather' ||
              nodeName === 'trim' ||
              nodeName === 'steering_trim'
            ) {
              return sharedSeatMat;
            }

            if (matName === 'Headlight' || nodeName === 'BodyHeadlights' || nodeName === 'lights' || nodeName === 'leds') {
              const hl = new THREE.MeshStandardMaterial({
                color: 0xf0f9ff,
                emissive: new THREE.Color(0xbae6fd),
                emissiveIntensity: refs.current.lightsOn ? 5.2 : 0.06,
                roughness: 0.08,
                metalness: 0.2,
              });
              headlightMats.push(hl);
              return hl;
            }

            if (
              matName === 'Brakelight' ||
              matName === 'Signallight' ||
              nodeName === 'BodyTaillights' ||
              nodeName === 'BodyTurnsignalsRear' ||
              nodeName === 'lights_red'
            ) {
              const tl = new THREE.MeshStandardMaterial({
                color: 0xff1744,
                emissive: new THREE.Color(0xff1744),
                emissiveIntensity: refs.current.lightsOn ? 3.8 : 0.14,
                roughness: 0.12,
                metalness: 0.2,
              });
              taillightMats.push(tl);
              return tl;
            }

            return mat;
          };

          if (Array.isArray(child.material)) {
            child.material = child.material.map(mapSingleMaterial);
          } else if (child.material) {
            child.material = mapSingleMaterial(child.material);
          }
        });

        const doorL = rawModel.getObjectByName('BodyDoorLColor1');
        const doorR = rawModel.getObjectByName('BodyDoorRColor1');

        const steerObj =
          rawModel.getObjectByName('InteriorSteeringCylinder') ||
          rawModel.getObjectByName('InteriorSteeringDash') ||
          rawModel.getObjectByName('steering_wheel');
        let steeringPos: THREE.Vector3 | undefined;
        if (steerObj) {
          steeringPos = new THREE.Vector3();
          steerObj.getWorldPosition(steeringPos);
        }

        carRoot.add(rawModel);

        refs.current.bodyMats = bodyMats;
        refs.current.rimPrimaryMats = rimPrimaryMats;
        refs.current.rimSecondaryMats = rimSecondaryMats;
        refs.current.caliperMats = caliperMats;
        refs.current.seatMats = seatMats;
        refs.current.glassMats = glassMats;
        refs.current.headlightMats = headlightMats;
        refs.current.taillightMats = taillightMats;
        refs.current.doorLeft = doorL;
        refs.current.doorRight = doorR;
        refs.current.hasArticulatedDoors = Boolean(doorL && doorR);
        refs.current.steeringTarget = steeringPos;

        syncMaterials();
        setLoadingProgress(null);
      },
      (evt) => {
        if (disposed) return;
        if (evt.total > 0) {
          setLoadingProgress(Math.min(96, Math.round((evt.loaded / evt.total) * 100)));
        }
      },
      () => {
        if (!disposed) {
          setLoadingProgress(null);
          setWebglError(true);
        }
      }
    );

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (refs.current.rimLight) {
        refs.current.rimLight.position.x = Math.sin(t * 0.4) * 4.6;
        refs.current.rimLight.position.z = Math.cos(t * 0.4) * 4.6;
      }

      if (refs.current.doorLeft && refs.current.doorRight) {
        const open = refs.current.doorsOpen;
        const targetZ = open ? 0.86 : 0;
        const targetY = open ? 0.2 : 0;
        refs.current.doorLeft.rotation.z = THREE.MathUtils.lerp(refs.current.doorLeft.rotation.z, -targetZ, 0.085);
        refs.current.doorLeft.rotation.y = THREE.MathUtils.lerp(refs.current.doorLeft.rotation.y, -targetY, 0.085);
        refs.current.doorRight.rotation.z = THREE.MathUtils.lerp(refs.current.doorRight.rotation.z, targetZ, 0.085);
        refs.current.doorRight.rotation.y = THREE.MathUtils.lerp(refs.current.doorRight.rotation.y, targetY, 0.085);
      }

      if (refs.current.targetCamPos && refs.current.targetLookAt) {
        camera.position.lerp(refs.current.targetCamPos, 0.08);
        controls.target.lerp(refs.current.targetLookAt, 0.08);
        if (camera.position.distanceTo(refs.current.targetCamPos) < 0.03) {
          refs.current.targetCamPos = undefined;
          refs.current.targetLookAt = undefined;
        }
      }

      controls.autoRotate = refs.current.autoRotate && !refs.current.interiorView;
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const updateSize = () => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 300;
      const nextAspect = w / h;
      const prevAspect = refs.current.aspect;
      refs.current.aspect = nextAspect;
      camera.aspect = nextAspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      if (!refs.current.interiorView && Math.abs(nextAspect - prevAspect) > 0.12) {
        refs.current.targetCamPos = computeExteriorCameraPos(nextAspect);
        refs.current.targetLookAt = new THREE.Vector3(0, 0.52, 0);
      }
    };

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      resizeObserver.disconnect();
      window.cancelAnimationFrame(animId);
      dracoLoader.dispose();
      refs.current.envTex?.dispose();
      softShadowTex.dispose();
      controls.dispose();
      renderer.dispose();
    };
  }, [effectiveModelUrl]);

  useEffect(() => {
    syncMaterials();
  }, [paintColor, paintFinish, wheelType, caliperColor, seatColor, lightsOn, doorsOpen, interiorView]);

  useEffect(() => {
    const r = refs.current;
    if (interiorView) {
      const steer = r.steeringTarget || new THREE.Vector3(0.36, 0.78, 0.35);
      r.targetCamPos = new THREE.Vector3(steer.x * 0.85, steer.y + 0.16, steer.z - 0.62);
      r.targetLookAt = new THREE.Vector3(steer.x * 0.6, steer.y - 0.02, steer.z + 0.9);
    } else if (doorsOpen && !r.hasArticulatedDoors) {
      r.targetCamPos = new THREE.Vector3(1.65, 1.24, 0.45);
      r.targetLookAt = new THREE.Vector3(0.15, 0.72, 0.25);
    } else {
      r.targetCamPos = computeExteriorCameraPos(r.aspect);
      r.targetLookAt = new THREE.Vector3(0, 0.52, 0);
    }
  }, [interiorView, doorsOpen]);

  useEffect(() => {
    const { renderer, scene, envGroup, floorMat, keyLight, rimLight, ambientLight } = refs.current;
    if (!renderer || !scene || !envGroup || !floorMat || !keyLight || !rimLight || !ambientLight) return;

    const palette = getEnvironmentPalette(environment);
    scene.background = new THREE.Color(palette.bg);
    if (scene.fog instanceof THREE.Fog) scene.fog.color.setHex(palette.fog);
    floorMat.color.setHex(palette.floor);
    keyLight.color.setHex(palette.key);
    rimLight.color.setHex(palette.rim);
    ambientLight.intensity = palette.ambient;

    const prevEnv = refs.current.envTex;
    const nextEnv = buildStudioEnvironmentTexture(renderer, environment);
    scene.environment = nextEnv;
    refs.current.envTex = nextEnv;
    prevEnv?.dispose();

    envGroup.clear();
    if (environment === 'studio') {
      [-2.4, 0, 2.4].forEach((x) => {
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.05, 6.8),
          new THREE.MeshBasicMaterial({ color: 0xf0f8ff })
        );
        bar.position.set(x, 4.2, 0);
        envGroup.add(bar);
      });
    } else if (environment === 'city') {
      for (let i = 0; i < 18; i++) {
        const angle = (i / 18) * Math.PI * 2;
        const dist = 12.5 + (i % 3) * 2.4;
        const h = 4 + (i % 5) * 2.1;
        const tower = new THREE.Mesh(
          new THREE.BoxGeometry(1.4, h, 1.4),
          new THREE.MeshStandardMaterial({ color: 0x0a1122, roughness: 0.35, metalness: 0.7 })
        );
        tower.position.set(Math.cos(angle) * dist, h / 2, Math.sin(angle) * dist);
        envGroup.add(tower);

        const neonStrip = new THREE.Mesh(
          new THREE.BoxGeometry(1.45, 0.08, 1.45),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x38bdf8 : 0x60a5fa })
        );
        neonStrip.position.set(tower.position.x, h - 0.45, tower.position.z);
        envGroup.add(neonStrip);
      }
    } else if (environment === 'desert') {
      for (let i = 0; i < 10; i++) {
        const angle = (i / 10) * Math.PI * 2;
        const dune = new THREE.Mesh(
          new THREE.SphereGeometry(5 + (i % 3), 24, 16),
          new THREE.MeshStandardMaterial({ color: 0x35251a, roughness: 0.92 })
        );
        dune.scale.set(1.6, 0.3, 1.2);
        dune.position.set(Math.cos(angle) * 15.5, 0.08, Math.sin(angle) * 15.5);
        envGroup.add(dune);
      }
    } else if (environment === 'track') {
      for (let i = 0; i < 12; i++) {
        const kerb = new THREE.Mesh(
          new THREE.BoxGeometry(0.22, 0.025, 1.35),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xe11d48 : 0xf1f5f9 })
        );
        kerb.position.set(4.3, 0.015, -9.5 + i * 1.75);
        envGroup.add(kerb);
        const kerbR = kerb.clone();
        kerbR.position.x = -4.3;
        envGroup.add(kerbR);
      }
    }
  }, [environment]);

  if (webglError) {
    return (
      <div className={`relative overflow-hidden rounded-2xl bg-[#0b0d12] flex items-center justify-center ${className}`}>
        {fallbackImageUrl && (
          <img src={fallbackImageUrl} alt="Vehicle fallback view" className="w-full h-full object-cover" />
        )}
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      <div
        ref={containerRef}
        className="w-full h-full touch-none select-none cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'none' }}
        aria-label="Interactive 3D 360 degree vehicle showroom"
      />
      {loadingProgress !== null && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#050609]/70 backdrop-blur-sm transition-opacity">
          <div className="h-9 w-9 rounded-full border-2 border-sky-400/25 border-t-sky-400 animate-spin" />
          <div className="mt-3 font-display text-xs tracking-[0.22em] text-sky-200 tabular-nums">
            3D STUDIO • {loadingProgress}%
          </div>
        </div>
      )}
    </div>
  );
}
