import * as THREE from 'three';

export function createFabricMaterial(texture) {
  return new THREE.MeshStandardMaterial({
    map: texture,
    color: 0xffffff,
    metalness: 0,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });
}
