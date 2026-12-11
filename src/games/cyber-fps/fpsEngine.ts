import * as THREE from 'three';
import { cloneNormalizedModel, loadCachedGLTF } from '@/core/gltfLoader';
import { createCyberSkyDome, setupEnvironmentAndBloom, type PostFxRig } from '@/core/postEffects';
import { FPSAudio } from './audio';
import { OPERATOR_BY_ID, type OperatorId } from './operators';
import { WEAPON_ORDER, WEAPONS, type WeaponId } from './weapons';

export interface RadarBlip {
  x: number;
  y: number;
  kind: 'trooper' | 'rusher' | 'heavy' | 'pickup';
}

export interface FPSHudState {
  phase: 'ready' | 'playing' | 'paused' | 'victory' | 'gameover';
  pointerLocked: boolean;
  operatorId: OperatorId;
  skillCooldown: number;
  skillActiveTimer: number;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  weaponId: WeaponId;
  magAmmo: number;
  reserveAmmo: number;
  reloading: boolean;
  isAds: boolean;
  wave: number;
  totalWaves: number;
  enemiesRemaining: number;
  score: number;
  kills: number;
  headshots: number;
  hitmarker: 'none' | 'body' | 'head';
  damageFlash: number;
  killFeed: string[];
  waveBanner: string;
  radarBlips: RadarBlip[];
  spreadPx: number;
}

interface ObstacleBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
}

type EnemyKind = 'trooper' | 'rusher' | 'heavy';

interface EnemyEntity {
  id: number;
  kind: EnemyKind;
  root: THREE.Group;
  bodyMesh: THREE.Mesh;
  headMesh: THREE.Mesh;
  hpBarFill: THREE.Mesh;
  hp: number;
  maxHp: number;
  speed: number;
  fireCooldown: number;
  strafeDir: number;
  strafeTimer: number;
  hitFlashTimer: number;
  mixer?: THREE.AnimationMixer;
  hasHiPoly?: boolean;
}

interface EnemyBullet {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  damage: number;
}

interface TracerBeam {
  line: THREE.Object3D;
  life: number;
}

interface ShockwaveRing {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  maxScale: number;
}

interface SparkParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
}

interface PickupItem {
  mesh: THREE.Group;
  kind: 'health' | 'ammo';
  pos: THREE.Vector3;
}

const ARENA_HALF = 28;
const PLAYER_EYE_HEIGHT = 1.72;
const PLAYER_RADIUS = 0.65;
const TOTAL_WAVES = 5;

function createAnimeFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#182238';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, 252, 252);

  ctx.strokeStyle = 'rgba(244, 114, 182, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(128, 0);
  ctx.lineTo(128, 256);
  ctx.moveTo(0, 128);
  ctx.lineTo(256, 128);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(20, 20);
  return tex;
}

export class CyberFPSEngine {
  private container: HTMLElement;
  private onHudUpdate: (hud: FPSHudState) => void;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private postFx!: PostFxRig;
  private audio = new FPSAudio();

  private obstacles: ObstacleBox[] = [];
  private wallMeshes: THREE.Object3D[] = [];
  private enemies: EnemyEntity[] = [];
  private enemyBullets: EnemyBullet[] = [];
  private tracers: TracerBeam[] = [];
  private sparks: SparkParticle[] = [];
  private shockwaves: ShockwaveRing[] = [];
  private pickups: PickupItem[] = [];
  private showcaseGroup = new THREE.Group();
  private showcaseHoloRing: THREE.Mesh | null = null;
  private ambientMotes: THREE.Points | null = null;
  private envMixers: THREE.AnimationMixer[] = [];
  private nextEnemyId = 1;

  // 第一人称武器模型
  private weaponRig = new THREE.Group();
  private weaponBodyGroup = new THREE.Group();
  private minigunBarrels: THREE.Group | null = null;
  private muzzleLight = new THREE.PointLight(0x38bdf8, 0, 8);
  private muzzleFlashMesh!: THREE.Mesh;
  private recoilOffset = 0;
  private walkBobPhase = 0;
  private muzzleFlashTimer = 0;

  // 玩家与二次元女特工状态
  private phase: FPSHudState['phase'] = 'ready';
  private pointerLocked = false;
  private operatorId: OperatorId = 'ayane';
  private skillCooldown = 0;
  private skillActiveTimer = 0;

  private yaw = 0;
  private pitch = 0;
  private playerPos = new THREE.Vector3(0, PLAYER_EYE_HEIGHT, 20);
  private verticalVel = 0;
  private onGround = true;

  private hp = 100;
  private maxHp = 100;
  private shield = 60;
  private maxShield = 60;
  private shieldRegenDelay = 0;

  private weaponId: WeaponId = 'rifle';
  private magAmmo: Record<WeaponId, number> = {
    rifle: 32,
    smg: 42,
    shotgun: 8,
    sniper: 6,
    minigun: 80,
    launcher: 4,
  };
  private reserveAmmo: Record<WeaponId, number> = {
    rifle: 192,
    smg: 252,
    shotgun: 56,
    sniper: 36,
    minigun: 320,
    launcher: 20,
  };
  private fireCooldown = 0;
  private reloadTimer = 0;
  private isFiring = false;
  private isAds = false;

  // 波次与反馈
  private wave = 1;
  private waveDelayTimer = 0;
  private waveBanner = '';
  private waveBannerTimer = 0;
  private score = 0;
  private kills = 0;
  private headshots = 0;
  private hitmarker: 'none' | 'body' | 'head' = 'none';
  private hitmarkerTimer = 0;
  private damageFlash = 0;
  private killFeed: string[] = [];

  private keys = new Set<string>();
  private raycaster = new THREE.Raycaster();
  private sparkGeo = new THREE.BoxGeometry(0.12, 0.12, 0.12);

  private rafId = 0;
  private lastTime = 0;
  private hudThrottle = 0;
  private disposed = false;

  constructor(container: HTMLElement, onHudUpdate: (hud: FPSHudState) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;

    // 明亮通透的二次元科幻夜空色调
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0f172a);
    this.scene.fog = new THREE.FogExp2(0x131d36, 0.013);

    this.camera = new THREE.PerspectiveCamera(
      75,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      220,
    );
    this.camera.rotation.order = 'YXZ';
    this.scene.add(this.camera);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.postFx = setupEnvironmentAndBloom(
      this.renderer,
      this.scene,
      this.camera,
      container.clientWidth,
      container.clientHeight,
      { envIntensity: 0.72, bloomStrength: 0.46, bloomRadius: 0.42, bloomThreshold: 0.76 },
    );

    this.setupLighting();
    this.buildArena();
    this.buildReadyShowcase();
    this.buildWeaponViewmodel();
    this.bindEvents();

