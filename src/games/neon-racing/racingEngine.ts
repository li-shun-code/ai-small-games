import * as THREE from 'three';
import { cloneNormalizedModel, loadCachedGLTF } from '@/core/gltfLoader';
import { createCyberSkyDome, setupEnvironmentAndBloom, type PostFxRig } from '@/core/postEffects';
import { RacingAudio } from './audio';
import {
  buildVehicleMesh,
  upgradeVehicleWithGLB,
  VEHICLE_BY_ID,
  type VehicleId,
} from './vehicles';

export interface RacingHudState {
  phase: 'ready' | 'racing' | 'paused' | 'finished';
  vehicleId: VehicleId;
  speedKmh: number;
  nitro: number; // 0-100
  isBoosting: boolean;
  lap: number;
  totalLaps: number;
  rank: number;
  totalRacers: number;
  elapsedSec: number;
  lapProgress: number; // 0-1
  combo: number;
  calloutText: string;
  calloutTime: number;
  bestSpeedKmh: number;
  nearMissCount: number;
}

interface RivalCar {
  id: number;
  name: string;
  mesh: THREE.Group;
  wheels: THREE.Mesh[];
  s: number;
  laneX: number;
  targetLaneX: number;
  speed: number;
  baseSpeed: number;
  laneTimer: number;
  passedNearMissCooldown: number;
}

interface BoostPad {
  s: number;
  laneX: number;
  mesh: THREE.Mesh;
  cooldown: number;
}

interface SparkParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
}

const TRACK_LENGTH = 1600;
const TOTAL_LAPS = 3;
const ROAD_HALF_WIDTH = 9.2;

