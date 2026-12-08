/* Inisialisasi Scene, PerspectiveCamera, dan WebGLRenderer Three.js. */

import * as THREE from "three";

export const DEFAULT_CAMERA_POSITION = new THREE.Vector3(0, 0.2, 3.2);
export const DEFAULT_CAMERA_TARGET = new THREE.Vector3(0, 0, 0);

// [fn] createSceneContext: inisialisasi Scene, Camera, dan WebGLRenderer
export function createSceneContext(canvas) {
  const scene = new THREE.Scene();
  scene.background = null; // Transparan mengikuti latar .viewer-stage

  const rect = canvas.parentElement?.getBoundingClientRect();
  const initialWidth = Math.max(1, Math.round(rect?.width || canvas.clientWidth || 640));
  const initialHeight = Math.max(1, Math.round(rect?.height || canvas.clientHeight || 480));

  const camera = new THREE.PerspectiveCamera(40, initialWidth / initialHeight, 0.05, 100);
  camera.position.copy(DEFAULT_CAMERA_POSITION);
  camera.lookAt(DEFAULT_CAMERA_TARGET);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance"
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(initialWidth, initialHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);

  // [fn] resize: sesuaikan rasio kamera dan ukuran renderer
  function resize(width, height) {
    const safeW = Math.max(1, Math.round(width || 0));
    const safeH = Math.max(1, Math.round(height || 0));
    camera.aspect = safeW / safeH;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(safeW, safeH, false);
  }

  // [fn] dispose: bersihkan resource renderer
  function dispose() {
    renderer.dispose();
  }

  return {
    scene,
    camera,
    renderer,
    resize,
    dispose
  };
}
