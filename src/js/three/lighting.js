import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export function setupLighting(scene, renderer) {
  const group = new THREE.Group();
  group.name = "StudioLighting";

  // Blur tinggi (0.12) mencegah hotspot pantulan tajam pada permukaan kain.
  let envRenderTarget = null;
  if (renderer) {
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.12);
    scene.environment = envRenderTarget.texture;
    if ("environmentIntensity" in scene) {
      scene.environmentIntensity = 0.55;
    }
    roomEnv.dispose();
    pmremGenerator.dispose();
  }

  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe2d9cc, 0.28);
  hemiLight.position.set(0, 4, 0);
  group.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfffdf9, 1.15);
  keyLight.position.set(2.2, 3.8, 2.8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 12;
  keyLight.shadow.camera.left = -2.2;
  keyLight.shadow.camera.right = 2.2;
  keyLight.shadow.camera.top = 2.2;
  keyLight.shadow.camera.bottom = -2.2;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.03;
  keyLight.shadow.radius = 4;
  group.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xfff9f2, 0.24);
  fillLight.position.set(-2.6, 1.2, 1.8);
  group.add(fillLight);

  const DEFAULT_KEY_INTENSITY = 1.15;
  const DEFAULT_FILL_INTENSITY = 0.24;
  const DEFAULT_HEMI_INTENSITY = 0.28;
  const DEFAULT_ENV_INTENSITY = 0.55;
  const DEFAULT_ANGLE = Math.round((Math.atan2(2.2, 2.8) * 180) / Math.PI);
  const KEY_RADIUS = Math.hypot(2.2, 2.8);
  const KEY_HEIGHT = 3.8;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  // [fn] setIntensity: atur kecerahan keseluruhan lewat persentase 40–180
  function setIntensity(percent) {
    const factor = clamp(Number(percent) || 100, 40, 180) / 100;
    keyLight.intensity = DEFAULT_KEY_INTENSITY * factor;
    fillLight.intensity = DEFAULT_FILL_INTENSITY * factor;
    hemiLight.intensity = DEFAULT_HEMI_INTENSITY * Math.min(factor, 1.35);
    if ("environmentIntensity" in scene) {
      scene.environmentIntensity = Math.min(1, DEFAULT_ENV_INTENSITY * factor);
    }
  }

  // [fn] setDirection: putar key light mengelilingi model, bayangan ikut berpindah
  function setDirection(degrees) {
    const angle = (Number(degrees) || 0) * (Math.PI / 180);
    keyLight.position.set(
      Math.sin(angle) * KEY_RADIUS,
      KEY_HEIGHT,
      Math.cos(angle) * KEY_RADIUS
    );
  }


  function reset() {
    setIntensity(100);
    setDirection(DEFAULT_ANGLE);
  }

  const shadowPlaneGeo = new THREE.PlaneGeometry(6, 6);
  const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.11 });
  const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
  shadowPlane.name = "ContactShadowPlane";
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -1.04;
  shadowPlane.receiveShadow = true;
  group.add(shadowPlane);

  scene.add(group);

  function setShadowFloorY(y) {
    if (Number.isFinite(y)) {
      // Offset -0.04 mencegah z-fighting antara dasar model dan bidang bayangan.
      shadowPlane.position.y = y - 0.04;
    }
  }

  function dispose() {
    scene.remove(group);
    if (envRenderTarget) {
      scene.environment = null;
      envRenderTarget.dispose();
      envRenderTarget = null;
    }
    shadowPlaneGeo.dispose();
    shadowPlaneMat.dispose();
    hemiLight.dispose();
    keyLight.dispose();
    fillLight.dispose();
  }

  return {
    group,
    lights: { hemiLight, keyLight, fillLight },
    shadowPlane,
    defaultDirection: DEFAULT_ANGLE,
    setShadowFloorY,
    setIntensity,
    setDirection,
    reset,
    dispose
  };
}
