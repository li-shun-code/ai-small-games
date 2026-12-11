import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

export interface PostFxRig {
  composer: EffectComposer;
  bloomPass: UnrealBloomPass;
  resize: (width: number, height: number) => void;
  render: () => void;
  dispose: () => void;
}

/**
 * 为场景配置基于 PMREM RoomEnvironment 的真实金属/车漆环境反射，
 * 并搭建 RenderPass + UnrealBloomPass + OutputPass 霓虹辉光后期管线。
 */
export function setupEnvironmentAndBloom(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  width: number,
  height: number,
  options?: {
    envIntensity?: number;
    bloomStrength?: number;
    bloomRadius?: number;
    bloomThreshold?: number;
  },
): PostFxRig {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  if ('environmentIntensity' in scene) {
    (scene as THREE.Scene & { environmentIntensity: number }).environmentIntensity =
      options?.envIntensity ?? 0.65;
  }

  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(Math.max(1, width), Math.max(1, height)),
    options?.bloomStrength ?? 0.52,
    options?.bloomRadius ?? 0.45,
    options?.bloomThreshold ?? 0.74,
  );
  const outputPass = new OutputPass();

  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(outputPass);

  return {
    composer,
    bloomPass,
    resize: (w: number, h: number) => {
      composer.setSize(Math.max(1, w), Math.max(1, h));
      bloomPass.resolution.set(Math.max(1, w), Math.max(1, h));
    },
    render: () => {
      composer.render();
    },
    dispose: () => {
      composer.dispose();
      envTex.dispose();
      pmrem.dispose();
    },
  };
}

/**
 * 生成赛博朋克/二次元渐变夜空穹顶（替代单调纯色背景）
 */
export function createCyberSkyDome(
  topHex: string,
  midHex: string,
  horizonHex: string,
  radius = 480,
): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, topHex);
  grad.addColorStop(0.48, midHex);
  grad.addColorStop(0.76, horizonHex);
  grad.addColorStop(1.0, topHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.SphereGeometry(radius, 24, 16),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false }),
  );
}
