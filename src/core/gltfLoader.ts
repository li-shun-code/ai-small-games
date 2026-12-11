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
 * 加载并缓存本地 .glb / .vrm 模型；若文件不存在或加载失败则静默返回 null，
 * 由调用方无缝回退到程序化 3D 建模，保证零报错。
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

/**
 * 克隆 GLTF 场景（兼容带骨骼蒙皮的角色模型）并归一化到指定高度、底面贴齐 y=0
 */
export function cloneNormalizedModel(
  gltf: GLTF,
  targetHeight: number,
  rotateY = 0,
): THREE.Group {
  const cloned = SkeletonUtils.clone(gltf.scene);
  const wrapper = new THREE.Group();
  wrapper.add(cloned);

  if (rotateY !== 0) {
    cloned.rotation.y = rotateY;
  }

  wrapper.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(cloned);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const scale = size.y > 0.0001 ? targetHeight / size.y : 1;
  cloned.scale.multiplyScalar(scale);

  wrapper.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(cloned);
  const scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);

  cloned.position.x -= scaledCenter.x;
  cloned.position.z -= scaledCenter.z;
  cloned.position.y -= scaledBox.min.y;

  cloned.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return wrapper;
}
