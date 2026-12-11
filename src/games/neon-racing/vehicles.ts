import * as THREE from 'three';
import { cloneNormalizedModel, loadCachedGLTF } from '@/core/gltfLoader';

export type VehicleId = 'supercar' | 'f1' | 'muscle' | 'cyberbike' | 'armored_suv';

export interface VehicleDef {
  id: VehicleId;
  name: string;
  category: string;
  desc: string;
  primaryHex: number;
  accentHex: number;
  maxSpeed: number; // m/s (normal)
  boostSpeed: number; // m/s (nitro)
  accel: number;
  handling: number;
  crashResist: number; // 0-1 (越高撞车减速越少)
  stats: { speed: number; accel: number; handling: number }; // 0-100 UI 显示
}

export const VEHICLES: VehicleDef[] = [
  {
    id: 'supercar',
    name: '星曜 GT-X',
    category: '均衡超跑',
    desc: '流线型低风阻超跑，弯道与极速完美均衡，新手老手皆宜。',
    primaryHex: 0x0ea5e9,
    accentHex: 0x00f0ff,
    maxSpeed: 79,
    boostSpeed: 108,
    accel: 36,
    handling: 15.0,
    crashResist: 0.58,
    stats: { speed: 88, accel: 86, handling: 88 },
  },
  {
    id: 'f1',
    name: '赤焰 F1 幻影',
    category: '方程式赛车',
    desc: '极低重心开轮式方程式，弯道抓地力与氮气极速全场第一。',
    primaryHex: 0xe11d48,
    accentHex: 0xff2a85,
    maxSpeed: 84,
    boostSpeed: 115,
    accel: 41,
    handling: 17.5,
    crashResist: 0.45,
    stats: { speed: 98, accel: 94, handling: 96 },
  },
  {
    id: 'muscle',
    name: '雷霆 V8 暗夜',
    category: '宽体肌肉车',
    desc: '暴力起步加速度与厚重车身，直线爆发极强，擦碰更稳。',
    primaryHex: 0xd97706,
    accentHex: 0xfbbf24,
    maxSpeed: 80,
    boostSpeed: 110,
    accel: 44,
    handling: 13.2,
    crashResist: 0.72,
    stats: { speed: 90, accel: 98, handling: 76 },
  },
  {
    id: 'cyberbike',
    name: '霓虹光轮 · 零式',
    category: '赛博机车',
    desc: '超窄双轮未来光轮摩托，极限擦车判定最轻松，灵活穿梭车流。',
    primaryHex: 0x7c3aed,
    accentHex: 0xe879f9,
    maxSpeed: 82,
    boostSpeed: 113,
    accel: 42,
    handling: 19.0,
    crashResist: 0.42,
    stats: { speed: 95, accel: 95, handling: 99 },
  },
  {
    id: 'armored_suv',
    name: '泰坦 武装越野',
    category: '重装装甲车',
    desc: '重型赛博装甲越野车，强悍撞击抗性，剐蹭对手几乎不掉速。',
    primaryHex: 0x059669,
    accentHex: 0x34d399,
    maxSpeed: 74,
    boostSpeed: 102,
    accel: 33,
    handling: 13.6,
    crashResist: 0.88,
    stats: { speed: 80, accel: 82, handling: 80 },
  },
];

export const VEHICLE_BY_ID: Record<VehicleId, VehicleDef> = Object.fromEntries(
  VEHICLES.map((v) => [v.id, v]),
) as Record<VehicleId, VehicleDef>;

export interface BuiltVehicleMesh {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  boostFlames: THREE.Mesh[];
  brakeLights: THREE.Mesh[];
}

/**
 * 使用带倒角的 ExtrudeGeometry 曲面轮廓 + 精细部件构建 5 种不同车型，告别粗糙方块建模
 */