    this.lastTime = performance.now();
    this.emitHud();
    this.loop(this.lastTime);
  }

  private setupLighting(): void {
    this.scene.add(new THREE.HemisphereLight(0xbae6fd, 0x312e81, 1.05));

    const sun = new THREE.DirectionalLight(0xffffff, 1.25);
    sun.position.set(18, 36, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -35;
    sun.shadow.camera.right = 35;
    sun.shadow.camera.top = 35;
    sun.shadow.camera.bottom = -35;
    this.scene.add(sun);

    const p1 = new THREE.PointLight(0x38bdf8, 2.5, 45);
    p1.position.set(-16, 8, -16);
    const p2 = new THREE.PointLight(0xf472b6, 2.5, 45);
    p2.position.set(16, 8, 16);
    this.scene.add(p1, p2);
  }

  private buildReadyShowcase(): void {
    this.showcaseGroup.position.set(0, 0, 16);
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.35, 1.55, 0.18, 32),
      new THREE.MeshToonMaterial({ color: 0x1e293b }),
    );
    pedestal.position.y = 0.09;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.42, 0.045, 12, 48).rotateX(Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xf472b6 }),
    );
    ring.position.y = 0.19;
    const innerHolo = new THREE.Mesh(
      new THREE.RingGeometry(0.92, 1.18, 6).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72, side: THREE.DoubleSide }),
    );
    innerHolo.position.y = 0.21;
    this.showcaseHoloRing = innerHolo;
    const keyLight = new THREE.PointLight(0xfff1f2, 3.6, 14);
    keyLight.position.set(1.8, 3.2, 2.6);
    const rimLight = new THREE.PointLight(0x38bdf8, 3.2, 12);
    rimLight.position.set(-2.0, 2.4, -2.0);
    this.showcaseGroup.add(pedestal, ring, innerHolo, keyLight, rimLight);
    this.scene.add(this.showcaseGroup);

    loadCachedGLTF('./assets/models/anime_valkyrie.vrm').then((gltf) => {
      if (!gltf || this.disposed) return;
      const model = cloneNormalizedModel(gltf, {
        targetHeight: 2.35,
        rotateY: 0,
        doubleSide: true,
      });
      model.position.y = 0.18;
      this.showcaseGroup.add(model);
    });
  }

  private createSciFiPanelTexture(baseHex: string, accentHex: string): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 3;
    ctx.strokeRect(6, 6, 244, 244);
    ctx.strokeRect(24, 24, 208, 100);
    ctx.strokeRect(24, 138, 208, 94);
    ctx.fillStyle = accentHex;
    ctx.globalAlpha = 0.72;
    ctx.fillRect(36, 126, 184, 5);
    ctx.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private buildArena(): void {
    this.scene.add(createCyberSkyDome('#070b1e', '#17153b', '#3b1558', 200));

    // 飘浮二次元星光粒子氛围
    const motePositions: number[] = [];
    for (let i = 0; i < 320; i++) {
      motePositions.push(
        (Math.random() - 0.5) * 64,
        1.2 + Math.random() * 14,
        (Math.random() - 0.5) * 64,
      );
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.Float32BufferAttribute(motePositions, 3));
    this.ambientMotes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({ color: 0xf9a8d4, size: 0.22, transparent: true, opacity: 0.78 }),
    );
    this.scene.add(this.ambientMotes);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(ARENA_HALF * 2, ARENA_HALF * 2),
      new THREE.MeshStandardMaterial({ map: createAnimeFloorTexture(), roughness: 0.35, metalness: 0.32 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);
    this.wallMeshes.push(floor);

    const wallTex = this.createSciFiPanelTexture('#172236', '#38bdf8');
    wallTex.repeat.set(8, 2);
    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.45, metalness: 0.4 });
    const neonCyan = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const neonPink = new THREE.MeshBasicMaterial({ color: 0xf472b6 });

    const wallDefs: [number, number, number, number, number][] = [
      [0, -ARENA_HALF, ARENA_HALF * 2, 7.5, 1.2],
      [0, ARENA_HALF, ARENA_HALF * 2, 7.5, 1.2],
      [-ARENA_HALF, 0, 1.2, 7.5, ARENA_HALF * 2],
      [ARENA_HALF, 0, 1.2, 7.5, ARENA_HALF * 2],
    ];
    wallDefs.forEach(([x, z, w, h, d], idx) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      m.position.set(x, h / 2, z);
      m.receiveShadow = true;
      this.scene.add(m);
      this.wallMeshes.push(m);

      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(w > d ? w : 0.25, 0.22, d > w ? d : 0.25),
        idx % 2 === 0 ? neonCyan : neonPink,
      );
      trim.position.set(x, 3.6, z + (z < 0 ? 0.65 : z > 0 ? -0.65 : 0));
      if (w < d) trim.position.x = x + (x < 0 ? 0.65 : -0.65);
      this.scene.add(trim);
    });

    const coverTex = this.createSciFiPanelTexture('#22324c', '#f472b6');
    const coverMat = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.4, metalness: 0.38 });
    const coverSpecs: [number, number, number, number, number, boolean][] = [
      [0, 0, 5.2, 3.6, 5.2, true],
      [-14, -14, 3.2, 6.5, 3.2, false],
      [14, -14, 3.2, 6.5, 3.2, false],
      [-14, 14, 3.2, 6.5, 3.2, false],
      [14, 14, 3.2, 6.5, 3.2, false],
      [-9, 0, 1.8, 1.85, 6.5, true],
      [9, 0, 1.8, 1.85, 6.5, true],
      [0, -11, 7.0, 1.85, 1.8, true],
      [0, 11, 7.0, 1.85, 1.8, true],
      [-19, 4, 3.4, 2.3, 2.4, false],
      [19, -4, 3.4, 2.3, 2.4, false],
      [-6, -20, 4.2, 2.1, 2.0, true],
      [6, 20, 4.2, 2.1, 2.0, true],
    ];

    for (const [cx, cz, w, h, d, cyanTrim] of coverSpecs) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), coverMat);
      box.position.set(cx, h / 2, cz);
      box.castShadow = true;
      box.receiveShadow = true;
      this.scene.add(box);
      this.wallMeshes.push(box);

      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.08, 0.12, d + 0.08),
        cyanTrim ? neonCyan : neonPink,
      );
      cap.position.set(cx, h + 0.06, cz);
      this.scene.add(cap);

      this.obstacles.push({
        minX: cx - w / 2,
        maxX: cx + w / 2,
        minZ: cz - d / 2,
        maxZ: cz + d / 2,
        height: h,
      });
    }

    this.loadMapEnvironmentModels();
  }

  /**
   * 异步挂载免费 3D 地图建筑与科幻反应堆核心（LittlestTokyo.glb / collision-world.glb / PrimaryIonDrive.glb）
   */
  private loadMapEnvironmentModels(): void {
    loadCachedGLTF('./assets/models/LittlestTokyo.glb').then((gltf) => {
      if (!gltf || this.disposed) return;
      const placements: [number, number, number][] = [
        [-48, -10, Math.PI / 2],
        [48, -10, -Math.PI / 2],
        [0, -52, 0],
      ];
      for (const [x, z, rotY] of placements) {
        const city = cloneNormalizedModel(gltf, { targetHeight: 34, rotateY: rotY });
        city.position.set(x, 0, z);
        this.scene.add(city);
        if (gltf.animations && gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(city);
          mixer.clipAction(gltf.animations[0]).play();
          this.envMixers.push(mixer);
        }
      }
    });

    loadCachedGLTF('./assets/models/collision-world.glb').then((gltf) => {
      if (!gltf || this.disposed) return;
      const wings: [number, number, number][] = [
        [-42, 26, Math.PI / 4],
        [42, 26, -Math.PI / 4],
      ];
      for (const [x, z, rotY] of wings) {
        const citadel = cloneNormalizedModel(gltf, { targetHeight: 18, rotateY: rotY });
        citadel.position.set(x, 0, z);
        this.scene.add(citadel);
      }
    });

    loadCachedGLTF('./assets/models/PrimaryIonDrive.glb').then((gltf) => {
      if (!gltf || this.disposed) return;
      const core = cloneNormalizedModel(gltf, { targetHeight: 3.6, rotateY: 0 });
      core.position.set(0, 3.7, 0);
      this.scene.add(core);
      if (gltf.animations && gltf.animations.length > 0) {
        const mixer = new THREE.AnimationMixer(core);
        mixer.clipAction(gltf.animations[0]).play();
        this.envMixers.push(mixer);
      }
    });
  }

  private buildWeaponViewmodel(): void {
    this.weaponRig.position.set(0.28, -0.25, -0.52);
    this.weaponRig.add(this.weaponBodyGroup);

    const flashMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.92,
    });
    this.muzzleFlashMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), flashMat);
    this.muzzleFlashMesh.position.set(0, 0.03, -0.72);
    this.muzzleFlashMesh.visible = false;
    this.weaponRig.add(this.muzzleFlashMesh);

    this.muzzleLight.position.set(0, 0.05, -0.78);
    this.weaponRig.add(this.muzzleLight);

    this.camera.add(this.weaponRig);
    this.rebuildWeaponMesh();
  }

  /**
   * 精细化 6 类二次元科幻枪械第一人称建模
   */
  private rebuildWeaponMesh(): void {
    while (this.weaponBodyGroup.children.length > 0) {
      this.weaponBodyGroup.remove(this.weaponBodyGroup.children[0]);
    }
    this.minigunBarrels = null;

    const def = WEAPONS[this.weaponId];
    const whiteMat = new THREE.MeshToonMaterial({ color: 0xe2e8f0 });
    const darkMat = new THREE.MeshToonMaterial({ color: 0x1e293b });
    const accentMat = new THREE.MeshBasicMaterial({ color: def.accentHex });

    if (this.weaponId === 'minigun') {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.36, 12).rotateX(Math.PI / 2), darkMat);
      body.position.set(0, -0.02, -0.1);
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.14, 12), whiteMat);
      drum.position.set(-0.08, -0.08, -0.08);
      this.weaponBodyGroup.add(body, drum);

      const barrels = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.56, 8).rotateX(Math.PI / 2), whiteMat);
        b.position.set(Math.cos(a) * 0.048, Math.sin(a) * 0.048, -0.45);
        barrels.add(b);
      }
      const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.012, 8, 16), accentMat);
      clamp.position.set(0, 0, -0.62);
      barrels.add(clamp);
      this.minigunBarrels = barrels;
      this.weaponBodyGroup.add(barrels);
    } else if (this.weaponId === 'launcher') {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.55, 14).rotateX(Math.PI / 2), whiteMat);
      tube.position.set(0, 0.03, -0.32);
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.16, 12).rotateX(Math.PI / 2), darkMat);
      drum.position.set(0, -0.02, -0.1);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.014, 8, 16), accentMat);
      ring.position.set(0, 0.03, -0.56);
      this.weaponBodyGroup.add(tube, drum, ring);
    } else {
      const length = this.weaponId === 'sniper' ? 0.96 : this.weaponId === 'smg' ? 0.48 : this.weaponId === 'shotgun' ? 0.64 : 0.72;
      const width = this.weaponId === 'shotgun' ? 0.125 : this.weaponId === 'smg' ? 0.075 : 0.092;

      const receiver = new THREE.Mesh(new THREE.BoxGeometry(width, 0.115, length * 0.6), whiteMat);
      receiver.position.set(0, 0, -0.1);
      const lower = new THREE.Mesh(new THREE.BoxGeometry(width * 0.85, 0.07, length * 0.42), darkMat);
      lower.position.set(0, -0.06, -0.06);
      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(width * 0.22, width * 0.25, length * 0.58, 10).rotateX(Math.PI / 2),
        darkMat,
      );
      barrel.position.set(0, 0.025, -length * 0.45);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(width * 0.34, 0.024, length * 0.54), accentMat);
      rail.position.set(0, 0.068, -0.18);
      const mag = new THREE.Mesh(new THREE.BoxGeometry(width * 0.55, 0.16, 0.065), darkMat);
      mag.position.set(0, -0.13, -0.16);
      mag.rotation.x = 0.22;

      this.weaponBodyGroup.add(receiver, lower, barrel, rail, mag);

      if (this.weaponId === 'sniper') {
        const scope = new THREE.Mesh(
          new THREE.CylinderGeometry(0.032, 0.032, 0.28, 12).rotateX(Math.PI / 2),
          darkMat,
        );
        scope.position.set(0, 0.115, -0.08);
        const lens = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.008, 8, 16), accentMat);
        lens.position.set(0, 0.115, -0.22);
        this.weaponBodyGroup.add(scope, lens);
      } else if (this.weaponId === 'shotgun') {
        const pump = new THREE.Mesh(new THREE.BoxGeometry(width * 1.08, 0.065, 0.22), accentMat);
        pump.position.set(0, -0.025, -0.34);
        this.weaponBodyGroup.add(pump);
      } else {
        // 全息瞄具
        const holo = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.048, 0.08), darkMat);
        holo.position.set(0, 0.095, -0.05);
        this.weaponBodyGroup.add(holo);
      }
    }

    this.muzzleLight.color.setHex(def.accentHex);
    (this.muzzleFlashMesh.material as THREE.MeshBasicMaterial).color.setHex(def.tracerColor);
  }

  private bindEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('mousemove', this.handleMouseMove);
    window.addEventListener('mousedown', this.handleMouseDown);
    window.addEventListener('mouseup', this.handleMouseUp);
    window.addEventListener('wheel', this.handleWheel, { passive: true });
    window.addEventListener('contextmenu', this.handleContextMenu);
    window.addEventListener('resize', this.handleResize);
    document.addEventListener('pointerlockchange', this.handlePointerLockChange);
  }

  private handleContextMenu = (e: MouseEvent): void => {
    if (this.phase === 'playing') e.preventDefault();
  };

  private handlePointerLockChange = (): void => {
    const locked = document.pointerLockElement === this.renderer.domElement;
    this.pointerLocked = locked;
    if (!locked && this.phase === 'playing') {
      this.isFiring = false;
      this.isAds = false;
      this.phase = 'paused';
      this.emitHud();
    }
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    this.keys.add(e.code);
    if (this.phase !== 'playing') return;

    if (e.code === 'Digit1') this.switchWeapon('rifle');
    else if (e.code === 'Digit2') this.switchWeapon('smg');
    else if (e.code === 'Digit3') this.switchWeapon('shotgun');
    else if (e.code === 'Digit4') this.switchWeapon('sniper');
    else if (e.code === 'Digit5') this.switchWeapon('minigun');
    else if (e.code === 'Digit6') this.switchWeapon('launcher');
    else if (e.code === 'KeyR') this.startReload();
    else if (e.code === 'KeyE') this.triggerOperatorSkill();
    else if (e.code === 'Space' && this.onGround) {
      e.preventDefault();
      this.verticalVel = 7.6;
      this.onGround = false;
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private handleMouseMove = (e: MouseEvent): void => {
    if (this.phase !== 'playing' || !this.pointerLocked) return;
    const sens = this.isAds ? 0.0012 : 0.0022;
    this.yaw -= e.movementX * sens;
    this.pitch = THREE.MathUtils.clamp(this.pitch - e.movementY * sens, -1.35, 1.35);
  };

  private handleMouseDown = (e: MouseEvent): void => {
    if (this.phase !== 'playing') return;
    if (!this.pointerLocked) {
      this.requestLock();
      return;
    }
    if (e.button === 0) {
      this.isFiring = true;
      this.tryShoot();
    } else if (e.button === 2) {
      this.isAds = true;
    }
  };

  private handleMouseUp = (e: MouseEvent): void => {
    if (e.button === 0) this.isFiring = false;
    else if (e.button === 2) this.isAds = false;
  };

  private handleWheel = (e: WheelEvent): void => {
    if (this.phase !== 'playing') return;
    const idx = WEAPON_ORDER.indexOf(this.weaponId);
    const next = WEAPON_ORDER[(idx + (e.deltaY > 0 ? 1 : -1) + WEAPON_ORDER.length) % WEAPON_ORDER.length];
    this.switchWeapon(next);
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

  public setOperator(id: OperatorId): void {
    this.operatorId = id;
    const op = OPERATOR_BY_ID[id];
    this.weaponId = op.defaultWeapon;
    this.rebuildWeaponMesh();
    this.emitHud();
  }

  public requestLock(): void {
    try {
      this.renderer.domElement.requestPointerLock();
    } catch {
      // ignore
    }
  }

  public startGame(): void {
    this.showcaseGroup.visible = false;
    this.clearDynamicEntities();
    const op = OPERATOR_BY_ID[this.operatorId];
    this.maxHp = op.maxHp;
    this.hp = op.maxHp;
    this.maxShield = op.maxShield;
    this.shield = op.maxShield;
    this.skillCooldown = 0;
    this.skillActiveTimer = 0;

    this.playerPos.set(0, PLAYER_EYE_HEIGHT, 20);
    this.yaw = 0;
    this.pitch = 0;
    this.verticalVel = 0;
    this.onGround = true;

    this.weaponId = op.defaultWeapon;
    this.magAmmo = { rifle: 32, smg: 42, shotgun: 8, sniper: 6, minigun: 80, launcher: 4 };
    this.reserveAmmo = { rifle: 192, smg: 252, shotgun: 56, sniper: 36, minigun: 320, launcher: 20 };
    this.reloadTimer = 0;
    this.fireCooldown = 0;
    this.isAds = false;
    this.isFiring = false;
    this.rebuildWeaponMesh();

    this.wave = 1;
    this.score = 0;
    this.kills = 0;
    this.headshots = 0;
    this.killFeed = [`✨ ${op.name} 已部署战场`];
    this.damageFlash = 0;
    this.phase = 'playing';

    this.spawnWave(1);
    this.requestLock();
    this.lastTime = performance.now();
    this.emitHud();
  }

  public resumeGame(): void {
    if (this.phase === 'paused') {
      this.phase = 'playing';
      this.lastTime = performance.now();
      this.requestLock();
      this.emitHud();
    }
  }

  public switchWeapon(id: WeaponId): void {
    if (this.weaponId === id) return;
    this.weaponId = id;
    this.reloadTimer = 0;
    this.fireCooldown = 0.16;
    this.rebuildWeaponMesh();
    this.emitHud();
  }

  public triggerOperatorSkill(): void {
    if (this.phase !== 'playing' || this.skillCooldown > 0) return;
    const op = OPERATOR_BY_ID[this.operatorId];
    this.skillCooldown = op.skillCooldownSec;
    this.skillActiveTimer = op.skillDurationSec;
    this.audio.playSkill();

    if (op.id === 'ayane') {
      this.killFeed = [`⚡ ${op.name}发动【${op.skillName}】无限弹匣+射速暴涨！`, ...this.killFeed].slice(0, 4);
    } else if (op.id === 'rei') {
      this.killFeed = [`❄️ ${op.name}发动【${op.skillName}】伤害+50% 零后坐力！`, ...this.killFeed].slice(0, 4);
    } else if (op.id === 'lilith') {
      this.shield = this.maxShield;
      this.audio.playExplosion();
      this.spawnSparks(this.playerPos.clone().setY(1.2), 0xfb923c, 28);
      const targets = [...this.enemies];
      let hitCount = 0;
      for (const e of targets) {
        if (e.root.position.distanceTo(this.playerPos) <= 13) {
          this.damageEnemy(e, 95, false, e.root.position.clone().setY(1.2));
          hitCount++;
        }
      }
      this.killFeed = [`🔥 ${op.name}发动【${op.skillName}】震伤 ${hitCount} 名敌军！`, ...this.killFeed].slice(0, 4);
    } else if (op.id === 'shion') {
      this.hp = Math.min(this.maxHp, this.hp + 60);
      this.shield = this.maxShield;
      for (const wId of WEAPON_ORDER) {
        this.reserveAmmo[wId] = Math.min(WEAPONS[wId].maxReserve, this.reserveAmmo[wId] + WEAPONS[wId].magSize * 2);
      }
      this.killFeed = [`💚 ${op.name}发动【${op.skillName}】生命护盾与弹药已补给！`, ...this.killFeed].slice(0, 4);
    }
    this.emitHud();
  }

  public toggleMute(): boolean {
    const next = !this.audio.isMuted();
    this.audio.setMuted(next);
    return next;
  }

  private clearDynamicEntities(): void {
    for (const e of this.enemies) this.scene.remove(e.root);
    for (const b of this.enemyBullets) this.scene.remove(b.mesh);
    for (const t of this.tracers) this.scene.remove(t.line);
    for (const s of this.sparks) this.scene.remove(s.mesh);
    for (const p of this.pickups) this.scene.remove(p.mesh);
    this.enemies = [];
    this.enemyBullets = [];
    this.tracers = [];
    this.sparks = [];
    this.pickups = [];
  }

  private spawnWave(waveNum: number): void {
    this.wave = waveNum;
    this.waveBanner = `第 ${waveNum} / ${TOTAL_WAVES} 波自律机娘军团来袭`;
    this.waveBannerTimer = 2.6;

    const count = 4 + waveNum * 2;
    const spawnPoints: [number, number][] = [
      [-22, -22], [22, -22], [0, -24], [-23, -4], [23, -4],
      [-22, 16], [22, 16], [-10, -23], [10, -23],
    ];

    for (let i = 0; i < count; i++) {
      let kind: EnemyKind = 'trooper';
      if (i % 3 === 0) kind = 'rusher';
      else if (i % 3 === 1) kind = 'heavy';
      else kind = 'trooper';

      const sp = spawnPoints[i % spawnPoints.length];
      this.spawnEnemy(kind, sp[0] + (Math.random() - 0.5) * 4, sp[1] + (Math.random() - 0.5) * 4);
    }
  }

  /**
   * 卡通渲染多部件二次元自律女武神/机兵建模，并异步挂载真实 VRM/GLB 骨骼人物模型与奔跑动画
   */
  private spawnEnemy(kind: EnemyKind, x: number, z: number): void {
    const root = new THREE.Group();
    const scale = kind === 'heavy' ? 1.24 : kind === 'rusher' ? 0.98 : 1.02;
    const primary = kind === 'heavy' ? 0xc084fc : kind === 'rusher' ? 0xf43f5e : 0x38bdf8;
    const maxHp = kind === 'heavy' ? 210 : kind === 'rusher' ? 85 : 110;
    const speed = kind === 'heavy' ? 3.4 : kind === 'rusher' ? 6.8 : 4.6;
    const enemyId = this.nextEnemyId++;

    const armorMat = new THREE.MeshToonMaterial({ color: 0xe2e8f0 });
    const suitMat = new THREE.MeshToonMaterial({ color: 0x1e293b });
    const glowMat = new THREE.MeshBasicMaterial({ color: primary });

    // 躯干碰撞与回退网格
    const bodyMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36 * scale, 0.3 * scale, 1.15 * scale, 10),
      armorMat,
    );
    bodyMesh.position.y = 0.96 * scale;
    bodyMesh.castShadow = true;
    bodyMesh.userData = { enemyId, part: 'body' };
    root.add(bodyMesh);

    const pauldronGeo = new THREE.SphereGeometry(0.2 * scale, 10, 8);
    const pL = new THREE.Mesh(pauldronGeo, suitMat);
    pL.position.set(-0.42 * scale, 1.38 * scale, 0);
    const pR = pL.clone();
    pR.position.x = 0.42 * scale;
    root.add(pL, pR);

    const wingGeo = new THREE.ConeGeometry(0.14 * scale, 0.85 * scale, 5);
    const wingL = new THREE.Mesh(wingGeo, glowMat);
    wingL.position.set(-0.48 * scale, 1.45 * scale, -0.25 * scale);
    wingL.rotation.z = 0.65;
    const wingR = wingL.clone();
    wingR.position.x = 0.48 * scale;
    wingR.rotation.z = -0.65;
    root.add(wingL, wingR);

    // 爆头判定区
    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.3 * scale, 14, 12), armorMat);
    headMesh.position.y = 1.8 * scale;
    headMesh.castShadow = true;
    headMesh.userData = { enemyId, part: 'head' };
    root.add(headMesh);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.38 * scale, 0.12 * scale, 0.22 * scale), glowMat);
    visor.position.set(0, 1.82 * scale, 0.18 * scale);
    root.add(visor);

    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.34 * scale, 0.025 * scale, 8, 20).rotateX(Math.PI / 2), glowMat);
    halo.position.y = 2.18 * scale;
    root.add(halo);

    const legGeo = new THREE.CylinderGeometry(0.11 * scale, 0.09 * scale, 0.62 * scale, 8);
    const legL = new THREE.Mesh(legGeo, suitMat);
    legL.position.set(-0.18 * scale, 0.31 * scale, 0);
    const legR = legL.clone();
    legR.position.x = 0.18 * scale;
    root.add(legL, legR);

    // 血条
    const hpBg = new THREE.Mesh(
      new THREE.PlaneGeometry(1.12 * scale, 0.12),
      new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.DoubleSide }),
    );
    hpBg.position.y = 2.45 * scale;
    const hpFill = new THREE.Mesh(
      new THREE.PlaneGeometry(1.06 * scale, 0.08),
      new THREE.MeshBasicMaterial({ color: primary, side: THREE.DoubleSide }),
    );
    hpFill.position.set(0, 2.45 * scale, 0.01);
    root.add(hpBg, hpFill);

    root.position.set(x, 0, z);
    this.scene.add(root);

    const enemy: EnemyEntity = {
      id: enemyId,
      kind,
      root,
      bodyMesh,
      headMesh,
      hpBarFill: hpFill,
      hp: maxHp,
      maxHp,
      speed,
      fireCooldown: 1.0 + Math.random() * 1.4,
      strafeDir: Math.random() > 0.5 ? 1 : -1,
      strafeTimer: 1.5 + Math.random() * 2,
      hitFlashTimer: 0,
      hasHiPoly: false,
    };
    this.enemies.push(enemy);

    const modelPath =
      kind === 'rusher'
        ? './assets/models/anime_valkyrie.vrm'
        : kind === 'heavy'
          ? './assets/models/RobotExpressive.glb'
          : './assets/models/Soldier.glb';
    loadCachedGLTF(modelPath).then((gltf) => {
      if (!gltf || this.disposed || enemy.hp <= 0) return;
      const hiModel = cloneNormalizedModel(gltf, {
        targetHeight: 2.05 * scale,
        rotateY: kind === 'trooper' ? Math.PI : 0,
        doubleSide: true,
      });
      const keep = new Set<THREE.Object3D>([bodyMesh, headMesh, hpBg, hpFill]);
      for (let i = root.children.length - 1; i >= 0; i--) {
        if (!keep.has(root.children[i])) root.remove(root.children[i]);
      }
      const invisibleHitboxMat = new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
        colorWrite: false,
      });
      (bodyMesh as THREE.Mesh).material = invisibleHitboxMat;
      (headMesh as THREE.Mesh).material = invisibleHitboxMat;
      bodyMesh.castShadow = false;
      headMesh.castShadow = false;
      enemy.hasHiPoly = true;
      root.add(hiModel);

      if (gltf.animations && gltf.animations.length > 0) {
        const mixer = new THREE.AnimationMixer(hiModel);
        const runClip =
          gltf.animations.find((c) => /run/i.test(c.name)) ??
          gltf.animations.find((c) => /walk/i.test(c.name)) ??
          gltf.animations[0];
        if (runClip) {
          mixer.clipAction(runClip).play();
        }
        enemy.mixer = mixer;
      }
    });
  }

  private startReload(): void {
    const def = WEAPONS[this.weaponId];
    if (this.reloadTimer > 0) return;
    if (this.magAmmo[this.weaponId] >= def.magSize) return;
    if (this.reserveAmmo[this.weaponId] <= 0) return;

    this.reloadTimer = def.reloadSec;
    this.audio.playReload();
    this.emitHud();
  }

  private tryShoot(): void {
    if (this.fireCooldown > 0 || this.reloadTimer > 0) return;
    const def = WEAPONS[this.weaponId];

    const ayaneOverdrive = this.operatorId === 'ayane' && this.skillActiveTimer > 0;
    const reiPrecision = this.operatorId === 'rei' && this.skillActiveTimer > 0;

    if (!ayaneOverdrive && this.magAmmo[this.weaponId] <= 0) {
      this.startReload();
      return;
    }

    if (!ayaneOverdrive) {
      this.magAmmo[this.weaponId] -= 1;
    }
    this.fireCooldown = ayaneOverdrive ? def.fireIntervalSec * 0.55 : def.fireIntervalSec;
    const recoilMult = reiPrecision ? 0.15 : 1.0;
    this.recoilOffset = Math.min(0.16, this.recoilOffset + def.recoilKick * 2.1 * recoilMult);
    this.pitch = THREE.MathUtils.clamp(this.pitch + def.recoilKick * 0.42 * recoilMult, -1.35, 1.35);
    this.muzzleFlashTimer = 0.05;
    this.audio.playShoot(this.weaponId);

    const enemyTargets: THREE.Object3D[] = [];
    for (const e of this.enemies) enemyTargets.push(e.headMesh, e.bodyMesh);
    const allTargets = [...enemyTargets, ...this.wallMeshes];

    const spreadMult = this.isAds ? 0.32 : 1.0;
    const muzzleWorld = new THREE.Vector3();
    this.muzzleFlashMesh.getWorldPosition(muzzleWorld);

    let bestHit: 'none' | 'body' | 'head' = 'none';
    const dmgBuff = reiPrecision ? 1.5 : 1.0;

    for (let p = 0; p < def.pellets; p++) {
      const sx = (Math.random() - 0.5) * def.spread * spreadMult;
      const sy = (Math.random() - 0.5) * def.spread * spreadMult;
      this.raycaster.setFromCamera(new THREE.Vector2(sx, sy), this.camera);
      const hits = this.raycaster.intersectObjects(allTargets, false);

      const endPoint = this.camera.position
        .clone()
        .add(this.raycaster.ray.direction.clone().multiplyScalar(85));

      if (hits.length > 0) {
        const hit = hits[0];
        endPoint.copy(hit.point);

        if (def.explosiveRadius) {
          // 赤炎榴弹 AOE 爆破
          this.audio.playExplosion();
          this.spawnSparks(hit.point, 0xff2a55, 26);
          this.spawnShockwave(hit.point, 0xff2a55, 5.5);
          const snapshot = [...this.enemies];
          for (const e of snapshot) {
            const dist = e.root.position.clone().setY(1.1).distanceTo(hit.point);
            if (dist <= def.explosiveRadius) {
              const falloff = 1 - (dist / def.explosiveRadius) * 0.55;
              this.damageEnemy(e, Math.round(def.damage * falloff * dmgBuff), false, hit.point);
              bestHit = 'body';
            }
          }
        } else {
          const enemyId = hit.object.userData?.enemyId as number | undefined;
          const part = hit.object.userData?.part as 'head' | 'body' | undefined;
          if (enemyId !== undefined) {
            const enemy = this.enemies.find((e) => e.id === enemyId);
            if (enemy) {
              const isHead = part === 'head';
              const dmg = Math.round(def.damage * (isHead ? def.headshotMult : 1) * dmgBuff);
              this.damageEnemy(enemy, dmg, isHead, hit.point);
              if (isHead) bestHit = 'head';
              else if (bestHit === 'none') bestHit = 'body';
            }
          } else {
            this.spawnSparks(hit.point, def.tracerColor, 5);
          }
        }
      }

      this.spawnTracer(muzzleWorld, endPoint, def.tracerColor);
    }

    if (bestHit !== 'none') {
      this.hitmarker = bestHit;
      this.hitmarkerTimer = 0.16;
      this.audio.playHit(bestHit === 'head');
    }

    if (!ayaneOverdrive && this.magAmmo[this.weaponId] === 0 && this.reserveAmmo[this.weaponId] > 0) {
      this.startReload();
    }
  }

  private damageEnemy(enemy: EnemyEntity, dmg: number, isHeadshot: boolean, hitPoint: THREE.Vector3): void {
    enemy.hp -= dmg;
    enemy.hitFlashTimer = 0.1;
    this.spawnSparks(hitPoint, isHeadshot ? 0xff2a55 : 0x38bdf8, isHeadshot ? 12 : 6);
    if (isHeadshot) this.spawnShockwave(hitPoint, 0xff2a55, 2.2);
    enemy.hpBarFill.scale.x = Math.max(0.01, enemy.hp / enemy.maxHp);
    if (enemy.hp <= 0) this.killEnemy(enemy, isHeadshot);
  }

  private killEnemy(enemy: EnemyEntity, isHeadshot: boolean): void {
    const idx = this.enemies.indexOf(enemy);
    if (idx === -1) return;
    this.enemies.splice(idx, 1);
    this.scene.remove(enemy.root);

    this.kills += 1;
    if (isHeadshot) this.headshots += 1;
    const basePts = enemy.kind === 'heavy' ? 320 : enemy.kind === 'rusher' ? 160 : 120;
    const pts = basePts + (isHeadshot ? 90 : 0);
    this.score += pts;

    const nameMap: Record<EnemyKind, string> = {
      trooper: '自律突击兵',
      rusher: '绯刃刺客',
      heavy: '重装女武神',
    };
    this.killFeed = [
      `${isHeadshot ? '🎯 爆头击破' : '击破'} ${nameMap[enemy.kind]} (+${pts})`,
      ...this.killFeed,
    ].slice(0, 4);

    this.spawnSparks(enemy.root.position.clone().add(new THREE.Vector3(0, 1.1, 0)), 0xf472b6, 18);

    if (enemy.kind === 'heavy' || Math.random() < 0.38) {
      this.spawnPickup(
        enemy.root.position.clone().setY(0.65),
        this.hp < 70 || Math.random() < 0.5 ? 'health' : 'ammo',
      );
    }

    if (this.enemies.length === 0) {
      if (this.wave >= TOTAL_WAVES) {
        this.phase = 'victory';
        if (document.pointerLockElement === this.renderer.domElement) {
          document.exitPointerLock();
        }
        this.emitHud();
      } else {
        this.waveDelayTimer = 2.4;
        this.waveBanner = `第 ${this.wave} 波肃清！准备迎接下一波`;
        this.waveBannerTimer = 2.2;
      }
    }
  }

  private spawnPickup(pos: THREE.Vector3, kind: 'health' | 'ammo'): void {
    const group = new THREE.Group();
    const color = kind === 'health' ? 0x10b981 : 0xfbbf24;
    const mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshBasicMaterial({ color }),
    );
    group.add(mesh);
    group.position.copy(pos);
    this.scene.add(group);
    this.pickups.push({ mesh: group, kind, pos: pos.clone() });
  }

  private spawnTracer(start: THREE.Vector3, end: THREE.Vector3, colorHex: number): void {
    const dir = end.clone().sub(start);
    const dist = Math.max(0.1, dir.length());
    const geo = new THREE.CylinderGeometry(0.022, 0.022, dist, 6);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.92 });
    const beam = new THREE.Mesh(geo, mat);
    beam.position.copy(start).addScaledVector(dir, 0.5);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    this.scene.add(beam);
    this.tracers.push({ line: beam, life: 0.075 });
  }

  private spawnShockwave(origin: THREE.Vector3, colorHex: number, maxScale = 4.2): void {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.72, 24),
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.9, side: THREE.DoubleSide }),
    );
    mesh.position.copy(origin);
    mesh.lookAt(this.camera.position);
    this.scene.add(mesh);
    this.shockwaves.push({ mesh, life: 0.32, maxLife: 0.32, maxScale });
  }

  private spawnSparks(origin: THREE.Vector3, colorHex: number, count: number): void {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.sparkGeo, mat);
      m.position.copy(origin);
      this.scene.add(m);
      this.sparks.push({
        mesh: m,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 9,
          2 + Math.random() * 5.5,
          (Math.random() - 0.5) * 9,
        ),
        life: 0.25 + Math.random() * 0.22,
      });
    }
  }

  private resolveHorizontalCollision(pos: THREE.Vector3, radius: number): void {
    const limit = ARENA_HALF - 0.9 - radius;
    pos.x = THREE.MathUtils.clamp(pos.x, -limit, limit);
    pos.z = THREE.MathUtils.clamp(pos.z, -limit, limit);

    for (const box of this.obstacles) {
      const closestX = THREE.MathUtils.clamp(pos.x, box.minX, box.maxX);
      const closestZ = THREE.MathUtils.clamp(pos.z, box.minZ, box.maxZ);
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < radius * radius) {
        if (distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const overlap = radius - dist;
          pos.x += (dx / dist) * overlap;
          pos.z += (dz / dist) * overlap;
        } else {
          pos.x += radius;
        }
      }
    }
  }

  private loop = (now: number): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);

    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    if (this.phase === 'playing') {
      this.stepSimulation(dt);
    } else if (this.phase === 'ready') {
      const t = now * 0.00045;
      this.showcaseGroup.visible = true;
      this.camera.position.set(Math.sin(t) * 4.2, 1.85, 16 + Math.cos(t) * 4.2);
      this.camera.lookAt(0, 1.25, 16);
      this.weaponRig.visible = false;
    }

    for (const m of this.envMixers) m.update(dt);
    if (this.showcaseHoloRing) this.showcaseHoloRing.rotation.z += dt * 0.9;
    if (this.ambientMotes) this.ambientMotes.rotation.y += dt * 0.025;
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) {
        this.scene.remove(sw.mesh);
        this.shockwaves.splice(i, 1);
      } else {
        const t = 1 - sw.life / sw.maxLife;
        sw.mesh.scale.setScalar(0.4 + t * sw.maxScale);
        (sw.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.88;
      }
    }
    this.postFx.render();

    this.hudThrottle += dt;
    if (this.hudThrottle >= 0.055) {
      this.hudThrottle = 0;
      this.emitHud();
    }
  };

  private stepSimulation(dt: number): void {
    this.weaponRig.visible = !(this.isAds && this.weaponId === 'sniper');

    if (this.skillCooldown > 0) this.skillCooldown = Math.max(0, this.skillCooldown - dt);
    if (this.skillActiveTimer > 0) this.skillActiveTimer = Math.max(0, this.skillActiveTimer - dt);

    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const moveDir = new THREE.Vector3();

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveDir.add(forward);
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveDir.sub(forward);
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveDir.add(right);
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveDir.sub(right);

    const isMoving = moveDir.lengthSq() > 0.01;
    if (isMoving) {
      moveDir.normalize();
      const sprinting = (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')) && !this.isAds;
      const speed = this.isAds ? 5.2 : sprinting ? 11.4 : 8.4;
      this.playerPos.addScaledVector(moveDir, speed * dt);
      this.walkBobPhase += dt * (sprinting ? 13 : 9);
    }

    if (!this.onGround || this.verticalVel !== 0) {
      this.verticalVel -= 20 * dt;
      this.playerPos.y += this.verticalVel * dt;
      if (this.playerPos.y <= PLAYER_EYE_HEIGHT) {
        this.playerPos.y = PLAYER_EYE_HEIGHT;
        this.verticalVel = 0;
        this.onGround = true;
      }
    }

    this.resolveHorizontalCollision(this.playerPos, PLAYER_RADIUS);

    this.camera.position.copy(this.playerPos);
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;

    const def = WEAPONS[this.weaponId];
    const targetFov = this.isAds ? def.adsFov : 75;
    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, Math.min(1, dt * 12));
    this.camera.updateProjectionMatrix();

    if (this.fireCooldown > 0) this.fireCooldown -= dt;
    if (this.reloadTimer > 0) {
      this.reloadTimer -= dt;
      if (this.reloadTimer <= 0) {
        const needed = def.magSize - this.magAmmo[this.weaponId];
        const take = Math.min(needed, this.reserveAmmo[this.weaponId]);
        this.magAmmo[this.weaponId] += take;
        this.reserveAmmo[this.weaponId] -= take;
        this.reloadTimer = 0;
      }
    } else if (this.isFiring && def.automatic) {
      this.tryShoot();
    }

    if (this.minigunBarrels && this.isFiring) {
      this.minigunBarrels.rotation.z += dt * 22;
    }

    this.recoilOffset = THREE.MathUtils.lerp(this.recoilOffset, 0, Math.min(1, dt * 14));
    const bobX = isMoving && this.onGround ? Math.cos(this.walkBobPhase) * 0.012 : 0;
    const bobY = isMoving && this.onGround ? Math.abs(Math.sin(this.walkBobPhase)) * 0.014 : 0;
    const targetRigX = this.isAds ? 0 : 0.28 + bobX;
    const targetRigY = (this.isAds ? -0.17 : -0.25) - bobY - (this.reloadTimer > 0 ? 0.12 : 0);
    const targetRigZ = (this.isAds ? -0.42 : -0.52) + this.recoilOffset;

    this.weaponRig.position.x = THREE.MathUtils.lerp(this.weaponRig.position.x, targetRigX, Math.min(1, dt * 14));
    this.weaponRig.position.y = THREE.MathUtils.lerp(this.weaponRig.position.y, targetRigY, Math.min(1, dt * 14));
    this.weaponRig.position.z = THREE.MathUtils.lerp(this.weaponRig.position.z, targetRigZ, Math.min(1, dt * 18));
    this.weaponRig.rotation.x = this.reloadTimer > 0 ? -0.45 : this.recoilOffset * 1.4;

    if (this.muzzleFlashTimer > 0) {
      this.muzzleFlashTimer -= dt;
      this.muzzleFlashMesh.visible = true;
      this.muzzleFlashMesh.rotation.z += 0.8;
      this.muzzleLight.intensity = 3.5;
    } else {
      this.muzzleFlashMesh.visible = false;
      this.muzzleLight.intensity = 0;
    }

    if (this.shieldRegenDelay > 0) {
      this.shieldRegenDelay -= dt;
    } else if (this.shield < this.maxShield) {
      this.shield = Math.min(this.maxShield, this.shield + 10 * dt);
    }

    if (this.waveDelayTimer > 0) {
      this.waveDelayTimer -= dt;
      if (this.waveDelayTimer <= 0) this.spawnWave(this.wave + 1);
    }

    for (const e of this.enemies) {
      e.mixer?.update(dt);
      const toPlayer = new THREE.Vector3(
        this.playerPos.x - e.root.position.x,
        0,
        this.playerPos.z - e.root.position.z,
      );
      const dist = toPlayer.length();
      if (dist > 0.01) {
        toPlayer.normalize();
        e.root.rotation.y = Math.atan2(toPlayer.x, toPlayer.z);
      }

      e.strafeTimer -= dt;
      if (e.strafeTimer <= 0) {
        e.strafeTimer = 1.4 + Math.random() * 2.0;
        e.strafeDir = -e.strafeDir;
      }

      const strafe = new THREE.Vector3(-toPlayer.z * e.strafeDir, 0, toPlayer.x * e.strafeDir);
      const desiredDist = e.kind === 'rusher' ? 3.2 : e.kind === 'heavy' ? 14 : 11;
      const move = new THREE.Vector3();
      if (dist > desiredDist + 1.5) move.add(toPlayer);
      else if (dist < desiredDist - 2) move.sub(toPlayer);
      move.addScaledVector(strafe, e.kind === 'rusher' ? 0.35 : 0.7);

      if (move.lengthSq() > 0.01) {
        move.normalize();
        e.root.position.addScaledVector(move, e.speed * dt);
        this.resolveHorizontalCollision(e.root.position, 0.72);
      }

      if (!e.hasHiPoly) {
        if (e.hitFlashTimer > 0) {
          e.hitFlashTimer -= dt;
          (e.bodyMesh.material as THREE.MeshToonMaterial).color.setHex(0xff99aa);
        } else {
          (e.bodyMesh.material as THREE.MeshToonMaterial).color.setHex(0xe2e8f0);
        }
      } else if (e.hitFlashTimer > 0) {
        e.hitFlashTimer -= dt;
      }

      e.fireCooldown -= dt;
      if (e.fireCooldown <= 0 && dist < 34) {
        if (e.kind === 'rusher' && dist < 3.6) {
          e.fireCooldown = 0.9;
          this.damagePlayer(14);
        } else {
          e.fireCooldown = e.kind === 'heavy' ? 1.05 : e.kind === 'rusher' ? 1.35 : 1.5;
          this.spawnEnemyBullet(e);
        }
      }
    }

    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const b = this.enemyBullets[i];
      b.life -= dt;
      b.mesh.position.addScaledVector(b.vel, dt);

      const hitPlayer = b.mesh.position.distanceTo(this.playerPos) < 1.05;
      const hitWall = this.isPointInsideObstacle(b.mesh.position);
      if (hitPlayer) {
        this.damagePlayer(b.damage);
        this.scene.remove(b.mesh);
        this.enemyBullets.splice(i, 1);
      } else if (hitWall || b.life <= 0) {
        this.scene.remove(b.mesh);
        this.enemyBullets.splice(i, 1);
      }
    }

    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.mesh.rotation.y += dt * 2.4;
      p.mesh.position.y = 0.65 + Math.sin(performance.now() * 0.004 + i) * 0.14;
      const dx = p.pos.x - this.playerPos.x;
      const dz = p.pos.z - this.playerPos.z;
      if (dx * dx + dz * dz < 2.4) {
        if (p.kind === 'health') {
          this.hp = Math.min(this.maxHp, this.hp + 35);
          this.shield = Math.min(this.maxShield, this.shield + 25);
          this.killFeed = ['💚 拾取医疗纳米包 (+35 生命)', ...this.killFeed].slice(0, 4);
        } else {
          for (const wId of WEAPON_ORDER) {
            this.reserveAmmo[wId] = Math.min(
              WEAPONS[wId].maxReserve,
              this.reserveAmmo[wId] + WEAPONS[wId].magSize * 2,
            );
          }
          this.killFeed = ['🟡 拾取全武器弹药箱', ...this.killFeed].slice(0, 4);
        }
        this.audio.playPickup();
        this.scene.remove(p.mesh);
        this.pickups.splice(i, 1);
      }
    }

    for (let i = this.tracers.length - 1; i >= 0; i--) {
      this.tracers[i].life -= dt;
      if (this.tracers[i].life <= 0) {
        this.scene.remove(this.tracers[i].line);
        this.tracers.splice(i, 1);
      }
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life -= dt;
      if (sp.life <= 0) {
        this.scene.remove(sp.mesh);
        this.sparks.splice(i, 1);
      } else {
        sp.vel.y -= 16 * dt;
        sp.mesh.position.addScaledVector(sp.vel, dt);
        sp.mesh.scale.setScalar(sp.life * 2.2);
      }
    }

    if (this.hitmarkerTimer > 0) {
      this.hitmarkerTimer -= dt;
      if (this.hitmarkerTimer <= 0) this.hitmarker = 'none';
    }
    if (this.damageFlash > 0) this.damageFlash = Math.max(0, this.damageFlash - dt * 2.4);
    if (this.waveBannerTimer > 0) {
      this.waveBannerTimer -= dt;
      if (this.waveBannerTimer <= 0) this.waveBanner = '';
    }
  }

  private spawnEnemyBullet(enemy: EnemyEntity): void {
    const start = enemy.root.position.clone().add(new THREE.Vector3(0, 1.35, 0));
    const target = this.playerPos.clone().add(
      new THREE.Vector3((Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.9),
    );
    const dir = target.sub(start).normalize();
    const speed = enemy.kind === 'heavy' ? 24 : 21;
    const color = enemy.kind === 'heavy' ? 0xc084fc : 0xf43f5e;

    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 8, 8),
      new THREE.MeshBasicMaterial({ color }),
    );
    mesh.position.copy(start);
    this.scene.add(mesh);

    this.enemyBullets.push({
      mesh,
      vel: dir.multiplyScalar(speed),
      life: 2.8,
      damage: enemy.kind === 'heavy' ? 18 : 11,
    });
  }

  private isPointInsideObstacle(pt: THREE.Vector3): boolean {
    if (Math.abs(pt.x) > ARENA_HALF - 0.6 || Math.abs(pt.z) > ARENA_HALF - 0.6 || pt.y < 0.05) {
      return true;
    }
    for (const box of this.obstacles) {
      if (pt.x >= box.minX && pt.x <= box.maxX && pt.z >= box.minZ && pt.z <= box.maxZ && pt.y <= box.height) {
        return true;
      }
    }
    return false;
  }

  private damagePlayer(amount: number): void {
    this.shieldRegenDelay = 4.0;
    this.damageFlash = 0.85;
    this.audio.playHurt();

    let remain = amount;
    if (this.shield > 0) {
      const absorbed = Math.min(this.shield, remain);
      this.shield -= absorbed;
      remain -= absorbed;
    }
    if (remain > 0) {
      this.hp = Math.max(0, this.hp - remain);
    }

    if (this.hp <= 0) {
      this.phase = 'gameover';
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock();
      }
      this.emitHud();
    }
  }

  private computeRadarBlips(): RadarBlip[] {
    const radarRange = 28;
    const cosY = Math.cos(-this.yaw);
    const sinY = Math.sin(-this.yaw);
    const blips: RadarBlip[] = [];

    const project = (wx: number, wz: number, kind: RadarBlip['kind']) => {
      const dx = wx - this.playerPos.x;
      const dz = wz - this.playerPos.z;
      const rx = dx * cosY - dz * sinY;
      const rz = dx * sinY + dz * cosY;
      blips.push({
        x: THREE.MathUtils.clamp(rx / radarRange, -0.92, 0.92),
        y: THREE.MathUtils.clamp(rz / radarRange, -0.92, 0.92),
        kind,
      });
    };

    for (const e of this.enemies) project(e.root.position.x, e.root.position.z, e.kind);
    for (const p of this.pickups) project(p.pos.x, p.pos.z, 'pickup');
    return blips;
  }

  private emitHud(): void {
    this.onHudUpdate({
      phase: this.phase,
      pointerLocked: this.pointerLocked,
      operatorId: this.operatorId,
      skillCooldown: Math.ceil(this.skillCooldown),
      skillActiveTimer: Number(this.skillActiveTimer.toFixed(1)),
      hp: Math.ceil(this.hp),
      maxHp: this.maxHp,
      shield: Math.ceil(this.shield),
      maxShield: this.maxShield,
      weaponId: this.weaponId,
      magAmmo: this.magAmmo[this.weaponId],
      reserveAmmo: this.reserveAmmo[this.weaponId],
      reloading: this.reloadTimer > 0,
      isAds: this.isAds,
      wave: this.wave,
      totalWaves: TOTAL_WAVES,
      enemiesRemaining: this.enemies.length,
      score: this.score,
      kills: this.kills,
      headshots: this.headshots,
      hitmarker: this.hitmarker,
      damageFlash: this.damageFlash,
      killFeed: this.killFeed,
      waveBanner: this.waveBanner,
      radarBlips: this.computeRadarBlips(),
      spreadPx: Math.round(6 + this.recoilOffset * 130 + (this.isAds ? -3 : 0)),
    });
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('mousedown', this.handleMouseDown);
    window.removeEventListener('mouseup', this.handleMouseUp);
    window.removeEventListener('wheel', this.handleWheel);
    window.removeEventListener('contextmenu', this.handleContextMenu);
    window.removeEventListener('resize', this.handleResize);
    document.removeEventListener('pointerlockchange', this.handlePointerLockChange);
    if (document.pointerLockElement === this.renderer.domElement) {
      document.exitPointerLock();
    }
    this.audio.dispose();
    this.postFx.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
