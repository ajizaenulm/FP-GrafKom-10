import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const modelLoader = new GLTFLoader();
const textureLoader = new THREE.TextureLoader();

export async function loadModel(url) {
  const gltf = await modelLoader.loadAsync(url);
  return gltf.scene;
}

export async function loadTexture(url) {
  const texture = await textureLoader.loadAsync(url);
  texture.colorSpace = THREE.SRGBColorSpace;
  // Tekstur eksternal untuk mesh GLB mengikuti orientasi UV glTF.
  texture.flipY = false;
  return texture;
}
