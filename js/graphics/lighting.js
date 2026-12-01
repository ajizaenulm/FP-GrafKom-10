import * as THREE from 'three';

export function addLighting(scene) {
  const fill = new THREE.HemisphereLight(0xffffff, 0x65717d, 2);
  const key = new THREE.DirectionalLight(0xffffff, 3);
  key.position.set(3, 4, 5);
  scene.add(fill, key);
  return { fill, key };
}