export function buildVehicleMesh(
  vehicleId: VehicleId,
  primaryHex: number,
  accentHex: number,
  isPlayer: boolean,
): BuiltVehicleMesh {
  const group = new THREE.Group();
  const wheels: THREE.Mesh[] = [];
  const boostFlames: THREE.Mesh[] = [];
  const brakeLights: THREE.Mesh[] = [];

  const bodyMat = new THREE.MeshStandardMaterial({
    color: primaryHex,
    metalness: 0.76,
    roughness: 0.2,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.55,
    roughness: 0.35,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.92,
    roughness: 0.06,
    emissive: accentHex,
    emissiveIntensity: 0.22,
  });
  const neonMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 2.5,
  });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe0f2fe,
    emissiveIntensity: 3.2,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xff2244,
    emissive: 0xff1133,
    emissiveIntensity: 2.4,
  });

  const addWheel = (x: number, y: number, z: number, radius: number, width: number) => {
    const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 20);
    tireGeo.rotateZ(Math.PI / 2);
    const w = new THREE.Mesh(
      tireGeo,
      new THREE.MeshStandardMaterial({ color: 0x0a0e17, roughness: 0.85 }),
    );
    w.position.set(x, y, z);

    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, width + 0.02, 12).rotateZ(Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 }),
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.56, 0.028, 8, 20).rotateY(Math.PI / 2),
      neonMat,
    );
    ring.position.x = x >= 0 ? width * 0.51 : -width * 0.51;
    w.add(rim, ring);
    group.add(w);
    wheels.push(w);
  };

  if (vehicleId === 'cyberbike') {
    // 赛博双轮光轮机车
    const frameShape = new THREE.Shape();
    frameShape.moveTo(-1.8, 0.35);
    frameShape.lineTo(1.7, 0.32);
    frameShape.quadraticCurveTo(1.9, 0.9, 1.1, 1.12);
    frameShape.lineTo(-0.4, 1.05);
    frameShape.quadraticCurveTo(-1.4, 0.95, -1.8, 0.35);

    const extrude = new THREE.ExtrudeGeometry(frameShape, {
      depth: 0.56,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.12,
      bevelSegments: 3,
    });
    extrude.center();
    extrude.rotateY(-Math.PI / 2);
    const body = new THREE.Mesh(extrude, bodyMat);
    body.position.set(0, 0.72, 0);
    body.castShadow = true;
    group.add(body);

    // 弧形风挡
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.85), glassMat);
    shield.position.set(0, 1.16, 0.72);
    shield.rotation.x = 0.52;
    group.add(shield);

    // 侧翼霓虹光带
    const stripL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, 2.5), neonMat);
    stripL.position.set(-0.44, 0.68, 0);
    const stripR = stripL.clone();
    stripR.position.x = 0.44;
    group.add(stripL, stripR);

    addWheel(0, 0.46, 1.55, 0.46, 0.34);
    addWheel(0, 0.46, -1.55, 0.46, 0.42);
    // 占位前轮索引保持一致
    wheels.push(wheels[0], wheels[1]);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.12), headMat);
    head.position.set(0, 0.86, 1.78);
    group.add(head);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.12), tailMat);
    tail.position.set(0, 0.82, -1.78);
    group.add(tail);
    brakeLights.push(tail);
  } else if (vehicleId === 'f1') {
    // F1 方程式开轮赛车
    const fuselage = new THREE.Mesh(new THREE.ConeGeometry(0.68, 4.6, 8).rotateX(Math.PI / 2), bodyMat);
    fuselage.scale.set(1.1, 0.58, 1);
    fuselage.position.set(0, 0.48, 0.55);
    fuselage.castShadow = true;
    group.add(fuselage);

    const sidePodL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 2.2), bodyMat);
    sidePodL.position.set(-0.72, 0.44, -0.35);
    const sidePodR = sidePodL.clone();
    sidePodR.position.x = 0.72;
    group.add(sidePodL, sidePodR);

    const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), glassMat);
    cockpit.scale.set(1, 0.7, 1.8);
    cockpit.position.set(0, 0.72, -0.25);
    group.add(cockpit);

    // 前鼻翼 + 高大尾翼
    const frontWing = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.08, 0.58), darkMat);
    frontWing.position.set(0, 0.24, 2.45);
    const frontAccent = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.05, 0.1), neonMat);
    frontAccent.position.set(0, 0.28, 2.74);
    const rearWing = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.1, 0.55), bodyMat);
    rearWing.position.set(0, 1.18, -2.15);
    const rStrut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 0.35), darkMat);
    rStrut.position.set(0, 0.82, -2.05);
    group.add(frontWing, frontAccent, rearWing, rStrut);

    addWheel(-1.12, 0.4, 1.65, 0.4, 0.38);
    addWheel(1.12, 0.4, 1.65, 0.4, 0.38);
    addWheel(-1.16, 0.44, -1.55, 0.44, 0.48);
    addWheel(1.16, 0.44, -1.55, 0.44, 0.48);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.12), tailMat);
    tail.position.set(0, 0.48, -2.25);
    group.add(tail);
    brakeLights.push(tail);
  } else {
    // 曲面挤压轮廓车身（超跑 / 肌肉车 / 重装越野）
    const isSuv = vehicleId === 'armored_suv';
    const isMuscle = vehicleId === 'muscle';

    const profile = new THREE.Shape();
    if (isSuv) {
      profile.moveTo(-2.35, 0.35);
      profile.lineTo(2.35, 0.35);
      profile.lineTo(2.45, 0.92);
      profile.lineTo(1.15, 1.05);
      profile.lineTo(0.75, 1.68);
      profile.lineTo(-1.85, 1.68);
      profile.lineTo(-2.35, 1.05);
      profile.closePath();
    } else if (isMuscle) {
      profile.moveTo(-2.4, 0.26);
      profile.lineTo(2.45, 0.26);
      profile.lineTo(2.55, 0.74);
      profile.lineTo(0.95, 0.84);
      profile.lineTo(0.35, 1.32);
      profile.lineTo(-1.15, 1.3);
      profile.lineTo(-2.35, 0.88);
      profile.closePath();
    } else {
      // 超跑流线楔形
      profile.moveTo(-2.35, 0.22);
      profile.lineTo(2.55, 0.22);
      profile.quadraticCurveTo(2.65, 0.56, 1.5, 0.72);
      profile.quadraticCurveTo(0.45, 1.24, -0.55, 1.2);
      profile.lineTo(-2.25, 0.86);
      profile.closePath();
    }

    const bodyWidth = isSuv ? 2.15 : isMuscle ? 2.08 : 1.98;
    const extrude = new THREE.ExtrudeGeometry(profile, {
      depth: bodyWidth,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.1,
      bevelSegments: 3,
    });
    extrude.center();
    extrude.rotateY(-Math.PI / 2);

    const sculptedBody = new THREE.Mesh(extrude, bodyMat);
    sculptedBody.position.set(0, isSuv ? 1.04 : 0.78, 0);
    sculptedBody.castShadow = true;
    sculptedBody.receiveShadow = true;
    group.add(sculptedBody);

    // 玻璃座舱罩
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(bodyWidth * 0.78, isSuv ? 0.52 : 0.38, isSuv ? 2.4 : 1.75),
      glassMat,
    );
    canopy.position.set(0, isSuv ? 1.44 : 1.06, isSuv ? -0.35 : -0.18);
    group.add(canopy);

    // 肌肉车机械增压进气口 / 超跑尾翼 / SUV 车顶探照灯
    if (isMuscle) {
      const blower = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.26, 0.75), darkMat);
      blower.position.set(0, 1.02, 1.25);
      const intake = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.08), neonMat);
      intake.position.set(0, 1.04, 1.64);
      group.add(blower, intake);
    } else if (isSuv) {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.12, 1.9), darkMat);
      rack.position.set(0, 1.78, -0.4);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.12), headMat);
      bar.position.set(0, 1.82, 0.52);
      group.add(rack, bar);
    } else {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.08, 0.46), darkMat);
      wing.position.set(0, 1.22, -2.18);
      const sL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.42, 0.24), darkMat);
      sL.position.set(-0.72, 0.98, -2.14);
      const sR = sL.clone();
      sR.position.x = 0.72;
      group.add(wing, sL, sR);
    }

    // 侧裙霓虹灯带
    const stripL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 3.6), neonMat);
    stripL.position.set(-(bodyWidth * 0.5 + 0.12), 0.38, 0);
    const stripR = stripL.clone();
    stripR.position.x = bodyWidth * 0.5 + 0.12;
    group.add(stripL, stripR);

    // 头灯与尾灯
    const headL = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.14), headMat);
    headL.position.set(-0.68, isSuv ? 0.92 : 0.58, 2.52);
    const headR = headL.clone();
    headR.position.x = 0.68;
    group.add(headL, headR);

    const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.14), tailMat);
    tailL.position.set(-0.66, isSuv ? 0.96 : 0.68, -2.42);
    const tailR = tailL.clone();
    tailR.position.x = 0.66;
    group.add(tailL, tailR);
    brakeLights.push(tailL, tailR);

    const wRadius = isSuv ? 0.52 : 0.4;
    const wWidth = isSuv ? 0.42 : 0.34;
    const wx = bodyWidth * 0.5 + 0.14;
    addWheel(-wx, wRadius, 1.48, wRadius, wWidth);
    addWheel(wx, wRadius, 1.48, wRadius, wWidth);
    addWheel(-wx, wRadius, -1.42, wRadius, wWidth);
    addWheel(wx, wRadius, -1.42, wRadius, wWidth);
  }

  // 玩家氮气喷射尾焰
  if (isPlayer) {
    const flameGeo = new THREE.ConeGeometry(0.22, 1.55, 10);
    flameGeo.rotateX(-Math.PI / 2);
    const flameMat = new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.9,
    });
    if (vehicleId === 'cyberbike') {
      const f = new THREE.Mesh(flameGeo, flameMat);
      f.position.set(0, 0.52, -2.45);
      f.visible = false;
      group.add(f);
      boostFlames.push(f);
    } else {
      const fL = new THREE.Mesh(flameGeo, flameMat);
      fL.position.set(-0.45, 0.44, -3.1);
      fL.visible = false;
      const fR = fL.clone();
      fR.position.x = 0.45;
      fR.visible = false;
      group.add(fL, fR);
      boostFlames.push(fL, fR);
    }
  }

  return { group, wheels, boostFlames, brakeLights };
}

