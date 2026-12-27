import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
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
      return { roughness: 0.62, metalness: 0.25, clearcoat: 0.08, clearcoatRoughness: 0.65 };
    case 'satin':
      return { roughness: 0.36, metalness: 0.55, clearcoat: 0.38, clearcoatRoughness: 0.32 };
    case 'gloss':
      return { roughness: 0.14, metalness: 0.4, clearcoat: 1.0, clearcoatRoughness: 0.06 };
    case 'metallic':
    default:
      return { roughness: 0.2, metalness: 0.85, clearcoat: 0.95, clearcoatRoughness: 0.08 };
  }
}

function getEnvironmentPalette(env: ShowroomEnv) {
  switch (env) {
    case 'city':
      return { bg: 0x060a16, fog: 0x060a16, floor: 0x0c1220, key: 0x7dd3fc, rim: 0x38bdf8, accent: 0x60a5fa, ambient: 0.55 };
    case 'desert':
      return { bg: 0x1b1512, fog: 0x241a14, floor: 0x2b2019, key: 0xffd1a3, rim: 0x38bdf8, accent: 0xf59e0b, ambient: 0.72 };
    case 'track':
      return { bg: 0x070a0f, fog: 0x090d14, floor: 0x171a20, key: 0xffffff, rim: 0x0ea5e9, accent: 0xe11d48, ambient: 0.62 };
    case 'studio':
    default:
      return { bg: 0x050608, fog: 0x050608, floor: 0x0c0f14, key: 0xe8f2ff, rim: 0x38bdf8, accent: 0x38bdf8, ambient: 0.58 };
  }
}

