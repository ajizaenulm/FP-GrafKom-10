/* Konfigurasi pencahayaan studio netral terang untuk menonjolkan lipatan dan warna motif batik. */

import * as THREE from "three";

// [fn] setupLighting: pasang set lampu studio netral terang
export function setupLighting(scene) {
  const group = new THREE.Group();
  group.name = "StudioLighting";

  // Cahaya lingkungan lembut agar area lipatan kain tetap terbaca
  const hemiLight = new THREE.HemisphereLight(0xfffcf7, 0xd8cec0, 0.95);
  hemiLight.position.set(0, 4, 0);
  group.add(hemiLight);

  // Key light utama (atas-depan-kanan) untuk menegaskan tekstur dan lipatan
  const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.45);
  keyLight.position.set(2.4, 3.4, 3.2);
  group.add(keyLight);

  // Fill light (sisi kiri) untuk melembutkan bayangan agar warna motif akurat
  const fillLight = new THREE.DirectionalLight(0xf2f6ff, 0.65);
  fillLight.position.set(-3.0, 1.6, 2.0);
  group.add(fillLight);

  // Rim light halus dari belakang untuk memisahkan siluet kain dari latar
  const rimLight = new THREE.DirectionalLight(0xfff7ea, 0.45);
  rimLight.position.set(0.4, 2.2, -3.2);
  group.add(rimLight);

  scene.add(group);

  // [fn] dispose: lepas dan bersihkan seluruh lampu
  function dispose() {
    scene.remove(group);
    hemiLight.dispose();
    keyLight.dispose();
    fillLight.dispose();
    rimLight.dispose();
  }

  return {
    group,
    lights: { hemiLight, keyLight, fillLight, rimLight },
    dispose
  };
}