/**
 * 异步挂载真实高精度 .glb 3D 车辆模型（法拉利 458 / 运动跑车），
 * 自动按车型定制金属漆涂装并保留氮气尾焰与霓虹底盘光效。
 */
export async function upgradeVehicleWithGLB(
  built: BuiltVehicleMesh,
  vehicleId: VehicleId,
  primaryHex: number,
  accentHex: number,
): Promise<void> {
  if (vehicleId === 'cyberbike') return;

  const isToyCar = vehicleId === 'armored_suv';
  const modelUrl = isToyCar
    ? './assets/models/toycar.glb'
    : './assets/models/ferrari.glb';

  const gltf = await loadCachedGLTF(modelUrl);
  if (!gltf) return;

  const targetHeight = isToyCar ? 1.52 : vehicleId === 'f1' ? 1.18 : vehicleId === 'muscle' ? 1.38 : 1.3;
  const rotateY = isToyCar ? Math.PI / 2 : Math.PI;
  const hiPoly = cloneNormalizedModel(gltf, {
    targetHeight,
    rotateY,
    excludeNames: isToyCar ? ['fabric', 'camera'] : [],
  });

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: primaryHex,
    metalness: 0.72,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const rimAccentMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    metalness: 0.85,
    roughness: 0.2,
    emissive: accentHex,
    emissiveIntensity: 0.35,
  });

  const realWheels: THREE.Mesh[] = [];
  hiPoly.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    const name = (mesh.name || '').toLowerCase();
    const matName = Array.isArray(mesh.material)
      ? ''
      : ((mesh.material as THREE.Material)?.name || '').toLowerCase();

    if (
      name.includes('body') ||
      matName.includes('body') ||
      matName.includes('paint') ||
      (isToyCar && name.includes('toycar') && !name.includes('glass'))
    ) {
      mesh.material = paintMat;
    } else if (name.includes('rim') || matName.includes('rim')) {
      mesh.material = rimAccentMat;
    }
    if (
      name.includes('wheel_fl') ||
      name.includes('wheel_fr') ||
      name.includes('wheel_rl') ||
      name.includes('wheel_rr')
    ) {
      realWheels.push(mesh);
    }
  });

  const keepSet = new Set<THREE.Object3D>(built.boostFlames);
  for (let i = built.group.children.length - 1; i >= 0; i--) {
    const child = built.group.children[i];
    if (!keepSet.has(child)) {
      built.group.remove(child);
    }
  }

  const underglow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 4.3).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color: accentHex,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
    }),
  );
  underglow.position.y = 0.08;

  built.group.add(hiPoly, underglow);
  if (realWheels.length > 0) {
    built.wheels.length = 0;
    built.wheels.push(...realWheels);
  }
}
