import * as THREE from 'three';
import { FPSAudio } from './audio';
import { WEAPON_ORDER, WEAPONS, type WeaponId } from './weapons';

export interface RadarBlip {
  x: number; // -1 到 1（相对玩家视角右方向）
  y: number; // -1 到 1（相对玩家视角前方向，向上为负）
  kind: 'trooper' | 'rusher' | 'heavy' | 'pickup';
}

export interface FPSHudState {
  phase: 'ready' | 'playing' | 'paused' | 'victory' | 'gameover';
  pointerLocked: boolean;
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
  damageFlash: number; // 0-1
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
}

interface EnemyBullet {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  damage: number;
}

interface TracerBeam {
  line: THREE.Line;
  life: number;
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

function createGridFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(2, 2, 252, 252);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
  ctx.lineWidth = 1;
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
  private audio = new FPSAudio();

  private obstacles: ObstacleBox[] = [];
  private wallMeshes: THREE.Object3D[] = [];
  private enemies: EnemyEntity[] = [];
  private enemyBullets: EnemyBullet[] = [];
  private tracers: TracerBeam[] = [];
  private sparks: SparkParticle[] = [];
  private pickups: PickupItem[] = [];
  private nextEnemyId = 1;

  // 第一人称武器模型
  private weaponRig = new THREE.Group();
  private weaponBodyGroup = new THREE.Group();
  private muzzleLight = new THREE.PointLight(0x38bdf8, 0, 8);
  private muzzleFlashMesh!: THREE.Mesh;
  private recoilOffset = 0;
  private walkBobPhase = 0;
  private muzzleFlashTimer = 0;

  // 玩家状态
  private phase: FPSHudState['phase'] = 'ready';
  private pointerLocked = false;
  private yaw = 0;
  private pitch = 0;
  private playerPos = new THREE.Vector3(0, PLAYER_EYE_HEIGHT, 20);
  private verticalVel = 0;
  private onGround = true;

  private hp = 100;
  private maxHp = 100;
  private shield = 50;
  private maxShield = 50;
  private shieldRegenDelay = 0;

