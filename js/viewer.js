import * as THREE from 'three';
import { createScene } from './graphics/scene.js';
import { createCamera } from './graphics/camera.js';
import { createRenderer } from './graphics/renderer.js';
import { createControls } from './graphics/controls.js';
import { addLighting } from './graphics/lighting.js';
import { createFabricMaterial } from './graphics/materials.js';
import { loadModel, loadTexture } from './graphics/loaders.js';
import { resetObject, rotateObject } from './graphics/transforms.js';
import { disposeObject } from './graphics/dispose.js';

export function createViewer(container) {
  const scene = createScene();
  const camera = createCamera();
  const renderer = createRenderer(container);
  const controls = createControls(camera, renderer.domElement);
  const productGroup = new THREE.Group();
  scene.add(productGroup);
  addLighting(scene);
  let requestId = 0;
  let disposed = false;

  function reset() { resetObject(productGroup); controls.reset(); }
  function resize() {
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    controls.handleResize();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();
  renderer.setAnimationLoop(() => {
    controls.update();
    renderer.render(scene, camera);
  });

  async function showProduct(product) {
    const ticket = ++requestId;
    let model;
    let texture;
    try {
      model = await loadModel(product.model);
      if (product.texture) texture = await loadTexture(product.texture);
      if (ticket !== requestId || disposed) {
        disposeObject(model);
        texture?.dispose();
        return false;
      }
      if (texture) {
        // Batasi tekstur ke mesh kain agar bagian polos tetap memakai material aslinya.
        const targets = product.textureTargets;
        const meshes = [];
        model.traverse((object) => {
          if (object.isMesh && (!Array.isArray(targets) || targets.includes(object.name))) meshes.push(object);
        });
        if (!meshes.length) throw new Error('Tidak ada permukaan model yang cocok dengan textureTargets.');
        const oldMaterials = new Set(meshes.flatMap((mesh) => Array.isArray(mesh.material) ? mesh.material : [mesh.material]));
        const material = createFabricMaterial(texture);
        meshes.forEach((mesh) => { mesh.material = material; });
        // GLB dapat berbagi material dan tekstur antarmesh.
        const retained = new Set();
        const retainedTextures = new Set();
        model.traverse((object) => {
          if (object.material) for (const entry of Array.isArray(object.material) ? object.material : [object.material]) {
            retained.add(entry);
            for (const value of Object.values(entry)) if (value?.isTexture) retainedTextures.add(value);
          }
        });
        for (const old of oldMaterials) if (!retained.has(old)) {
          for (const value of Object.values(old)) if (value?.isTexture && !retainedTextures.has(value)) value.dispose();
          old.dispose();
        }
      }
      // Sesuaikan ukuran tampilan tanpa mengubah proporsi model.
      const bounds = new THREE.Box3().setFromObject(model);
      if (!bounds.isEmpty()) {
        const center = bounds.getCenter(new THREE.Vector3());
        const size = bounds.getSize(new THREE.Vector3());
        const factor = 2 / Math.max(size.x, size.y, size.z, 0.001);
        const wrapper = new THREE.Group();
        wrapper.add(model);
        model.position.sub(center);
        wrapper.scale.setScalar(factor);
        model = wrapper;
      }
      disposeObject(productGroup);
      productGroup.clear();
      productGroup.add(model);
      reset();
      return true;
    } catch (error) {
      if (model) disposeObject(model);
      texture?.dispose();
      if (ticket !== requestId || disposed) return false;
      throw error;
    }
  }

  return {
    showProduct,
    reset,
    rotate: (axis, radians) => rotateObject(productGroup, axis, radians),
    dispose() {
      disposed = true;
      requestId++;
      renderer.setAnimationLoop(null);
      observer.disconnect();
      controls.dispose();
      disposeObject(productGroup);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
