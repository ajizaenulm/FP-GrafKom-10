import * as THREE from 'three';

export function createCamera(aspect = 1) {
  const camera = new THREE.PerspectiveCamera(45, aspect, 0.01, 1000);
  camera.position.set(0, 0.6, 4);
  return camera;
}