function buildRimGroup(wheelType: string, rimMat: THREE.MeshPhysicalMaterial, radius: number) {
  const rim = new THREE.Group();
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.76, radius * 0.76, 0.26, 28, 1, true),
    rimMat
  );
  barrel.rotation.x = Math.PI / 2;
  rim.add(barrel);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.14, 16), rimMat);
  hub.rotation.x = Math.PI / 2;
  hub.position.z = 0.05;
  rim.add(hub);

  const spokeCount = wheelType === 'spoke-21' ? 12 : wheelType === 'blade-22' ? 5 : wheelType === 'disc-22' ? 4 : 7;
  if (wheelType === 'disc-22') {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.72, radius * 0.72, 0.035, 32), rimMat);
    disc.rotation.x = Math.PI / 2;
    disc.position.z = 0.09;
    rim.add(disc);
    const accentRing = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.6, 0.012, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    accentRing.position.z = 0.11;
    rim.add(accentRing);
  } else {
    for (let i = 0; i < spokeCount; i++) {
      const angle = (i / spokeCount) * Math.PI * 2;
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(wheelType === 'blade-22' ? 0.08 : 0.032, radius * 1.38, 0.045),
        rimMat
      );
      spoke.rotation.z = angle + (wheelType === 'turbine-21' ? 0.24 : 0);
      spoke.position.z = 0.08;
      rim.add(spoke);
    }
  }

  return rim;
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

  const refs = useRef<{
    scene?: THREE.Scene;
    camera?: THREE.PerspectiveCamera;
    controls?: OrbitControls;
    bodyMat?: THREE.MeshPhysicalMaterial;
    caliperMat?: THREE.MeshStandardMaterial;
    seatMat?: THREE.MeshStandardMaterial;
    headlightMat?: THREE.MeshStandardMaterial;
    taillightMat?: THREE.MeshStandardMaterial;
    headSpots?: THREE.SpotLight[];
    doorLeft?: THREE.Group;
    doorRight?: THREE.Group;
    wheelRims?: THREE.Group[];
    wheelMeta?: { radius: number; rimMat: THREE.MeshPhysicalMaterial }[];
    envGroup?: THREE.Group;
    floorMat?: THREE.MeshStandardMaterial;
    keyLight?: THREE.DirectionalLight;
    rimLight?: THREE.PointLight;
    ambientLight?: THREE.AmbientLight;
    targetCamPos?: THREE.Vector3;
    targetLookAt?: THREE.Vector3;
    doorsOpen: boolean;
    autoRotate: boolean;
  }>({ doorsOpen, autoRotate });

  refs.current.doorsOpen = doorsOpen;
  refs.current.autoRotate = autoRotate;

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
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const palette = getEnvironmentPalette(environment);
    scene.background = new THREE.Color(palette.bg);
    scene.fog = new THREE.Fog(palette.fog, 11, 34);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(5.4, 2.05, 5.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 0.8;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.target.set(0, 0.65, 0);
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 0.85;

    // Cancel camera glide when user grabs scene
    controls.addEventListener('start', () => {
      refs.current.targetCamPos = undefined;
      refs.current.targetLookAt = undefined;
    });

    // Studio Lighting Rig
    const ambientLight = new THREE.AmbientLight(0xdbeafe, palette.ambient);
    scene.add(ambientLight);

    const hemi = new THREE.HemisphereLight(0xcbe4ff, 0x11151d, 0.55);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(palette.key, 2.3);
    keyLight.position.set(6, 9, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x94a3b8, 0.9);
    fillLight.position.set(-7, 4, -5);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(palette.rim, 18, 16);
    rimLight.position.set(-3.5, 2.6, 3.8);
    scene.add(rimLight);

    // Reflective Floor
    const floorMat = new THREE.MeshStandardMaterial({
      color: palette.floor,
      roughness: 0.22,
      metalness: 0.72,
    });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(28, 72), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Turntable podium ring
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(3.25, 0.018, 12, 96),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.015;
    scene.add(ring);

    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.65, 0.008, 8, 96),
      new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.28 })
    );
    outerRing.rotation.x = Math.PI / 2;
    outerRing.position.y = 0.01;
    scene.add(outerRing);

    // Dynamic Environment props group
    const envGroup = new THREE.Group();
    scene.add(envGroup);

    // Materials
    const finishParams = getFinishParams(paintFinish);
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(paintColor),
      ...finishParams,
    });
    const carbonMat = new THREE.MeshPhysicalMaterial({
      color: 0x15181f,
      roughness: 0.35,
      metalness: 0.55,
      clearcoat: 0.4,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1628,
      metalness: 0.1,
      roughness: 0.05,
      transmission: 0.45,
      transparent: true,
      opacity: 0.74,
      clearcoat: 1,
    });
    const seatMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(seatColor),
      roughness: 0.75,
      metalness: 0.05,
    });
    const caliperMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(caliperColor),
      roughness: 0.3,
      metalness: 0.65,
    });
    const headlightMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: lightsOn ? 3.2 : 0.05,
      roughness: 0.1,
    });
    const taillightMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: new THREE.Color(0xe11d48),
      emissiveIntensity: lightsOn ? 2.6 : 0.15,
      roughness: 0.1,
    });
    const rimMat = new THREE.MeshPhysicalMaterial({
      color: 0xc2ccd9,
      roughness: 0.22,
      metalness: 0.92,
      clearcoat: 0.5,
    });
    const tireMat = new THREE.MeshStandardMaterial({
      color: 0x0d0f12,
      roughness: 0.88,
      metalness: 0.08,
    });

    const carGroup = new THREE.Group();
    scene.add(carGroup);

    const doorLeft = new THREE.Group();
    const doorRight = new THREE.Group();
    const wheelRims: THREE.Group[] = [];
    const wheelMeta: { radius: number; rimMat: THREE.MeshPhysicalMaterial }[] = [];
    const headSpots: THREE.SpotLight[] = [];

    const buildProceduralCar = () => {
      const isSuv = bodyType === 'suv';
      const isSedan = bodyType === 'sedan';
      const isRoadster = bodyType === 'roadster';
      const bodyHeight = isSuv ? 1.56 : isSedan ? 1.38 : isRoadster ? 1.08 : 1.18;
      const bodyWidth = isSuv ? 2.02 : 1.94;
      const wheelRadius = isSuv ? 0.44 : 0.37;
      const clearance = isSuv ? 0.26 : 0.15;

      // Sculpted aerodynamic side profile extruded along X (then rotated)
      const shape = new THREE.Shape();
      if (isSuv) {
        shape.moveTo(-2.35, clearance + 0.08);
        shape.quadraticCurveTo(-2.42, clearance + 0.48, -2.08, clearance + 0.68);
        shape.lineTo(-1.15, clearance + 0.78);
        shape.quadraticCurveTo(-0.52, bodyHeight + 0.02, 0.35, bodyHeight);
        shape.quadraticCurveTo(1.38, bodyHeight - 0.06, 2.05, clearance + 0.86);
        shape.quadraticCurveTo(2.38, clearance + 0.65, 2.34, clearance + 0.12);
        shape.lineTo(-2.35, clearance + 0.08);
      } else if (isSedan) {
        shape.moveTo(-2.4, clearance + 0.06);
        shape.quadraticCurveTo(-2.45, clearance + 0.36, -1.9, clearance + 0.56);
        shape.lineTo(-1.15, clearance + 0.62);
        shape.quadraticCurveTo(-0.4, bodyHeight, 0.45, bodyHeight - 0.02);
        shape.quadraticCurveTo(1.32, bodyHeight - 0.24, 2.08, clearance + 0.62);
        shape.quadraticCurveTo(2.42, clearance + 0.42, 2.36, clearance + 0.08);
        shape.lineTo(-2.4, clearance + 0.06);
      } else {
        // Hypercar / GT / Coupe / Roadster sleek wedge
        shape.moveTo(-2.32, clearance + 0.04);
        shape.quadraticCurveTo(-2.38, clearance + 0.28, -1.78, clearance + 0.48);
        shape.lineTo(-0.98, clearance + 0.54);
        if (isRoadster) {
          shape.lineTo(-0.35, bodyHeight - 0.18);
          shape.lineTo(0.85, bodyHeight - 0.18);
        } else {
          shape.quadraticCurveTo(-0.32, bodyHeight, 0.42, bodyHeight - 0.04);
        }
        shape.quadraticCurveTo(1.38, clearance + 0.68, 2.15, clearance + 0.56);
        shape.quadraticCurveTo(2.4, clearance + 0.36, 2.32, clearance + 0.08);
        shape.lineTo(-2.32, clearance + 0.04);
      }

      const extrudeDepth = bodyWidth - 0.26;
      const hullGeo = new THREE.ExtrudeGeometry(shape, {
        depth: extrudeDepth,
        bevelEnabled: true,
        bevelThickness: 0.13,
        bevelSize: 0.09,
        bevelSegments: 5,
        curveSegments: 24,
      });
      hullGeo.translate(0, 0, -extrudeDepth / 2);
      // Orient car front along +Z (rotate -90° around Y so -X becomes +Z)
      hullGeo.rotateY(Math.PI / 2);

      const hull = new THREE.Mesh(hullGeo, bodyMat);
      hull.castShadow = true;
      hull.receiveShadow = true;
      carGroup.add(hull);

      // Lower carbon aero splitter & side skirts
      const splitter = new THREE.Mesh(new THREE.BoxGeometry(bodyWidth + 0.06, 0.08, 4.78), carbonMat);
      splitter.position.set(0, clearance + 0.04, 0);
      splitter.castShadow = true;
      carGroup.add(splitter);

      // Rear diffuser + active wing on hypercar/coupe/roadster
      const diffuser = new THREE.Mesh(new THREE.BoxGeometry(bodyWidth - 0.18, 0.22, 0.45), carbonMat);
      diffuser.position.set(0, clearance + 0.15, -2.26);
      carGroup.add(diffuser);

      if (!isSuv && !isSedan) {
        const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(bodyWidth - 0.12, 0.045, 0.32), carbonMat);
        wingBlade.position.set(0, clearance + (bodyType === 'hypercar' ? 0.86 : 0.72), -2.14);
        wingBlade.rotation.x = 0.12;
        wingBlade.castShadow = true;
        carGroup.add(wingBlade);

        [-0.45, 0.45].forEach((x) => {
          const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.22), carbonMat);
          pylon.position.set(x, clearance + 0.72, -2.1);
          carGroup.add(pylon);
        });
      }

      // Canopy Glass Dome
      if (!isRoadster) {
        const canopy = new THREE.Mesh(
          new THREE.BoxGeometry(bodyWidth - 0.38, bodyHeight * 0.42, isSuv ? 2.4 : 1.78),
          glassMat
        );
        canopy.position.set(0, bodyHeight - (isSuv ? 0.34 : 0.26), isSuv ? -0.15 : -0.12);
        carGroup.add(canopy);
      } else {
        const windshield = new THREE.Mesh(new THREE.BoxGeometry(bodyWidth - 0.46, 0.26, 0.08), glassMat);
        windshield.position.set(0, clearance + 0.7, 0.65);
        windshield.rotation.x = -0.78;
        carGroup.add(windshield);
      }

      // Interior cockpit seats, console & steering yoke (visible on Interior View / Doors Open)
      const interiorGroup = new THREE.Group();
      const seatGeo = new THREE.BoxGeometry(0.46, 0.56, 0.52);
      const seatL = new THREE.Mesh(seatGeo, seatMat);
      seatL.position.set(-0.4, clearance + 0.52, -0.05);
      const seatR = seatL.clone();
      seatR.position.x = 0.4;
      interiorGroup.add(seatL, seatR);

      const dash = new THREE.Mesh(new THREE.BoxGeometry(bodyWidth - 0.52, 0.22, 0.5), carbonMat);
      dash.position.set(0, clearance + 0.62, 0.62);
      interiorGroup.add(dash);

      const oledScreen = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.14, 0.03),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      oledScreen.position.set(0, clearance + 0.72, 0.44);
      interiorGroup.add(oledScreen);

      const steering = new THREE.Mesh(
        new THREE.TorusGeometry(0.14, 0.02, 8, 24),
        carbonMat
      );
      steering.position.set(-0.4, clearance + 0.68, 0.35);
      steering.rotation.x = -0.3;
      interiorGroup.add(steering);
      carGroup.add(interiorGroup);

      // Articulated Dihedral Doors (Left & Right)
      const createDoor = (side: -1 | 1, group: THREE.Group) => {
        group.position.set(side * (bodyWidth / 2 - 0.06), clearance + 0.48, 0.62);
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 1.38), bodyMat);
        panel.position.set(0, 0, -0.68);
        panel.castShadow = true;
        group.add(panel);
        const accentStrip = new THREE.Mesh(
          new THREE.BoxGeometry(0.09, 0.025, 1.1),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        );
        accentStrip.position.set(side * 0.01, -0.1, -0.66);
        group.add(accentStrip);
        carGroup.add(group);
      };
      createDoor(-1, doorLeft);
      createDoor(1, doorRight);

      // Front LED Blade Headlights & Spotlights
      [-0.64, 0.64].forEach((x) => {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.045, 0.16), headlightMat);
        blade.position.set(x, clearance + (isSuv ? 0.68 : 0.44), 2.34);
        carGroup.add(blade);

        const spot = new THREE.SpotLight(0xcbe8ff, lightsOn ? 18 : 0, 16, Math.PI / 5, 0.6, 1.2);
        spot.position.set(x, clearance + 0.45, 2.3);
        spot.target.position.set(x * 1.1, 0.1, 8.5);
        carGroup.add(spot, spot.target);
        headSpots.push(spot);
      });

      const frontBar = new THREE.Mesh(new THREE.BoxGeometry(bodyWidth - 0.45, 0.028, 0.09), headlightMat);
      frontBar.position.set(0, clearance + (isSuv ? 0.68 : 0.44), 2.36);
      carGroup.add(frontBar);

      // Rear Continuous LED Light Bar
      const tailBar = new THREE.Mesh(new THREE.BoxGeometry(bodyWidth - 0.28, 0.055, 0.1), taillightMat);
      tailBar.position.set(0, clearance + (isSuv ? 0.88 : 0.56), -2.35);
      carGroup.add(tailBar);

      // Wheels + Custom Rims + Brake Calipers
      const wheelZ = isSuv ? 1.56 : 1.44;
      const wheelX = bodyWidth / 2 - 0.08;
      const positions: [number, number][] = [
        [-wheelX, wheelZ],
        [wheelX, wheelZ],
        [-wheelX, -wheelZ],
        [wheelX, -wheelZ],
      ];

      positions.forEach(([x, z]) => {
        const wheelGroup = new THREE.Group();
        wheelGroup.position.set(x, wheelRadius, z);

        const tire = new THREE.Mesh(new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.3, 36), tireMat);
        tire.rotation.z = Math.PI / 2;
        tire.castShadow = true;
        wheelGroup.add(tire);

        const disc = new THREE.Mesh(
          new THREE.CylinderGeometry(wheelRadius * 0.56, wheelRadius * 0.56, 0.06, 24),
          new THREE.MeshStandardMaterial({ color: 0x565e6b, metalness: 0.8, roughness: 0.35 })
        );
        disc.rotation.z = Math.PI / 2;
        wheelGroup.add(disc);

        const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.22), caliperMat);
        caliper.position.set(x < 0 ? -0.05 : 0.05, 0.08, 0.15);
        wheelGroup.add(caliper);

        const rimHolder = new THREE.Group();
        rimHolder.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2;
        const rimInner = buildRimGroup(wheelType, rimMat, wheelRadius);
        rimHolder.add(rimInner);
        wheelGroup.add(rimHolder);

        wheelRims.push(rimHolder);
        wheelMeta.push({ radius: wheelRadius, rimMat });
        carGroup.add(wheelGroup);
      });
    };

    if (modelUrl) {
      const loader = new GLTFLoader();
      loader.load(
        modelUrl,
        (gltf) => {
          const box = new THREE.Box3().setFromObject(gltf.scene);
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          const scale = 4.6 / maxDim;
          gltf.scene.scale.setScalar(scale);
          gltf.scene.position.y = -box.min.y * scale;
          carGroup.add(gltf.scene);
        },
        undefined,
        () => buildProceduralCar()
      );
    } else {
      buildProceduralCar();
    }

    refs.current = {
      ...refs.current,
      scene,
      camera,
      controls,
      bodyMat,
      caliperMat,
      seatMat,
      headlightMat,
      taillightMat,
      headSpots,
      doorLeft,
      doorRight,
      wheelRims,
      wheelMeta,
      envGroup,
      floorMat,
      keyLight,
      rimLight,
      ambientLight,
    };

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Subtle breathing rim light
      if (refs.current.rimLight) {
        refs.current.rimLight.position.x = Math.sin(t * 0.45) * 4.5;
        refs.current.rimLight.position.z = Math.cos(t * 0.45) * 4.5;
      }

      // Smooth dihedral door animation
      const targetAngle = refs.current.doorsOpen ? 0.92 : 0;
      if (refs.current.doorLeft && refs.current.doorRight) {
        refs.current.doorLeft.rotation.z = THREE.MathUtils.lerp(refs.current.doorLeft.rotation.z, -targetAngle, 0.08);
        refs.current.doorLeft.rotation.y = THREE.MathUtils.lerp(refs.current.doorLeft.rotation.y, targetAngle * 0.35, 0.08);
        refs.current.doorRight.rotation.z = THREE.MathUtils.lerp(refs.current.doorRight.rotation.z, targetAngle, 0.08);
        refs.current.doorRight.rotation.y = THREE.MathUtils.lerp(refs.current.doorRight.rotation.y, -targetAngle * 0.35, 0.08);
      }

      // Smooth camera preset transition
      if (refs.current.targetCamPos && refs.current.targetLookAt) {
        camera.position.lerp(refs.current.targetCamPos, 0.07);
        controls.target.lerp(refs.current.targetLookAt, 0.07);
        if (camera.position.distanceTo(refs.current.targetCamPos) < 0.04) {
          refs.current.targetCamPos = undefined;
          refs.current.targetLookAt = undefined;
        }
      }

      controls.autoRotate = refs.current.autoRotate;
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 300;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.cancelAnimationFrame(animId);
      controls.dispose();
      renderer.dispose();
    };
  }, [bodyType, modelUrl]);

  // Update Paint & Finish dynamically
  useEffect(() => {
    const mat = refs.current.bodyMat;
    if (!mat) return;
    mat.color.set(paintColor);
    const p = getFinishParams(paintFinish);
    mat.roughness = p.roughness;
    mat.metalness = p.metalness;
    mat.clearcoat = p.clearcoat;
    mat.clearcoatRoughness = p.clearcoatRoughness;
    mat.needsUpdate = true;
  }, [paintColor, paintFinish]);

  // Update Calipers & Seats
  useEffect(() => {
    refs.current.caliperMat?.color.set(caliperColor);
  }, [caliperColor]);

  useEffect(() => {
    refs.current.seatMat?.color.set(seatColor);
  }, [seatColor]);

  // Update Lights
  useEffect(() => {
    if (refs.current.headlightMat) {
      refs.current.headlightMat.emissiveIntensity = lightsOn ? 3.2 : 0.05;
    }
    if (refs.current.taillightMat) {
      refs.current.taillightMat.emissiveIntensity = lightsOn ? 2.6 : 0.15;
    }
    refs.current.headSpots?.forEach((s) => {
      s.intensity = lightsOn ? 18 : 0;
    });
  }, [lightsOn]);

  // Update Wheel Rim Design
  useEffect(() => {
    const rims = refs.current.wheelRims;
    const metas = refs.current.wheelMeta;
    if (!rims || !metas) return;
    rims.forEach((holder, i) => {
      holder.clear();
      holder.add(buildRimGroup(wheelType, metas[i].rimMat, metas[i].radius));
    });
  }, [wheelType]);

  // Update Camera for Interior vs Exterior
  useEffect(() => {
    if (interiorView) {
      refs.current.targetCamPos = new THREE.Vector3(-0.35, 1.05, -0.35);
      refs.current.targetLookAt = new THREE.Vector3(0, 0.85, 1.3);
    } else {
      refs.current.targetCamPos = new THREE.Vector3(5.4, 2.05, 5.6);
      refs.current.targetLookAt = new THREE.Vector3(0, 0.65, 0);
    }
  }, [interiorView]);

  // Update Showroom Environment
  useEffect(() => {
    const { scene, envGroup, floorMat, keyLight, rimLight, ambientLight } = refs.current;
    if (!scene || !envGroup || !floorMat || !keyLight || !rimLight || !ambientLight) return;

    const palette = getEnvironmentPalette(environment);
    scene.background = new THREE.Color(palette.bg);
    if (scene.fog instanceof THREE.Fog) scene.fog.color.setHex(palette.fog);
    floorMat.color.setHex(palette.floor);
    keyLight.color.setHex(palette.key);
    rimLight.color.setHex(palette.rim);
    ambientLight.intensity = palette.ambient;

    envGroup.clear();
    if (environment === 'studio') {
      // Overhead softbox linear light bars
      [-2.8, 0, 2.8].forEach((z) => {
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(6.5, 0.06, 0.22),
          new THREE.MeshBasicMaterial({ color: 0xe6f2ff })
        );
        bar.position.set(0, 4.4, z);
        envGroup.add(bar);
      });
    } else if (environment === 'city') {
      for (let i = 0; i < 18; i++) {
        const angle = (i / 18) * Math.PI * 2;
        const r = 13 + (i % 3) * 2.5;
        const h = 4 + (i % 5) * 2.2;
        const tower = new THREE.Mesh(
          new THREE.BoxGeometry(1.4, h, 1.4),
          new THREE.MeshStandardMaterial({ color: 0x0b1224, roughness: 0.4, metalness: 0.6 })
        );
        tower.position.set(Math.cos(angle) * r, h / 2, Math.sin(angle) * r);
        envGroup.add(tower);
        const neonStrip = new THREE.Mesh(
          new THREE.BoxGeometry(1.44, 0.08, 1.44),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x38bdf8 : 0x60a5fa })
        );
        neonStrip.position.set(tower.position.x, h - 0.5, tower.position.z);
        envGroup.add(neonStrip);
      }
    } else if (environment === 'desert') {
      for (let i = 0; i < 10; i++) {
        const angle = (i / 10) * Math.PI * 2;
        const dune = new THREE.Mesh(
          new THREE.SphereGeometry(5 + (i % 3), 24, 16),
          new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.95 })
        );
        dune.scale.set(1.6, 0.32, 1.2);
        dune.position.set(Math.cos(angle) * 16, 0.1, Math.sin(angle) * 16);
        envGroup.add(dune);
      }
    } else if (environment === 'track') {
      for (let i = 0; i < 12; i++) {
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.02, 1.4),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xe11d48 : 0xf1f5f9 })
        );
        stripe.position.set(4.5, 0.02, -10 + i * 1.8);
        envGroup.add(stripe);
        const stripeR = stripe.clone();
        stripeR.position.x = -4.5;
        envGroup.add(stripeR);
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
    <div
      ref={containerRef}
      className={`relative w-full h-full touch-none select-none cursor-grab active:cursor-grabbing ${className}`}
      style={{ touchAction: 'none' }}
      aria-label="Interactive 3D 360 degree vehicle showroom"
    />
  );
}
