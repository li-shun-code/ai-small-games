import * as THREE from 'three';
import { RacingAudio } from './audio';

export interface RacingHudState {
  phase: 'ready' | 'racing' | 'paused' | 'finished';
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
  s: number; // 沿赛道累计距离（米）
  laneX: number; // 横向偏移（米）
  targetLaneX: number;
  speed: number; // m/s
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

const TRACK_LENGTH = 1600; // 单圈 1600 米
const TOTAL_LAPS = 3;
const ROAD_HALF_WIDTH = 9.2;

/**
 * 参数化闭合 3D 赛道中心线（带弯道与起伏坡度）
 * 因为以 2π 周期闭合，单圈终点与起点完全无缝衔接。
 */
function sampleTrackCenter(s: number): THREE.Vector3 {
  const u = ((s % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH;
  const theta = (u / TRACK_LENGTH) * Math.PI * 2;
  // 赛道展平为近似椭圆 + S 弯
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

  // 沥青颗粒质感
  for (let i = 0; i < 3600; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 22 + Math.floor(Math.random() * 26);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 8})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // 两侧霓虹边线
  ctx.fillStyle = '#00f0ff';
  ctx.fillRect(10, 0, 8, 512);
  ctx.fillStyle = '#ff2a85';
  ctx.fillRect(494, 0, 8, 512);

  // 三车道虚线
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
      ctx.fillStyle = ((x / size + y / size) % 2 === 0) ? '#ffffff' : '#111827';
      ctx.fillRect(x, y, size, size);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function buildSupercarMesh(primaryHex: number, accentHex: number, isPlayer: boolean): {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  boostFlames: THREE.Mesh[];
  brakeLights: THREE.Mesh[];
} {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: primaryHex,
    metalness: 0.72,
    roughness: 0.22,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.5,
    roughness: 0.4,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.9,
    roughness: 0.08,
    emissive: accentHex,
    emissiveIntensity: 0.15,
  });
  const neonMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 2.2,
  });

  // 底盘
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.52, 4.7), bodyMat);
  chassis.position.set(0, 0.52, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  group.add(chassis);

  // 车头楔形
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.34, 1.3), bodyMat);
  nose.position.set(0, 0.44, 2.35);
  nose.rotation.x = 0.14;
  nose.castShadow = true;
  group.add(nose);

  // 座舱玻璃罩
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.52, 2.15), glassMat);
  cabin.position.set(0, 0.96, -0.15);
  cabin.castShadow = true;
  group.add(cabin);

  // 尾翼
  const wing = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.08, 0.46), darkMat);
  wing.position.set(0, 1.15, -2.15);
  group.add(wing);
  const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.22), darkMat);
  strutL.position.set(-0.7, 0.92, -2.12);
  const strutR = strutL.clone();
  strutR.position.x = 0.7;
  group.add(strutL, strutR);

  // 侧裙霓虹灯带
  const stripL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 3.6), neonMat);
  stripL.position.set(-1.09, 0.34, 0);
  const stripR = stripL.clone();
  stripR.position.x = 1.09;
  group.add(stripL, stripR);

  // 车头大灯
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe0f2fe,
    emissiveIntensity: 3.0,
  });
  const headL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.12), headMat);
  headL.position.set(-0.68, 0.54, 2.95);
  const headR = headL.clone();
  headR.position.x = 0.68;
  group.add(headL, headR);

  // 尾灯
  const brakeLights: THREE.Mesh[] = [];
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xff2244,
    emissive: 0xff1133,
    emissiveIntensity: 2.2,
  });
  const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.12), tailMat);
  tailL.position.set(-0.65, 0.62, -2.38);
  const tailR = tailL.clone();
  tailR.position.x = 0.65;
  group.add(tailL, tailR);
  brakeLights.push(tailL, tailR);

  // 车轮
  const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.32, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0b0f19, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.9,
  });

  const wheelPositions: [number, number, number][] = [
    [-1.08, 0.38, 1.48],
    [1.08, 0.38, 1.48],
    [-1.08, 0.38, -1.42],
    [1.08, 0.38, -1.42],
  ];
  const wheels: THREE.Mesh[] = [];
  for (const [wx, wy, wz] of wheelPositions) {
    const w = new THREE.Mesh(wheelGeo, tireMat);
    w.position.set(wx, wy, wz);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.34, 12).rotateZ(Math.PI / 2), rimMat);
    w.add(rim);
    group.add(w);
    wheels.push(w);
  }

  // 玩家氮气双尾焰
  const boostFlames: THREE.Mesh[] = [];
  if (isPlayer) {
    const flameGeo = new THREE.ConeGeometry(0.2, 1.4, 10);
    flameGeo.rotateX(-Math.PI / 2);
    const flameMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.88,
    });
    const flameL = new THREE.Mesh(flameGeo, flameMat);
    flameL.position.set(-0.42, 0.42, -3.05);
    flameL.visible = false;
    const flameR = flameL.clone();
    flameR.position.x = 0.42;
    flameR.visible = false;
    group.add(flameL, flameR);
    boostFlames.push(flameL, flameR);
  }

  return { group, wheels, boostFlames, brakeLights };
}