  private weaponId: WeaponId = 'rifle';
  private magAmmo: Record<WeaponId, number> = { rifle: 30, shotgun: 8, sniper: 6 };
  private reserveAmmo: Record<WeaponId, number> = { rifle: 180, shotgun: 48, sniper: 30 };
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
  private sparkGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);

  private rafId = 0;
  private lastTime = 0;
  private hudThrottle = 0;
  private disposed = false;

  constructor(container: HTMLElement, onHudUpdate: (hud: FPSHudState) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x070d19);
    this.scene.fog = new THREE.FogExp2(0x070d19, 0.016);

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
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.setupLighting();
    this.buildArena();
    this.buildWeaponViewmodel();
    this.bindEvents();

    this.lastTime = performance.now();
    this.emitHud();
    this.loop(this.lastTime);
  }

  private setupLighting(): void {
    this.scene.add(new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.85));

    const sun = new THREE.DirectionalLight(0xe0f2fe, 1.15);
    sun.position.set(18, 36, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -35;
    sun.shadow.camera.right = 35;
    sun.shadow.camera.top = 35;
    sun.shadow.camera.bottom = -35;
    this.scene.add(sun);

    const p1 = new THREE.PointLight(0x00f0ff, 2.2, 42);
    p1.position.set(-16, 8, -16);
    const p2 = new THREE.PointLight(0xff2a85, 2.2, 42);
    p2.position.set(16, 8, 16);
    this.scene.add(p1, p2);
  }

  private buildArena(): void {
    // 地面
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(ARENA_HALF * 2, ARENA_HALF * 2),
      new THREE.MeshStandardMaterial({
        map: createGridFloorTexture(),
        roughness: 0.65,
        metalness: 0.3,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);
    this.wallMeshes.push(floor);

    // 外围高墙 + 霓虹边条
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x162033, roughness: 0.55, metalness: 0.45 });
    const neonCyan = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const neonPink = new THREE.MeshBasicMaterial({ color: 0xff2a85 });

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
        new THREE.BoxGeometry(w > d ? w : 0.25, 0.18, d > w ? d : 0.25),
        idx % 2 === 0 ? neonCyan : neonPink,
      );
      trim.position.set(x, 3.6, z + (z < 0 ? 0.65 : z > 0 ? -0.65 : 0));
      if (w < d) trim.position.x = x + (x < 0 ? 0.65 : -0.65);
      this.scene.add(trim);
    });

    // 战术掩体与立柱布局（对称竞技场）
    const coverMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.55 });
    const coverSpecs: [number, number, number, number, number, boolean][] = [
      // 中央核心堡垒柱
      [0, 0, 5.2, 3.6, 5.2, true],
      // 四角立柱
      [-14, -14, 3.2, 6.5, 3.2, false],
      [14, -14, 3.2, 6.5, 3.2, false],
      [-14, 14, 3.2, 6.5, 3.2, false],
      [14, 14, 3.2, 6.5, 3.2, false],
      // 矮掩体（可蹲/绕行交火）
      [-9, 0, 1.8, 1.85, 6.5, true],
      [9, 0, 1.8, 1.85, 6.5, true],
      [0, -11, 7.0, 1.85, 1.8, true],
      [0, 11, 7.0, 1.85, 1.8, true],
      // 侧翼战术箱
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
        new THREE.BoxGeometry(w + 0.08, 0.1, d + 0.08),
        cyanTrim ? neonCyan : neonPink,
      );
      cap.position.set(cx, h + 0.05, cz);
      this.scene.add(cap);

      this.obstacles.push({
        minX: cx - w / 2,
        maxX: cx + w / 2,
        minZ: cz - d / 2,
        maxZ: cz + d / 2,
        height: h,
      });
    }
  }

  private buildWeaponViewmodel(): void {
    this.weaponRig.position.set(0.28, -0.25, -0.52);
    this.weaponRig.add(this.weaponBodyGroup);

    const flashMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.9,
    });
    this.muzzleFlashMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), flashMat);
    this.muzzleFlashMesh.position.set(0, 0.03, -0.68);
    this.muzzleFlashMesh.visible = false;
    this.weaponRig.add(this.muzzleFlashMesh);

    this.muzzleLight.position.set(0, 0.05, -0.75);
    this.weaponRig.add(this.muzzleLight);

    this.camera.add(this.weaponRig);
    this.rebuildWeaponMesh();
  }

  private rebuildWeaponMesh(): void {
    while (this.weaponBodyGroup.children.length > 0) {
      this.weaponBodyGroup.remove(this.weaponBodyGroup.children[0]);
    }
    const def = WEAPONS[this.weaponId];
    const gunMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.78, roughness: 0.28 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.4 });
    const accentMat = new THREE.MeshStandardMaterial({
      color: def.accentHex,
      emissive: def.accentHex,
      emissiveIntensity: 2.2,
    });

    const length = this.weaponId === 'sniper' ? 0.92 : this.weaponId === 'shotgun' ? 0.62 : 0.68;
    const width = this.weaponId === 'shotgun' ? 0.13 : 0.095;

    const receiver = new THREE.Mesh(new THREE.BoxGeometry(width, 0.12, length * 0.62), gunMat);
    receiver.position.set(0, 0, -0.1);
    this.weaponBodyGroup.add(receiver);

    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(width * 0.25, width * 0.28, length * 0.6, 10).rotateX(Math.PI / 2),
      darkMat,
    );
    barrel.position.set(0, 0.025, -length * 0.45);
    this.weaponBodyGroup.add(barrel);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(width * 0.35, 0.025, length * 0.55), accentMat);
    rail.position.set(0, 0.072, -0.18);
    this.weaponBodyGroup.add(rail);

    if (this.weaponId === 'sniper') {
      const scope = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.032, 0.26, 12).rotateX(Math.PI / 2),
        darkMat,
      );
      scope.position.set(0, 0.115, -0.08);
      this.weaponBodyGroup.add(scope);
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
    else if (e.code === 'Digit2') this.switchWeapon('shotgun');
    else if (e.code === 'Digit3') this.switchWeapon('sniper');
    else if (e.code === 'KeyR') this.startReload();
    else if (e.code === 'Space' && this.onGround) {
      e.preventDefault();
      this.verticalVel = 7.4;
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
  };

  public requestLock(): void {
    try {
      this.renderer.domElement.requestPointerLock();
    } catch {
      // ignore
    }
  }

  public startGame(): void {
    this.clearDynamicEntities();
    this.hp = this.maxHp;
    this.shield = this.maxShield;
    this.playerPos.set(0, PLAYER_EYE_HEIGHT, 20);
    this.yaw = 0;
    this.pitch = 0;
    this.verticalVel = 0;
    this.onGround = true;

    this.weaponId = 'rifle';
    this.magAmmo = { rifle: 30, shotgun: 8, sniper: 6 };
    this.reserveAmmo = { rifle: 180, shotgun: 48, sniper: 30 };
    this.reloadTimer = 0;
    this.fireCooldown = 0;
    this.isAds = false;
    this.isFiring = false;
    this.rebuildWeaponMesh();

    this.wave = 1;
    this.score = 0;
    this.kills = 0;
    this.headshots = 0;
    this.killFeed = [];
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
    this.waveBanner = `第 ${waveNum} / ${TOTAL_WAVES} 波敌军入侵`;
    this.waveBannerTimer = 2.6;

    const count = 4 + waveNum * 2;
    const spawnPoints: [number, number][] = [
      [-22, -22],
      [22, -22],
      [0, -24],
      [-23, -4],
      [23, -4],
      [-22, 16],
      [22, 16],
      [-10, -23],
      [10, -23],
    ];

    for (let i = 0; i < count; i++) {
      let kind: EnemyKind = 'trooper';
      if (waveNum >= 2 && i % 3 === 1) kind = 'rusher';
      if (waveNum >= 3 && i === count - 1) kind = 'heavy';
      if (waveNum === 5 && i >= count - 2) kind = 'heavy';

      const sp = spawnPoints[i % spawnPoints.length];
      const jitterX = (Math.random() - 0.5) * 4;
      const jitterZ = (Math.random() - 0.5) * 4;
      this.spawnEnemy(kind, sp[0] + jitterX, sp[1] + jitterZ);
    }
  }

  private spawnEnemy(kind: EnemyKind, x: number, z: number): void {
    const root = new THREE.Group();
    const scale = kind === 'heavy' ? 1.32 : kind === 'rusher' ? 0.94 : 1.0;
    const primary = kind === 'heavy' ? 0xa855f7 : kind === 'rusher' ? 0xf43f5e : 0xf97316;
    const maxHp = kind === 'heavy' ? 230 : kind === 'rusher' ? 75 : 105;
    const speed = kind === 'heavy' ? 3.2 : kind === 'rusher' ? 7.0 : 4.5;

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.65,
      roughness: 0.35,
      emissive: primary,
      emissiveIntensity: 0.25,
    });
    const headMat = new THREE.MeshStandardMaterial({
      color: primary,
      emissive: primary,
      emissiveIntensity: 1.6,
    });

    const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.85 * scale, 1.25 * scale, 0.58 * scale), bodyMat);
    bodyMesh.position.y = 0.9 * scale;
    bodyMesh.castShadow = true;
    bodyMesh.userData = { enemyId: this.nextEnemyId, part: 'body' };
    root.add(bodyMesh);

    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46 * scale, 0.44 * scale, 0.46 * scale), headMat);
    headMesh.position.y = 1.8 * scale;
    headMesh.castShadow = true;
    headMesh.userData = { enemyId: this.nextEnemyId, part: 'head' };
    root.add(headMesh);

    // 简易腿部与护肩
    const legGeo = new THREE.BoxGeometry(0.26 * scale, 0.52 * scale, 0.28 * scale);
    const legL = new THREE.Mesh(legGeo, bodyMat);
    legL.position.set(-0.22 * scale, 0.26 * scale, 0);
    const legR = legL.clone();
    legR.position.x = 0.22 * scale;
    root.add(legL, legR);

    // 头顶血条
    const hpBg = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1 * scale, 0.12),
      new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.DoubleSide }),
    );
    hpBg.position.y = 2.32 * scale;
    const hpFill = new THREE.Mesh(
      new THREE.PlaneGeometry(1.04 * scale, 0.08),
      new THREE.MeshBasicMaterial({ color: primary, side: THREE.DoubleSide }),
    );
    hpFill.position.set(0, 2.32 * scale, 0.01);
    root.add(hpBg, hpFill);

    root.position.set(x, 0, z);
    this.scene.add(root);

    this.enemies.push({
      id: this.nextEnemyId++,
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
    if (this.magAmmo[this.weaponId] <= 0) {
      this.startReload();
      return;
    }

    this.magAmmo[this.weaponId] -= 1;
    this.fireCooldown = def.fireIntervalSec;
    this.recoilOffset = Math.min(0.16, this.recoilOffset + def.recoilKick * 2.2);
    this.pitch = THREE.MathUtils.clamp(this.pitch + def.recoilKick * 0.45, -1.35, 1.35);
    this.muzzleFlashTimer = 0.05;
    this.audio.playShoot(this.weaponId);

    const enemyTargets: THREE.Object3D[] = [];
    for (const e of this.enemies) {
      enemyTargets.push(e.headMesh, e.bodyMesh);
    }
    const allTargets = [...enemyTargets, ...this.wallMeshes];

    const spreadMult = this.isAds ? 0.35 : 1.0;
    const muzzleWorld = new THREE.Vector3();
    this.muzzleFlashMesh.getWorldPosition(muzzleWorld);

    let bestHit: 'none' | 'body' | 'head' = 'none';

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
        const enemyId = hit.object.userData?.enemyId as number | undefined;
        const part = hit.object.userData?.part as 'head' | 'body' | undefined;

        if (enemyId !== undefined) {
          const enemy = this.enemies.find((e) => e.id === enemyId);
          if (enemy) {
            const isHead = part === 'head';
            const dmg = Math.round(def.damage * (isHead ? def.headshotMult : 1));
            this.damageEnemy(enemy, dmg, isHead, hit.point);
            if (isHead) bestHit = 'head';
            else if (bestHit === 'none') bestHit = 'body';
          }
        } else {
          this.spawnSparks(hit.point, def.tracerColor, 5);
        }
      }

      this.spawnTracer(muzzleWorld, endPoint, def.tracerColor);
    }

    if (bestHit !== 'none') {
      this.hitmarker = bestHit;
      this.hitmarkerTimer = 0.16;
      this.audio.playHit(bestHit === 'head');
    }

    if (this.magAmmo[this.weaponId] === 0 && this.reserveAmmo[this.weaponId] > 0) {
      this.startReload();
    }
  }

  private damageEnemy(enemy: EnemyEntity, dmg: number, isHeadshot: boolean, hitPoint: THREE.Vector3): void {
    enemy.hp -= dmg;
    enemy.hitFlashTimer = 0.1;
    this.spawnSparks(hitPoint, isHeadshot ? 0xff2a55 : 0x38bdf8, isHeadshot ? 12 : 6);

    const ratio = Math.max(0.01, enemy.hp / enemy.maxHp);
    enemy.hpBarFill.scale.x = ratio;

    if (enemy.hp <= 0) {
      this.killEnemy(enemy, isHeadshot);
    }
  }

  private killEnemy(enemy: EnemyEntity, isHeadshot: boolean): void {
    const idx = this.enemies.indexOf(enemy);
    if (idx === -1) return;
    this.enemies.splice(idx, 1);
    this.scene.remove(enemy.root);

    this.kills += 1;
    if (isHeadshot) this.headshots += 1;
    const basePts = enemy.kind === 'heavy' ? 300 : enemy.kind === 'rusher' ? 150 : 120;
    const pts = basePts + (isHeadshot ? 80 : 0);
    this.score += pts;

    const nameMap: Record<EnemyKind, string> = {
      trooper: '突击机兵',
      rusher: '疾行刺客',
      heavy: '重装机甲',
    };
    const label = `${isHeadshot ? '🎯 爆头击杀' : '击杀'} ${nameMap[enemy.kind]} (+${pts})`;
    this.killFeed = [label, ...this.killFeed].slice(0, 4);

    this.spawnSparks(enemy.root.position.clone().add(new THREE.Vector3(0, 1.1, 0)), 0xff6b2b, 18);

    // 概率掉落血包或弹药箱（重装必掉）
    if (enemy.kind === 'heavy' || Math.random() < 0.36) {
      this.spawnPickup(
        enemy.root.position.clone().setY(0.65),
        this.hp < 70 || Math.random() < 0.5 ? 'health' : 'ammo',
      );
    }

    // 检查本波是否清空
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
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.5 }),
    );
    group.add(mesh);
    group.position.copy(pos);
    this.scene.add(group);
    this.pickups.push({ mesh: group, kind, pos: pos.clone() });
  }

  private spawnTracer(start: THREE.Vector3, end: THREE.Vector3, colorHex: number): void {
    const geo = new THREE.BufferGeometry().setFromPoints([start, end]);
    const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.9 });
    const line = new THREE.Line(geo, mat);
    this.scene.add(line);
    this.tracers.push({ line, life: 0.065 });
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
          // 防止中心卡入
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
      const t = now * 0.00025;
      this.camera.position.set(Math.cos(t) * 18, 9, Math.sin(t) * 18);
      this.camera.lookAt(0, 1.5, 0);
      this.weaponRig.visible = false;
    }

    this.renderer.render(this.scene, this.camera);

    this.hudThrottle += dt;
    if (this.hudThrottle >= 0.055) {
      this.hudThrottle = 0;
      this.emitHud();
    }
  };

  private stepSimulation(dt: number): void {
    this.weaponRig.visible = !(this.isAds && this.weaponId === 'sniper');

    // 1. 玩家移动与跳跃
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
      const speed = this.isAds ? 5.2 : sprinting ? 11.4 : 8.2;
      this.playerPos.addScaledVector(moveDir, speed * dt);
      this.walkBobPhase += dt * (sprinting ? 13 : 9);
    }

    // 重力与跳跃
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

    // 2. 武器开火、换弹与 ADS 缩放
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

    // 武器模型位置（ADS 居中 + 后坐力 + 换弹倾斜 + 走路晃动）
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

    // 3. 护盾脱战自动回复
    if (this.shieldRegenDelay > 0) {
      this.shieldRegenDelay -= dt;
    } else if (this.shield < this.maxShield) {
      this.shield = Math.min(this.maxShield, this.shield + 10 * dt);
    }

    // 4. 波次刷新延迟
    if (this.waveDelayTimer > 0) {
      this.waveDelayTimer -= dt;
      if (this.waveDelayTimer <= 0) {
        this.spawnWave(this.wave + 1);
      }
    }

    // 5. 敌人 AI 行为
    for (const e of this.enemies) {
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

      // 受击闪白
      if (e.hitFlashTimer > 0) {
        e.hitFlashTimer -= dt;
        (e.bodyMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.6;
      } else {
        (e.bodyMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.25;
      }

      // 敌军射击 / 近战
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

    // 6. 敌军弹道更新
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

    // 7. 补给包拾取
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
          this.reserveAmmo.rifle = Math.min(240, this.reserveAmmo.rifle + 60);
          this.reserveAmmo.shotgun = Math.min(64, this.reserveAmmo.shotgun + 16);
          this.reserveAmmo.sniper = Math.min(42, this.reserveAmmo.sniper + 10);
          this.killFeed = ['🟡 拾取全武器弹药箱', ...this.killFeed].slice(0, 4);
        }
        this.audio.playPickup();
        this.scene.remove(p.mesh);
        this.pickups.splice(i, 1);
      }
    }

    // 8. 曳光弹与火花衰减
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
    const color = enemy.kind === 'heavy' ? 0xc084fc : 0xff3b5c;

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
      // 转换至玩家朝向局部坐标系（玩家朝向为 -Z）
      const rx = dx * cosY - dz * sinY;
      const rz = dx * sinY + dz * cosY;
      const nx = THREE.MathUtils.clamp(rx / radarRange, -0.92, 0.92);
      const ny = THREE.MathUtils.clamp(rz / radarRange, -0.92, 0.92);
      blips.push({ x: nx, y: ny, kind });
    };

    for (const e of this.enemies) project(e.root.position.x, e.root.position.z, e.kind);
    for (const p of this.pickups) project(p.pos.x, p.pos.z, 'pickup');
    return blips;
  }

  private emitHud(): void {
    this.onHudUpdate({
      phase: this.phase,
      pointerLocked: this.pointerLocked,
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
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
