/* Pemuat model .glb & tekstur batik dengan caching, normalisasi ukuran, dan kalibrasi material PBR. */

import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const TARGET_MODEL_SIZE = 1.95;

// [fn] isClothModelUrl: cek apakah URL menunjuk ke kain.glb
function isClothModelUrl(modelUrl) {
  return /(?:^|\/)kain\.glb(?:[?#]|$)/i.test(modelUrl || "");
}

// [fn] disposeMaterial: bersihkan material glTF lama
function disposeMaterial(material) {
  if (!material) return;
  const list = Array.isArray(material) ? material : [material];
  for (const mat of list) {
    if (!mat) continue;
    // Tekstur batik dikelola di textureCache; hanya dispose tekstur bawaan glTF bila bukan dari cache
    mat.dispose();
  }
}

// [fn] createModelLoader: buat loader .glb & tekstur beserta cache
export function createModelLoader(renderer) {
  const gltfLoader = new GLTFLoader();
  const textureLoader = new THREE.TextureLoader();
  textureLoader.setCrossOrigin("anonymous");

  const modelCache = new Map();
  const textureCache = new Map();
  const createdMaterials = new Set();

  const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy() || 4, 8);

  // [fn] loadTexture: muat dan cache tekstur motif batik
  function loadTexture(textureUrl) {
    if (!textureUrl) {
      return Promise.resolve(null);
    }
    if (textureCache.has(textureUrl)) {
      return Promise.resolve(textureCache.get(textureUrl));
    }

    return new Promise((resolve, reject) => {
      textureLoader.load(
        textureUrl,
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.flipY = false;
          texture.wrapS = THREE.RepeatWrapping;
          texture.wrapT = THREE.RepeatWrapping;
          texture.anisotropy = maxAnisotropy;
          texture.needsUpdate = true;
          textureCache.set(textureUrl, texture);
          resolve(texture);
        },
        undefined,
        (err) => {
          reject(err || new Error(`Gagal memuat tekstur: ${textureUrl}`));
        }
      );
    });
  }

  // [fn] normalizeModel: pusatkan pivot, normalkan skala, dan siapkan PBR
  function normalizeModel(gltfScene, isCloth) {
    const pivot = new THREE.Group();
    pivot.name = isCloth ? "BatikClothPivot" : "BatikModelPivot";

    gltfScene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(gltfScene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z);
    const scaleFactor = maxDim > 0.0001 ? TARGET_MODEL_SIZE / maxDim : 1;

    gltfScene.position.sub(center);
    const wrapper = new THREE.Group();
    wrapper.add(gltfScene);
    wrapper.scale.setScalar(scaleFactor);
    pivot.add(wrapper);

    // Siapkan material PBR terkendali untuk setiap mesh agar pergantian motif cepat & bebas leak
    const targetMeshes = [];
    const clothMaterial = isCloth
      ? new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.86,
          metalness: 0.0,
          side: THREE.DoubleSide
        })
      : null;

    if (clothMaterial) {
      createdMaterials.add(clothMaterial);
    }

    gltfScene.traverse((child) => {
      if (!child.isMesh) return;
      const hasUv = Boolean(child.geometry?.attributes?.uv);
      if (!hasUv) return;

      if (isCloth && clothMaterial) {
        disposeMaterial(child.material);
        child.material = clothMaterial;
        targetMeshes.push(child);
      } else {
        // Best-effort untuk model pakaian/tas: pertahankan struktur dasar namun gunakan PBR kain
        const sourceMat = Array.isArray(child.material) ? child.material[0] : child.material;
        const nextMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.85,
          metalness: 0.0,
          normalMap: sourceMat?.normalMap || null,
          aoMap: sourceMat?.aoMap || null,
          side: THREE.DoubleSide
        });
        createdMaterials.add(nextMat);
        disposeMaterial(child.material);
        child.material = nextMat;
        targetMeshes.push(child);
      }
    });

    return {
      pivot,
      isCloth,
      targetMeshes,
      clothMaterial
    };
  }

  // [fn] loadModel: muat dan cache model .glb
  function loadModel(modelUrl) {
    if (modelCache.has(modelUrl)) {
      return Promise.resolve(modelCache.get(modelUrl));
    }

    return new Promise((resolve, reject) => {
      gltfLoader.load(
        modelUrl,
        (gltf) => {
          const entry = normalizeModel(gltf.scene, isClothModelUrl(modelUrl));
          modelCache.set(modelUrl, entry);
          resolve(entry);
        },
        undefined,
        (err) => {
          reject(err || new Error(`Gagal memuat model 3D: ${modelUrl}`));
        }
      );
    });
  }

  // [fn] applyTexture: tempelkan tekstur motif ke material model
  function applyTexture(entry, texture) {
    if (!entry) return;
    if (entry.isCloth && entry.clothMaterial) {
      entry.clothMaterial.map = texture || null;
      entry.clothMaterial.needsUpdate = true;
      return;
    }

    for (const mesh of entry.targetMeshes) {
      if (mesh.material) {
        mesh.material.map = texture || null;
        mesh.material.needsUpdate = true;
      }
    }
  }

  // [fn] loadProductAsset: muat model + tekstur produk sekaligus
  async function loadProductAsset({ modelUrl, textureUrl }) {
    const [entry, texture] = await Promise.all([
      loadModel(modelUrl),
      loadTexture(textureUrl).catch(() => null)
    ]);
    applyTexture(entry, texture);
    return entry;
  }

  // [fn] disposeAll: bersihkan seluruh cache geometri, material, dan tekstur
  function disposeAll() {
    for (const entry of modelCache.values()) {
      entry.pivot.traverse((child) => {
        if (child.isMesh && child.geometry) {
          child.geometry.dispose();
        }
      });
    }
    modelCache.clear();

    for (const mat of createdMaterials) {
      mat.dispose();
    }
    createdMaterials.clear();

    for (const tex of textureCache.values()) {
      tex.dispose();
    }
    textureCache.clear();
  }

  return {
    loadProductAsset,
    disposeAll
  };
}