export class NeonRacingEngine {
  private container: HTMLElement;
  private onHudUpdate: (hud: RacingHudState) => void;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private audio = new RacingAudio();

  private playerCar!: THREE.Group;
  private playerWheels: THREE.Mesh[] = [];
  private boostFlames: THREE.Mesh[] = [];
  private brakeLights: THREE.Mesh[] = [];
  private rivals: RivalCar[] = [];
  private boostPads: BoostPad[] = [];
  private sparks: SparkParticle[] = [];
  private sparkGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);

  // 玩家物理状态
  private phase: RacingHudState['phase'] = 'ready';
  private playerS = 0;
  private playerLaneX = 0;
  private playerSpeed = 0; // m/s (1 m/s = 3.6 km/h)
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

  // 输入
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
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.setupLighting();
    this.buildWorld();
    this.buildRacers();
    this.bindEvents();

    this.lastTime = performance.now();
    this.emitHud();
    this.loop(this.lastTime);
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight(0x60a5fa, 0x1e1b4b, 0.9);
    this.scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xf8fafc, 1.35);
    dir.position.set(120, 180, 90);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    this.scene.add(dir);

    const magentaLight = new THREE.PointLight(0xff2a85, 3, 450);
    magentaLight.position.set(-180, 80, -120);
    this.scene.add(magentaLight);

    const cyanLight = new THREE.PointLight(0x00f0ff, 3, 450);
    cyanLight.position.set(180, 80, 120);
    this.scene.add(cyanLight);
  }

  private buildWorld(): void {
    // 地面网格基底
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(1800, 1800),
      new THREE.MeshStandardMaterial({ color: 0x050711, roughness: 0.95, metalness: 0.1 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -12;
    this.scene.add(ground);

    // 星空粒子
    const starPositions: number[] = [];
    for (let i = 0; i < 900; i++) {
      const r = 420 + Math.random() * 200;
      const a = Math.random() * Math.PI * 2;
      const y = 30 + Math.random() * 240;
      starPositions.push(Math.cos(a) * r, y, Math.sin(a) * r);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xbae6fd, size: 1.6, transparent: true, opacity: 0.85 }),
    );
    this.scene.add(stars);

    // 构筑闭合 3D 赛道网格（自定义 BufferGeometry 贴合弯道与起伏）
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
        roughness: 0.55,
        metalness: 0.25,
      }),
    );
    roadMesh.receiveShadow = true;
    this.scene.add(roadMesh);

    // 两侧半透明发光护栏
    const makeRail = (verts: number[], color: number) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      g.setIndex(indices);
      g.computeVertexNormals();
      const m = new THREE.Mesh(
        g,
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.9,
          transparent: true,
          opacity: 0.42,
          side: THREE.DoubleSide,
        }),
      );
      this.scene.add(m);
    };
    makeRail(leftWallPos, 0x00f0ff);
    makeRail(rightWallPos, 0xff2a85);

    // 起点 / 终点龙门拱桥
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

    // 沿途霓虹路灯与赛博摩天楼
    const poleGeo = new THREE.CylinderGeometry(0.18, 0.22, 10, 6);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 });
    const lampMatCyan = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const lampMatPink = new THREE.MeshBasicMaterial({ color: 0xff2a85 });
    const buildingMat = new THREE.MeshStandardMaterial({ color: 0x0b1120, roughness: 0.6, metalness: 0.4 });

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

        // 远景建筑剪影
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

    // 赛道氮气加速板（每圈 10 块）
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
  }

  private buildRacers(): void {
    // 玩家超跑：星曜青蓝
    const built = buildSupercarMesh(0x0ea5e9, 0x00f0ff, true);
    this.playerCar = built.group;
    this.playerWheels = built.wheels;
    this.boostFlames = built.boostFlames;
    this.brakeLights = built.brakeLights;
    this.scene.add(this.playerCar);

    // 5 辆 AI 对手车
    const rivalConfigs = [
      { name: '赤焰幻影', primary: 0xe11d48, accent: 0xff2a85, lane: -5.2, startS: 26, speed: 56 },
      { name: '紫电幽灵', primary: 0x9333ea, accent: 0xc084fc, lane: 5.2, startS: 52, speed: 59 },
      { name: '鎏金猎手', primary: 0xd97706, accent: 0xfbbf24, lane: 0, startS: 78, speed: 62 },
      { name: '翡翠疾风', primary: 0x059669, accent: 0x34d399, lane: -5.2, startS: 108, speed: 64.5 },
      { name: '暗夜冠军', primary: 0xf8fafc, accent: 0x38bdf8, lane: 5.2, startS: 142, speed: 67.5 },
    ];

    this.rivals = rivalConfigs.map((cfg, idx) => {
      const m = buildSupercarMesh(cfg.primary, cfg.accent, false);
      this.scene.add(m.group);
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
    this.triggerCallout('发车！超越全部 5 名对手夺冠！');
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
    // 过弯车身侧倾 + 漂移摆尾
    this.playerCar.rotateY(-steerVisual * 0.14);
    this.playerCar.rotateZ(steerVisual * 0.08);

    // 前轮转向视觉
    this.playerWheels[0].rotation.y = -steerVisual * 0.35;
    this.playerWheels[1].rotation.y = -steerVisual * 0.35;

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
      // 待机环绕展示视角
      const t = now * 0.00035;
      const f = sampleTrackFrame(0);
      this.camera.position.set(
        f.pos.x + Math.cos(t) * 14,
        f.pos.y + 5.5,
        f.pos.z + Math.sin(t) * 14,
      );
      this.camera.lookAt(f.pos.x, f.pos.y + 1.2, f.pos.z);
    }

    this.updateSparks(dt);
    this.renderer.render(this.scene, this.camera);

    this.hudThrottle += dt;
    if (this.hudThrottle >= 0.06) {
      this.hudThrottle = 0;
      this.emitHud();
    }
  };

  private stepSimulation(dt: number): void {
    this.elapsedSec += dt;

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
    const maxSpeed = isBoosting ? 106 : 78; // 381 km/h vs 280 km/h

    if (isBoosting) {
      this.nitro = Math.max(0, this.nitro - 26 * dt);
      this.playerSpeed += 58 * dt;
    } else {
      this.nitro = Math.min(100, this.nitro + 4.5 * dt);
    }

    if (accel) {
      this.playerSpeed += 34 * dt;
    } else if (brake) {
      this.playerSpeed -= 52 * dt;
    } else {
      this.playerSpeed -= 14 * dt;
    }

    this.playerSpeed = THREE.MathUtils.clamp(this.playerSpeed, 0, maxSpeed);

    // 转向物理
    const steerInput = (right ? 1 : 0) - (left ? 1 : 0);
    const speedFactor = Math.min(1, this.playerSpeed / 22);
    const targetLatVel = steerInput * 14.5 * speedFactor;
    this.lateralVel = THREE.MathUtils.lerp(this.lateralVel, targetLatVel, Math.min(1, dt * 8.5));
    this.playerLaneX += this.lateralVel * dt;

    // 护栏碰撞摩擦
    const maxLane = ROAD_HALF_WIDTH - 1.5;
    if (Math.abs(this.playerLaneX) > maxLane) {
      this.playerLaneX = Math.sign(this.playerLaneX) * maxLane;
      this.playerSpeed *= 0.96;
      this.shakeIntensity = Math.max(this.shakeIntensity, 0.22);
    }

    this.playerS += this.playerSpeed * dt;

    const speedKmh = Math.round(this.playerSpeed * 3.6);
    if (speedKmh > this.bestSpeedKmh) this.bestSpeedKmh = speedKmh;

    // 尾焰与刹车灯
    for (const f of this.boostFlames) {
      f.visible = isBoosting;
      if (isBoosting) {
        f.scale.set(1, 1, 0.85 + Math.random() * 0.5);
      }
    }
    for (const b of this.brakeLights) {
      (b.material as THREE.MeshStandardMaterial).emissiveIntensity = brake ? 5.5 : 2.0;
    }

    // 车轮滚动
    for (const w of this.playerWheels) {
      w.rotation.x += this.playerSpeed * dt * 2.2;
    }

    // 加速板检测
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
        this.playerSpeed = Math.min(106, this.playerSpeed + 22);
        this.audio.playBoostPad();
        this.triggerCallout('霓虹加速带！氮气 +28%');
      }
    }

    // 更新 AI 对手 + 碰撞 + 极限擦车判定
    for (const r of this.rivals) {
      r.laneTimer -= dt;
      if (r.laneTimer <= 0) {
        r.laneTimer = 2.5 + Math.random() * 3.2;
        const lanes = [-5.4, 0, 5.4];
        r.targetLaneX = lanes[Math.floor(Math.random() * lanes.length)];
      }
      r.laneX = THREE.MathUtils.lerp(r.laneX, r.targetLaneX, Math.min(1, dt * 2.4));

      // 轻微橡皮筋机制：保持比赛紧张感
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

      // 碰撞检测
      if (ds < 4.4 && dx < 1.95) {
        this.playerSpeed = Math.max(16, this.playerSpeed * 0.58);
        const pushDir = this.playerLaneX >= r.laneX ? 1 : -1;
        this.playerLaneX = THREE.MathUtils.clamp(this.playerLaneX + pushDir * 1.4, -maxLane, maxLane);
        this.combo = 0;
        this.shakeIntensity = 0.75;
        this.audio.playCollision();
        this.spawnSparks(this.playerCar.position.clone().add(new THREE.Vector3(0, 0.8, 0)), 0xffaa00, 18);
        this.triggerCallout(`与 ${r.name} 发生剐蹭！车速骤降`);
      } else if (
        r.passedNearMissCooldown <= 0 &&
        ds < 5.5 &&
        dx >= 1.95 &&
        dx < 4.2 &&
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

    // 圈数与完赛判定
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

    // 同步车辆位置与动态追尾相机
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

    const targetFov = isBoosting ? 83 : 66 + (this.playerSpeed / 78) * 9;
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
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
