import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// [fn] setupLighting: pasang IBL lembut, lampu studio seimbang, dan bidang contact shadow
export function setupLighting(scene, renderer) {
  const group = new THREE.Group();
  group.name = "StudioLighting";

  // IBL prosedural (RoomEnvironment) dengan blur tinggi (sigma 0.12) agar pantulan rata & natural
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

  // Ambient hemisphere sangat lembut untuk menjaga detail lipatan gelap tetap terbaca
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe2d9cc, 0.28);
  hemiLight.position.set(0, 4, 0);
  group.add(hemiLight);

  // Key light utama netral dari atas-depan-kanan (membentuk kontur lipatan & contact shadow)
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

  // Fill bounce tipis dari sisi berlawanan agar kontras tetap lembut seperti studio kain
  const fillLight = new THREE.DirectionalLight(0xfff9f2, 0.24);
  fillLight.position.set(-2.6, 1.2, 1.8);
  group.add(fillLight);

  // Bidang lantai transparan penangkap bayangan (contact shadow) di bawah model
  const shadowPlaneGeo = new THREE.PlaneGeometry(6, 6);
  const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.11 });
  const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
  shadowPlane.name = "ContactShadowPlane";
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -1.04;
  shadowPlane.receiveShadow = true;
  group.add(shadowPlane);

  scene.add(group);

  // [fn] setShadowFloorY: sesuaikan tinggi bidang contact shadow tepat di bawah dasar model
  function setShadowFloorY(y) {
    if (Number.isFinite(y)) {
      shadowPlane.position.y = y - 0.04;
    }
  }

  // [fn] dispose: lepas dan bersihkan seluruh lampu, IBL, dan bidang bayangan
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
