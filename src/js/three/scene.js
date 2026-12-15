import * as THREE from "three";

export const DEFAULT_CAMERA_POSITION = new THREE.Vector3(0, 0.22, 3.25);
export const DEFAULT_CAMERA_TARGET = new THREE.Vector3(0, 0, 0);
const BASE_FOV_DEG = 40;
const MAX_MOBILE_FOV_DEG = 62;

// Jaga FOV horizontal agar model tidak terpotong di layar potret.
function computeResponsiveFov(aspect) {
  if (!aspect || aspect >= 1) return BASE_FOV_DEG;
  const halfBaseRad = THREE.MathUtils.degToRad(BASE_FOV_DEG / 2);
  const responsiveRad = 2 * Math.atan(Math.tan(halfBaseRad) / Math.max(aspect, 0.55));
  return Math.min(MAX_MOBILE_FOV_DEG, Math.max(BASE_FOV_DEG, THREE.MathUtils.radToDeg(responsiveRad)));
}

export function createSceneContext(canvas) {
  const scene = new THREE.Scene();
  // Transparan mengikuti latar .viewer-stage.
  scene.background = null;

  const rect = canvas.parentElement?.getBoundingClientRect();
  const initialWidth = Math.max(1, Math.round(rect?.width || canvas.clientWidth || 640));
  const initialHeight = Math.max(1, Math.round(rect?.height || canvas.clientHeight || 480));

  const initialAspect = initialWidth / initialHeight;
  const camera = new THREE.PerspectiveCamera(
    computeResponsiveFov(initialAspect),
    initialAspect,
    0.05,
    100
  );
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
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);

  function resize(width, height) {
    const safeW = Math.max(1, Math.round(width || 0));
    const safeH = Math.max(1, Math.round(height || 0));
    const aspect = safeW / safeH;
    camera.aspect = aspect;
    camera.fov = computeResponsiveFov(aspect);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(safeW, safeH, false);
  }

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
