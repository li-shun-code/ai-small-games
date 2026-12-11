import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';

let sharedLoader: GLTFLoader | null = null;
const gltfCache = new Map<string, Promise<GLTF | null>>();

function getLoader(): GLTFLoader {
  if (!sharedLoader) {
    const draco = new DRACOLoader();
    draco.setDecoderPath('./draco/');
    sharedLoader = new GLTFLoader();
    sharedLoader.setDRACOLoader(draco);
  }
  return sharedLoader;
}

/**
 * 加载并缓存本地 .glb / .vrm 模型；若文件不存在或加载失败则静默返回 null。
 */
export function loadCachedGLTF(url: string): Promise<GLTF | null> {
  const existing = gltfCache.get(url);
  if (existing) return existing;

  const promise = new Promise<GLTF | null>((resolve) => {
    getLoader().load(
      url,
      (gltf) => resolve(gltf),
      undefined,
      () => resolve(null),
    );
  });
  gltfCache.set(url, promise);
  return promise;
}

export interface NormalizeOptions {
  targetHeight: number;
  rotateY?: number;
  excludeNames?: string[];
  doubleSide?: boolean;
}

/**
 * 安全克隆 GLTF/VRM 模型（支持 SkinnedMesh 骨骼蒙皮与 AnimationMixer），
 * 关闭 SkinnedMesh 视锥剔除防止人物消失，过滤无关桌面/背景节点，
 * 精确归一化到指定高度并将底面贴齐 y = 0。
 */
export function cloneNormalizedModel(
  gltf: GLTF,
  options: NormalizeOptions,
): THREE.Group {
  const { targetHeight, rotateY = 0, excludeNames = [], doubleSide = false } = options;
  const cloned = SkeletonUtils.clone(gltf.scene);

  // 移除不需要的辅助/桌面网格（例如 toycar.glb 的 Fabric 桌布）
  if (excludeNames.length > 0) {
    const lowerExcludes = excludeNames.map((n) => n.toLowerCase());
    const toRemove: THREE.Object3D[] = [];
    cloned.traverse((obj) => {
      const name = (obj.name || '').toLowerCase();
      if (lowerExcludes.some((ex) => name === ex || name.includes(ex))) {
        toRemove.push(obj);
      }
    });
    for (const obj of toRemove) {
      obj.parent?.remove(obj);
    }
  }

  const wrapper = new THREE.Group();
  wrapper.add(cloned);

  if (rotateY !== 0) {
    cloned.rotation.y = rotateY;
  }

  // 强制更新骨骼矩阵与关闭 SkinnedMesh 视锥剔除（修复人物建模不显示的核心关键）
  cloned.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.frustumCulled = false;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) {
      (mesh as THREE.SkinnedMesh).skeleton?.update();
    }

    if (doubleSide && mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        m.side = THREE.DoubleSide;
      }
    }
  });

  wrapper.updateMatrixWorld(true);

  // 逐网格汇总真实世界空间包围盒（兼容 SkinnedMesh）
  const box = new THREE.Box3();
  const tempBox = new THREE.Box3();
  cloned.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    if (mesh.geometry.boundingBox) {
      tempBox.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
      box.union(tempBox);
    }
  });

  if (!box.isEmpty()) {
    const size = new THREE.Vector3();
    box.getSize(size);
    if (size.y > 0.001 && Number.isFinite(size.y)) {
      const scale = targetHeight / size.y;
      cloned.scale.multiplyScalar(scale);
    }

    wrapper.updateMatrixWorld(true);
    const scaledBox = new THREE.Box3();
    cloned.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.geometry?.boundingBox) return;
      tempBox.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
      scaledBox.union(tempBox);
    });

    if (!scaledBox.isEmpty()) {
      const center = new THREE.Vector3();
      scaledBox.getCenter(center);
      cloned.position.x -= center.x;
      cloned.position.z -= center.z;
      cloned.position.y -= scaledBox.min.y;
    }
  }

  return wrapper;
}
