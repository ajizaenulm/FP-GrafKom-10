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
    setShadowFloorY,
    dispose
  };
}