function sampleTrackCenter(s: number): THREE.Vector3 {
  const u = ((s % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH;
  const theta = (u / TRACK_LENGTH) * Math.PI * 2;
  const radiusX = 240;
  const radiusZ = 270;
  const x = Math.cos(theta) * radiusX + Math.sin(theta * 3) * 34 + Math.cos(theta * 2) * 18;
  const z = Math.sin(theta) * radiusZ + Math.cos(theta * 3) * 28;
  const y = Math.sin(theta * 2) * 5.5 + Math.cos(theta * 4) * 2.2;
  return new THREE.Vector3(x, y, z);
}

function sampleTrackFrame(s: number): {
  pos: THREE.Vector3;
  tangent: THREE.Vector3;
  right: THREE.Vector3;
  up: THREE.Vector3;
} {
  const pos = sampleTrackCenter(s);
  const next = sampleTrackCenter(s + 1.5);
  const tangent = next.sub(pos).normalize();
  const worldUp = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(tangent, worldUp).normalize();
  const up = new THREE.Vector3().crossVectors(right, tangent).normalize();
  return { pos, tangent, right, up };
}

function createAsphaltTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#181c28';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 3600; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 22 + Math.floor(Math.random() * 26);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 8})`;
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.fillStyle = '#00f0ff';
  ctx.fillRect(10, 0, 8, 512);
  ctx.fillStyle = '#ff2a85';
  ctx.fillRect(494, 0, 8, 512);

  ctx.fillStyle = 'rgba(232, 244, 255, 0.72)';
  for (let y = 0; y < 512; y += 64) {
    ctx.fillRect(172, y + 8, 6, 36);
    ctx.fillRect(334, y + 8, 6, 36);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 140);
  tex.anisotropy = 8;
  return tex;
}

function createCheckeredTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const size = 16;
  for (let y = 0; y < 64; y += size) {
    for (let x = 0; x < 256; x += size) {
      ctx.fillStyle = (x / size + y / size) % 2 === 0 ? '#ffffff' : '#111827';
      ctx.fillRect(x, y, size, size);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export class NeonRacingEngine {
  private container: HTMLElement;
  private onHudUpdate: (hud: RacingHudState) => void;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private postFx!: PostFxRig;
  private speedLinesGroup = new THREE.Group();
  private speedLineMats: THREE.MeshBasicMaterial[] = [];
  private audio = new RacingAudio();

  private vehicleId: VehicleId = 'supercar';
  private playerCar!: THREE.Group;
  private playerWheels: THREE.Mesh[] = [];
  private boostFlames: THREE.Mesh[] = [];
  private brakeLights: THREE.Mesh[] = [];
  private rivals: RivalCar[] = [];
  private boostPads: BoostPad[] = [];
  private sparks: SparkParticle[] = [];
  private envMixers: THREE.AnimationMixer[] = [];
  private sparkGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);

  private phase: RacingHudState['phase'] = 'ready';
  private playerS = 0;
  private playerLaneX = 0;
  private playerSpeed = 0;
  private lateralVel = 0;
  private nitro = 65;
  private elapsedSec = 0;
  private combo = 0;
  private comboTimer = 0;
  private calloutText = '';
  private calloutTime = 0;
  private bestSpeedKmh = 0;
  private nearMissCount = 0;
  private shakeIntensity = 0;
  private lastLap = 1;

  private keys = new Set<string>();
  private touchControls = { left: false, right: false, accel: false, brake: false, boost: false };

  private rafId = 0;
  private lastTime = 0;
  private hudThrottle = 0;
  private disposed = false;

  constructor(container: HTMLElement, onHudUpdate: (hud: RacingHudState) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060814);
    this.scene.fog = new THREE.FogExp2(0x070b1a, 0.0042);

    this.camera = new THREE.PerspectiveCamera(
      68,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.5,
      650,
    );

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene.add(this.camera);
    this.postFx = setupEnvironmentAndBloom(
      this.renderer,
      this.scene,
      this.camera,
      container.clientWidth,
      container.clientHeight,
      { envIntensity: 0.78, bloomStrength: 0.58, bloomRadius: 0.45, bloomThreshold: 0.72 },
    );

    this.setupLighting();
    this.buildWorld();
    this.buildSpeedLines();
    this.buildRacers();
    this.bindEvents();

    this.lastTime = performance.now();
    this.emitHud();
    this.loop(this.lastTime);
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight(0x7dd3fc, 0x1e1b4b, 0.95);
    this.scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xf8fafc, 1.45);
    dir.position.set(120, 180, 90);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    this.scene.add(dir);

    const magentaLight = new THREE.PointLight(0xff2a85, 3.2, 460);
    magentaLight.position.set(-180, 80, -120);
    this.scene.add(magentaLight);

    const cyanLight = new THREE.PointLight(0x00f0ff, 3.2, 460);
    cyanLight.position.set(180, 80, 120);
    this.scene.add(cyanLight);
  }

  private buildSpeedLines(): void {
    const lineGeo = new THREE.BoxGeometry(0.035, 0.035, 2.8);
    for (let i = 0; i < 28; i++) {
      const angle = (i / 28) * Math.PI * 2;
      const radius = 2.6 + (i % 3) * 0.7;
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x00f0ff : 0xff2a85,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const m = new THREE.Mesh(lineGeo, mat);
      m.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.65, -4 - (i % 5) * 1.4);
      this.speedLineMats.push(mat);
      this.speedLinesGroup.add(m);
    }
    this.camera.add(this.speedLinesGroup);
  }

  private createSkyscraperTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#090e1d';
    ctx.fillRect(0, 0, 128, 256);
    const palette = ['#00f0ff', '#ff2a85', '#fbbf24', '#38bdf8', '#c084fc'];
    for (let y = 8; y < 248; y += 14) {
      for (let x = 8; x < 120; x += 14) {
        if ((x * 7 + y * 13) % 5 !== 0) {
          ctx.fillStyle = palette[(x + y) % palette.length];
          ctx.globalAlpha = 0.32 + ((x * y) % 5) * 0.14;
          ctx.fillRect(x, y, 8, 7);
        }
      }
    }
    ctx.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private buildWorld(): void {
    this.scene.add(createCyberSkyDome('#050816', '#160d33', '#3b0764', 560));
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(1800, 1800),
      new THREE.MeshStandardMaterial({ color: 0x050711, roughness: 0.95, metalness: 0.1 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -12;
    this.scene.add(ground);

    const starPositions: number[] = [];
    for (let i = 0; i < 900; i++) {
      const r = 420 + Math.random() * 200;
      const a = Math.random() * Math.PI * 2;
      const y = 30 + Math.random() * 240;
      starPositions.push(Math.cos(a) * r, y, Math.sin(a) * r);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    this.scene.add(
      new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({ color: 0xbae6fd, size: 1.6, transparent: true, opacity: 0.85 }),
      ),
    );

    const segments = 320;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    const leftWallPos: number[] = [];
    const rightWallPos: number[] = [];

    for (let i = 0; i <= segments; i++) {
      const s = (i / segments) * TRACK_LENGTH;
      const { pos, right, up } = sampleTrackFrame(s);
      const leftEdge = pos.clone().addScaledVector(right, -ROAD_HALF_WIDTH);
      const rightEdge = pos.clone().addScaledVector(right, ROAD_HALF_WIDTH);

      positions.push(leftEdge.x, leftEdge.y, leftEdge.z);
      positions.push(rightEdge.x, rightEdge.y, rightEdge.z);
      const v = i / segments;
      uvs.push(0, v, 1, v);

      leftWallPos.push(
        leftEdge.x, leftEdge.y, leftEdge.z,
        leftEdge.x + up.x * 1.15, leftEdge.y + up.y * 1.15, leftEdge.z + up.z * 1.15,
      );
      rightWallPos.push(
        rightEdge.x, rightEdge.y, rightEdge.z,
        rightEdge.x + up.x * 1.15, rightEdge.y + up.y * 1.15, rightEdge.z + up.z * 1.15,
      );

      if (i < segments) {
        const base = i * 2;
        indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      }
    }

    const roadGeo = new THREE.BufferGeometry();
    roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    roadGeo.setIndex(indices);
    roadGeo.computeVertexNormals();

    const roadMesh = new THREE.Mesh(
      roadGeo,
      new THREE.MeshStandardMaterial({
        map: createAsphaltTexture(),
        roughness: 0.24,
        metalness: 0.38,
      }),
    );
    roadMesh.receiveShadow = true;
    this.scene.add(roadMesh);

    const makeRail = (verts: number[], color: number) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      g.setIndex(indices);
      g.computeVertexNormals();
      this.scene.add(
        new THREE.Mesh(
          g,
          new THREE.MeshStandardMaterial({
            color,
            emissive: color,
            emissiveIntensity: 0.9,
            transparent: true,
            opacity: 0.42,
            side: THREE.DoubleSide,
          }),
        ),
      );
    };
    makeRail(leftWallPos, 0x00f0ff);
    makeRail(rightWallPos, 0xff2a85);

    const startFrame = sampleTrackFrame(0);
    const archGroup = new THREE.Group();
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.2 });
    const pL = new THREE.Mesh(new THREE.BoxGeometry(1.2, 9.5, 1.2), pillarMat);
    pL.position.set(-ROAD_HALF_WIDTH - 0.6, 4.75, 0);
    const pR = pL.clone();
    pR.position.x = ROAD_HALF_WIDTH + 0.6;
    const banner = new THREE.Mesh(
      new THREE.BoxGeometry(ROAD_HALF_WIDTH * 2 + 2.4, 2.0, 0.9),
      new THREE.MeshStandardMaterial({ map: createCheckeredTexture(), emissive: 0xffffff, emissiveIntensity: 0.2 }),
    );
    banner.position.set(0, 8.8, 0);
    archGroup.add(pL, pR, banner);
    archGroup.position.copy(startFrame.pos);
    archGroup.lookAt(startFrame.pos.clone().add(startFrame.tangent));
    this.scene.add(archGroup);

    const poleGeo = new THREE.CylinderGeometry(0.18, 0.22, 10, 6);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 });
    const lampMatCyan = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const lampMatPink = new THREE.MeshBasicMaterial({ color: 0xff2a85 });
    const bldTex = this.createSkyscraperTexture();
    const buildingMat = new THREE.MeshStandardMaterial({
      map: bldTex,
      emissiveMap: bldTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.95,
      roughness: 0.42,
      metalness: 0.45,
    });

    for (let s = 40; s < TRACK_LENGTH; s += 55) {
      const f = sampleTrackFrame(s);
      for (const side of [-1, 1]) {
        const pole = new THREE.Mesh(poleGeo, poleMat);
        const pos = f.pos.clone().addScaledVector(f.right, side * (ROAD_HALF_WIDTH + 1.5));
        pole.position.set(pos.x, pos.y + 5, pos.z);
        this.scene.add(pole);

        const lamp = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 0.22, 0.4),
          side < 0 ? lampMatCyan : lampMatPink,
        );
        lamp.position.set(pos.x - f.right.x * side * 1.0, pos.y + 9.8, pos.z - f.right.z * side * 1.0);
        lamp.lookAt(lamp.position.clone().add(f.tangent));
        this.scene.add(lamp);

        if (s % 110 === 40) {
          const h = 35 + ((s * 17) % 65);
          const w = 14 + ((s * 7) % 16);
          const bld = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), buildingMat);
          const bPos = f.pos.clone().addScaledVector(f.right, side * (ROAD_HALF_WIDTH + 28 + (s % 25)));
          bld.position.set(bPos.x, h * 0.5 - 12, bPos.z);
          this.scene.add(bld);
        }
      }
    }

    // 赛道霓虹光门拱桥（每 160m 一座，配合 Bloom 极强速度感）
    for (let s = 160; s < TRACK_LENGTH; s += 160) {
      const f = sampleTrackFrame(s);
      const gate = new THREE.Group();
      const gateColor = (s / 160) % 2 === 0 ? 0x00f0ff : 0xff2a85;
      const gateMat = new THREE.MeshBasicMaterial({ color: gateColor });
      const postL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 9.2, 0.45), gateMat);
      postL.position.set(-ROAD_HALF_WIDTH - 0.8, 4.6, 0);
      const postR = postL.clone();
      postR.position.x = ROAD_HALF_WIDTH + 0.8;
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(ROAD_HALF_WIDTH * 2 + 2.1, 0.45, 0.45), gateMat);
      topBar.position.set(0, 9.2, 0);
      gate.add(postL, postR, topBar);
      gate.position.copy(f.pos);
      gate.lookAt(f.pos.clone().add(f.tangent));
      this.scene.add(gate);
    }

    const padGeo = new THREE.PlaneGeometry(3.4, 7.5);
    padGeo.rotateX(-Math.PI / 2);
    const padMat = new THREE.MeshBasicMaterial({
      color: 0x00f5ff,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    });
    const padLanes = [-5.2, 0, 5.2, -5.2, 5.2, 0, -5.2, 5.2, 0, -5.2];
    for (let i = 0; i < 10; i++) {
      const s = 130 + i * 150;
      const laneX = padLanes[i];
      const f = sampleTrackFrame(s);
      const mesh = new THREE.Mesh(padGeo, padMat.clone());
      mesh.position.copy(f.pos).addScaledVector(f.right, laneX).addScaledVector(f.up, 0.12);
      mesh.lookAt(mesh.position.clone().add(f.tangent));
      this.scene.add(mesh);
      this.boostPads.push({ s, laneX, mesh, cooldown: 0 });
    }

    this.loadMapSceneryModels();
  }

  /**
   * 异步挂载免费 3D 地图地标与科幻反应堆模型（LittlestTokyo.glb / PrimaryIonDrive.glb）
   */
  private loadMapSceneryModels(): void {
    loadCachedGLTF('./assets/models/LittlestTokyo.glb').then((gltf) => {
      if (!gltf || this.disposed) return;
      const attachAnimated = (model: THREE.Group) => {
        if (gltf.animations && gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(model);
          mixer.clipAction(gltf.animations[0]).play();
          this.envMixers.push(mixer);
        }
      };

      // 赛道正中央巨型赛博东京地标
      const centerCity = cloneNormalizedModel(gltf, { targetHeight: 115, rotateY: 0 });
      centerCity.position.set(0, -12, 0);
      this.scene.add(centerCity);
      attachAnimated(centerCity);

      // 赛道外侧 4 处标志性日式霓虹街区
      const landmarks = [220, 620, 1020, 1420];
      for (const s of landmarks) {
        const f = sampleTrackFrame(s);
        const city = cloneNormalizedModel(gltf, { targetHeight: 52, rotateY: (s / 400) * Math.PI });
        const pos = f.pos.clone().addScaledVector(f.right, ROAD_HALF_WIDTH + 38);
        city.position.set(pos.x, pos.y - 6, pos.z);
        this.scene.add(city);
        attachAnimated(city);
      }
    });

    loadCachedGLTF('./assets/models/PrimaryIonDrive.glb').then((gltf) => {
      if (!gltf || this.disposed) return;
      for (const s of [0, TRACK_LENGTH / 2]) {
        const f = sampleTrackFrame(s);
        const core = cloneNormalizedModel(gltf, { targetHeight: 11, rotateY: 0 });
        core.position.set(f.pos.x, f.pos.y + 16, f.pos.z);
        core.lookAt(f.pos.x + f.tangent.x, f.pos.y + 16, f.pos.z + f.tangent.z);
        this.scene.add(core);
        if (gltf.animations && gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(core);
          mixer.clipAction(gltf.animations[0]).play();
          this.envMixers.push(mixer);
        }
      }
    });
  }

  private rebuildPlayerMesh(): void {
    if (this.playerCar) {
      this.scene.remove(this.playerCar);
    }
    const def = VEHICLE_BY_ID[this.vehicleId];
    const built = buildVehicleMesh(def.id, def.primaryHex, def.accentHex, true);
    this.playerCar = built.group;
    this.playerWheels = built.wheels;
    this.boostFlames = built.boostFlames;
    this.brakeLights = built.brakeLights;
    this.scene.add(this.playerCar);
    this.syncCarTransforms(0);
    // 异步无缝升级为高精度 .glb 实车模型（法拉利 458 / 运动跑车）
    upgradeVehicleWithGLB(built, def.id, def.primaryHex, def.accentHex).catch(() => {});
  }

  private buildRacers(): void {
    this.rebuildPlayerMesh();

    const rivalConfigs: {
      name: string;
      vehicle: VehicleId;
      primary: number;
      accent: number;
      lane: number;
      startS: number;
      speed: number;
    }[] = [
      { name: '赤焰 F1 车手', vehicle: 'f1', primary: 0xe11d48, accent: 0xff2a85, lane: -5.2, startS: 26, speed: 58 },
      { name: '紫电光轮手', vehicle: 'cyberbike', primary: 0x9333ea, accent: 0xc084fc, lane: 5.2, startS: 52, speed: 60.5 },
      { name: '鎏金肌肉王', vehicle: 'muscle', primary: 0xd97706, accent: 0xfbbf24, lane: 0, startS: 78, speed: 63 },
      { name: '翡翠重装猎手', vehicle: 'armored_suv', primary: 0x059669, accent: 0x34d399, lane: -5.2, startS: 108, speed: 65 },
      { name: '暗夜冠军超跑', vehicle: 'supercar', primary: 0xf8fafc, accent: 0x38bdf8, lane: 5.2, startS: 142, speed: 68.5 },
    ];

    this.rivals = rivalConfigs.map((cfg, idx) => {
      const m = buildVehicleMesh(cfg.vehicle, cfg.primary, cfg.accent, false);
      this.scene.add(m.group);
      upgradeVehicleWithGLB(m, cfg.vehicle, cfg.primary, cfg.accent).catch(() => {});
      return {
        id: idx,
        name: cfg.name,
        mesh: m.group,
        wheels: m.wheels,
        s: cfg.startS,
        laneX: cfg.lane,
        targetLaneX: cfg.lane,
        speed: cfg.speed * 0.6,
        baseSpeed: cfg.speed,
        laneTimer: 2 + idx * 0.8,
        passedNearMissCooldown: 0,
      };
    });

    this.syncCarTransforms(0);
  }

  public setVehicle(id: VehicleId): void {
    if (this.vehicleId === id) return;
    this.vehicleId = id;
    this.rebuildPlayerMesh();
    this.emitHud();
  }

  private bindEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('resize', this.handleResize);
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }
    this.keys.add(code);
    if (code === 'Escape' && (this.phase === 'racing' || this.phase === 'paused')) {
      this.togglePause();
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private handleResize = (): void => {
    if (!this.container || this.disposed) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.postFx.resize(w, h);
  };

  public setTouchControl(
    control: 'left' | 'right' | 'accel' | 'brake' | 'boost',
    active: boolean,
  ): void {
    this.touchControls[control] = active;
  }

  public startRace(): void {
    this.audio.start();
    this.resetState();
    this.phase = 'racing';
    const def = VEHICLE_BY_ID[this.vehicleId];
    this.triggerCallout(`${def.name} 已发车！超越 5 名对手夺冠！`);
    this.emitHud();
  }

  public togglePause(): void {
    if (this.phase === 'racing') {
      this.phase = 'paused';
      this.emitHud();
    } else if (this.phase === 'paused') {
      this.phase = 'racing';
      this.lastTime = performance.now();
      this.emitHud();
    }
  }

  public toggleMute(): boolean {
    const next = !this.audio.isMuted();
    this.audio.setMuted(next);
    return next;
  }

  private resetState(): void {
    this.playerS = 0;
    this.playerLaneX = 0;
    this.playerSpeed = 0;
    this.lateralVel = 0;
    this.nitro = 65;
    this.elapsedSec = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.bestSpeedKmh = 0;
    this.nearMissCount = 0;
    this.shakeIntensity = 0;
    this.lastLap = 1;

    const startOffsets = [26, 52, 78, 108, 142];
    const startLanes = [-5.2, 5.2, 0, -5.2, 5.2];
    this.rivals.forEach((r, i) => {
      r.s = startOffsets[i];
      r.laneX = startLanes[i];
      r.targetLaneX = startLanes[i];
      r.speed = r.baseSpeed * 0.55;
      r.passedNearMissCooldown = 0;
    });
    this.syncCarTransforms(0);
  }

  private triggerCallout(text: string): void {
    this.calloutText = text;
    this.calloutTime = 1.9;
  }

  private spawnSparks(origin: THREE.Vector3, colorHex: number, count = 16): void {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.sparkGeo, mat);
      m.position.copy(origin);
      this.scene.add(m);
      this.sparks.push({
        mesh: m,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 18,
          3 + Math.random() * 10,
          (Math.random() - 0.5) * 18,
        ),
        life: 0.45 + Math.random() * 0.3,
      });
    }
  }

  private computeRank(): number {
    let rank = 1;
    for (const r of this.rivals) {
      if (r.s > this.playerS) rank++;
    }
    return rank;
  }

  private syncCarTransforms(steerVisual: number): void {
    const pFrame = sampleTrackFrame(this.playerS);
    const pPos = pFrame.pos.clone().addScaledVector(pFrame.right, this.playerLaneX);
    this.playerCar.position.copy(pPos);

    const basis = new THREE.Matrix4().makeBasis(pFrame.right, pFrame.up, pFrame.tangent);
    this.playerCar.quaternion.setFromRotationMatrix(basis);
    this.playerCar.rotateY(-steerVisual * 0.14);
    // 机车压弯倾角更大
    this.playerCar.rotateZ(steerVisual * (this.vehicleId === 'cyberbike' ? 0.24 : 0.08));

    if (this.playerWheels.length >= 2) {
      this.playerWheels[0].rotation.y = -steerVisual * 0.35;
      this.playerWheels[1].rotation.y = -steerVisual * 0.35;
    }

    for (const r of this.rivals) {
      const rf = sampleTrackFrame(r.s);
      r.mesh.position.copy(rf.pos).addScaledVector(rf.right, r.laneX);
      const rBasis = new THREE.Matrix4().makeBasis(rf.right, rf.up, rf.tangent);
      r.mesh.quaternion.setFromRotationMatrix(rBasis);
    }
  }

  private loop = (now: number): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);

    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    if (this.phase === 'racing') {
      this.stepSimulation(dt);
    } else if (this.phase === 'ready') {
      const t = now * 0.0005;
      const f = sampleTrackFrame(0);
      this.camera.position.set(
        f.pos.x + Math.cos(t) * 8.5,
        f.pos.y + 3.2,
        f.pos.z + Math.sin(t) * 8.5,
      );
      this.camera.lookAt(f.pos.x, f.pos.y + 0.9, f.pos.z);
    }

    for (const m of this.envMixers) m.update(dt);
    const speedRatio = this.phase === 'racing' ? THREE.MathUtils.clamp((this.playerSpeed - 55) / 45, 0, 1) : 0;
    for (let i = 0; i < this.speedLineMats.length; i++) {
      this.speedLineMats[i].opacity = speedRatio * 0.55;
      const child = this.speedLinesGroup.children[i];
      child.position.z += dt * (28 + speedRatio * 45);
      if (child.position.z > -1.5) child.position.z = -11;
    }
    this.updateSparks(dt);
    this.postFx.render();

    this.hudThrottle += dt;
    if (this.hudThrottle >= 0.06) {
      this.hudThrottle = 0;
      this.emitHud();
    }
  };

  private stepSimulation(dt: number): void {
    this.elapsedSec += dt;
    const def = VEHICLE_BY_ID[this.vehicleId];

    const accel = this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.touchControls.accel;
    const brake = this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.touchControls.brake;
    const left = this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.touchControls.left;
    const right = this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.touchControls.right;
    const wantBoost =
      this.keys.has('Space') ||
      this.keys.has('ShiftLeft') ||
      this.keys.has('ShiftRight') ||
      this.touchControls.boost;

    const isBoosting = wantBoost && this.nitro > 2 && this.playerSpeed > 12;
    const maxSpeed = isBoosting ? def.boostSpeed : def.maxSpeed;

    if (isBoosting) {
      this.nitro = Math.max(0, this.nitro - 26 * dt);
      this.playerSpeed += (def.accel + 22) * dt;
    } else {
      this.nitro = Math.min(100, this.nitro + 4.5 * dt);
    }

    if (accel) {
      this.playerSpeed += def.accel * dt;
    } else if (brake) {
      this.playerSpeed -= 54 * dt;
    } else {
      this.playerSpeed -= 14 * dt;
    }

    this.playerSpeed = THREE.MathUtils.clamp(this.playerSpeed, 0, maxSpeed);

    const steerInput = (right ? 1 : 0) - (left ? 1 : 0);
    const speedFactor = Math.min(1, this.playerSpeed / 22);
    const targetLatVel = steerInput * def.handling * speedFactor;
    this.lateralVel = THREE.MathUtils.lerp(this.lateralVel, targetLatVel, Math.min(1, dt * 8.5));
    this.playerLaneX += this.lateralVel * dt;

    const maxLane = ROAD_HALF_WIDTH - (this.vehicleId === 'cyberbike' ? 1.0 : 1.5);
    if (Math.abs(this.playerLaneX) > maxLane) {
      this.playerLaneX = Math.sign(this.playerLaneX) * maxLane;
      this.playerSpeed *= 0.96;
      this.shakeIntensity = Math.max(this.shakeIntensity, 0.22);
    }

    this.playerS += this.playerSpeed * dt;
    const speedKmh = Math.round(this.playerSpeed * 3.6);
    if (speedKmh > this.bestSpeedKmh) this.bestSpeedKmh = speedKmh;

    for (const f of this.boostFlames) {
      f.visible = isBoosting;
      if (isBoosting) f.scale.set(1, 1, 0.85 + Math.random() * 0.5);
    }
    for (const b of this.brakeLights) {
      (b.material as THREE.MeshStandardMaterial).emissiveIntensity = brake ? 5.5 : 2.0;
    }
    for (const w of this.playerWheels) {
      w.rotation.x += this.playerSpeed * dt * 2.2;
    }

    const playerModS = ((this.playerS % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH;
    for (const pad of this.boostPads) {
      if (pad.cooldown > 0) pad.cooldown -= dt;
      if (
        pad.cooldown <= 0 &&
        Math.abs(playerModS - pad.s) < 5.5 &&
        Math.abs(this.playerLaneX - pad.laneX) < 2.6
      ) {
        pad.cooldown = 1.6;
        this.nitro = Math.min(100, this.nitro + 28);
        this.playerSpeed = Math.min(def.boostSpeed, this.playerSpeed + 22);
        this.audio.playBoostPad();
        this.triggerCallout('霓虹加速带！氮气 +28%');
      }
    }

    const hitHalfWidth = this.vehicleId === 'cyberbike' ? 1.45 : 1.95;

    for (const r of this.rivals) {
      r.laneTimer -= dt;
      if (r.laneTimer <= 0) {
        r.laneTimer = 2.5 + Math.random() * 3.2;
        const lanes = [-5.4, 0, 5.4];
        r.targetLaneX = lanes[Math.floor(Math.random() * lanes.length)];
      }
      r.laneX = THREE.MathUtils.lerp(r.laneX, r.targetLaneX, Math.min(1, dt * 2.4));

      const gap = this.playerS - r.s;
      let targetSpeed = r.baseSpeed;
      if (gap > 140) targetSpeed += 7.5;
      else if (gap < -180) targetSpeed -= 6.5;
      r.speed = THREE.MathUtils.lerp(r.speed, targetSpeed, Math.min(1, dt * 2.2));
      r.s += r.speed * dt;
      for (const w of r.wheels) w.rotation.x += r.speed * dt * 2.2;

      if (r.passedNearMissCooldown > 0) r.passedNearMissCooldown -= dt;

      const ds = Math.abs(this.playerS - r.s);
      const dx = Math.abs(this.playerLaneX - r.laneX);

      if (ds < 4.4 && dx < hitHalfWidth) {
        this.playerSpeed = Math.max(16, this.playerSpeed * def.crashResist);
        const pushDir = this.playerLaneX >= r.laneX ? 1 : -1;
        this.playerLaneX = THREE.MathUtils.clamp(this.playerLaneX + pushDir * 1.4, -maxLane, maxLane);
        this.combo = 0;
        this.shakeIntensity = 0.72;
        this.audio.playCollision();
        this.spawnSparks(this.playerCar.position.clone().add(new THREE.Vector3(0, 0.8, 0)), 0xffaa00, 18);
        this.triggerCallout(
          def.id === 'armored_suv'
            ? `泰坦装甲硬撞 ${r.name}！稳如泰山`
            : `与 ${r.name} 发生剐蹭！车速骤降`,
        );
      } else if (
        r.passedNearMissCooldown <= 0 &&
        ds < 5.5 &&
        dx >= hitHalfWidth &&
        dx < 4.4 &&
        this.playerSpeed > 42
      ) {
        r.passedNearMissCooldown = 2.0;
        this.combo += 1;
        this.comboTimer = 4.0;
        this.nearMissCount += 1;
        this.nitro = Math.min(100, this.nitro + 18);
        this.audio.playNearMiss();
        this.triggerCallout(`极限擦车 ×${this.combo}！氮气 +18%`);
      }
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
    if (this.calloutTime > 0) {
      this.calloutTime = Math.max(0, this.calloutTime - dt);
    }

    const currentLap = Math.floor(this.playerS / TRACK_LENGTH) + 1;
    if (currentLap > this.lastLap) {
      this.lastLap = currentLap;
      if (currentLap > TOTAL_LAPS) {
        this.phase = 'finished';
        this.audio.playLapChime(true);
        this.triggerCallout(`冲线完赛！最终排名第 ${this.computeRank()} 名`);
        this.emitHud();
      } else {
        this.audio.playLapChime(false);
        this.triggerCallout(
          currentLap === TOTAL_LAPS ? '最后一圈！全力冲刺！' : `第 ${currentLap} / ${TOTAL_LAPS} 圈`,
        );
      }
    }

    this.syncCarTransforms(steerInput);

    const pFrame = sampleTrackFrame(this.playerS);
    const camTargetPos = pFrame.pos
      .clone()
      .addScaledVector(pFrame.right, this.playerLaneX * 0.82)
      .addScaledVector(pFrame.tangent, -9.8 - (isBoosting ? 1.4 : 0))
      .addScaledVector(pFrame.up, 4.1);

    if (this.shakeIntensity > 0) {
      camTargetPos.x += (Math.random() - 0.5) * this.shakeIntensity;
      camTargetPos.y += (Math.random() - 0.5) * this.shakeIntensity * 0.6;
      this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 2.2);
    }

    this.camera.position.lerp(camTargetPos, Math.min(1, dt * 10));
    const lookTarget = pFrame.pos
      .clone()
      .addScaledVector(pFrame.right, this.playerLaneX * 0.65)
      .addScaledVector(pFrame.tangent, 18)
      .addScaledVector(pFrame.up, 1.4);
    this.camera.lookAt(lookTarget);

    const targetFov = isBoosting ? 84 : 66 + (this.playerSpeed / def.maxSpeed) * 9;
    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, Math.min(1, dt * 6));
    this.camera.updateProjectionMatrix();

    this.audio.updateEngine(speedKmh, isBoosting, false);
  }

  private updateSparks(dt: number): void {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life -= dt;
      if (sp.life <= 0) {
        this.scene.remove(sp.mesh);
        this.sparks.splice(i, 1);
      } else {
        sp.vel.y -= 24 * dt;
        sp.mesh.position.addScaledVector(sp.vel, dt);
        sp.mesh.scale.setScalar(sp.life * 1.5);
      }
    }
  }

  private emitHud(): void {
    const lap = Math.min(TOTAL_LAPS, Math.floor(this.playerS / TRACK_LENGTH) + 1);
    const lapProgress = (((this.playerS % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH) / TRACK_LENGTH;
    const wantBoost =
      this.keys.has('Space') ||
      this.keys.has('ShiftLeft') ||
      this.keys.has('ShiftRight') ||
      this.touchControls.boost;

    this.onHudUpdate({
      phase: this.phase,
      vehicleId: this.vehicleId,
      speedKmh: Math.round(this.playerSpeed * 3.6),
      nitro: Math.round(this.nitro),
      isBoosting: this.phase === 'racing' && wantBoost && this.nitro > 2 && this.playerSpeed > 12,
      lap,
      totalLaps: TOTAL_LAPS,
      rank: this.computeRank(),
      totalRacers: this.rivals.length + 1,
      elapsedSec: this.elapsedSec,
      lapProgress,
      combo: this.combo,
      calloutText: this.calloutTime > 0 ? this.calloutText : '',
      calloutTime: this.calloutTime,
      bestSpeedKmh: this.bestSpeedKmh,
      nearMissCount: this.nearMissCount,
    });
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('resize', this.handleResize);
    this.audio.dispose();
    this.postFx.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
