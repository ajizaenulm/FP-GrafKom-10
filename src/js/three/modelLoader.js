import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const TARGET_MODEL_SIZE = 1.95;

// Jumlah ubin target (bukan repeat mentah) karena rentang UV tiap model berbeda.
const MOTIF_TILE_PRESETS = [
  [/kain\.glb/i, 1],
  [/shirt|tshirt|blouse|pants/i, 2.6],
  [/dress/i, 3.2],
  [/totebag/i, 1.4]
];

function resolveMotifTiles(modelUrl) {
  for (const [pattern, tiles] of MOTIF_TILE_PRESETS) {
    if (pattern.test(modelUrl || "")) return tiles;
  }
  return 2;
}

function measureUvSpan(meshes) {
  let span = 0;
  for (const mesh of meshes) {
    const uv = mesh.geometry?.attributes?.uv;
    if (!uv) continue;
    let minU = Infinity;
    let maxU = -Infinity;
    let minV = Infinity;
    let maxV = -Infinity;
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i);
      const v = uv.getY(i);
      if (u < minU) minU = u;
      if (u > maxU) maxU = u;
      if (v < minV) minV = v;
      if (v > maxV) maxV = v;
    }
    span = Math.max(span, maxU - minU, maxV - minV);
  }
  return span > 0.0001 ? span : 1;
}

function resolveTextureRepeat(modelUrl, uvSpan) {
  const tiles = resolveMotifTiles(modelUrl);
  const repeat = tiles / (uvSpan || 1);
  return Math.max(0.05, Math.min(repeat, 8));
}

const MATERIAL_TEXTURE_KEYS = [
  "map",
  "normalMap",
  "roughnessMap",
  "metalnessMap",
  "aoMap",
  "emissiveMap",
  "alphaMap",
  "bumpMap",
  "displacementMap",
  "lightMap",
  "specularMap",
  "clearcoatMap",
  "clearcoatNormalMap",
  "clearcoatRoughnessMap",
  "sheenColorMap",
  "sheenRoughnessMap",
  "transmissionMap",
  "thicknessMap"
];

function isClothModelUrl(modelUrl) {
  return /(?:^|\/)kain\.glb(?:[?#]|$)/i.test(modelUrl || "");
}

// [fn] disposeMaterial: bersihkan material glTF lama beserta tekstur bawaannya yang tidak dipakai lagi
function disposeMaterial(material, keepTextures = null) {
  if (!material) return;
  const list = Array.isArray(material) ? material : [material];
  for (const mat of list) {
    if (!mat) continue;
    for (const key of MATERIAL_TEXTURE_KEYS) {
      const tex = mat[key];
      if (tex && tex.isTexture && (!keepTextures || !keepTextures.has(tex))) {
        tex.dispose();
      }
    }
    mat.dispose();
  }
}

function resolveFabricPreset(product) {
  const bahan = String(product?.bahan || "").toLowerCase();
  const teknik = String(product?.teknik || "").toLowerCase();

  let preset = {
    roughness: 0.92,
    sheen: 0.14,
    sheenRoughness: 0.84,
    normalStrength: 0.15,
    backAttenuation: 0.88,
    backSaturation: 0.82
  };

  if (bahan.includes("sutra") || bahan.includes("sutera")) {
    preset = {
      ...preset,
      roughness: 0.76,
      sheen: 0.28,
      sheenRoughness: 0.58,
      normalStrength: 0.10
    };
  } else if (bahan.includes("primisima") || bahan.includes("halus")) {
    preset = {
      ...preset,
      roughness: 0.88,
      sheen: 0.18,
      sheenRoughness: 0.78,
      normalStrength: 0.13
    };
  }

  // Batik tulis (nerusi) tembus dua sisi sehingga warna belakang mendekati depan.
  if (teknik.includes("tulis") && !teknik.includes("cap")) {
    preset.backAttenuation = 0.93;
    preset.backSaturation = 0.90;
  }

  return preset;
}

function createProceduralWeaveMaps(maxAnisotropy) {
  const size = 128;
  const threads = 8;
  const heights = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * threads;
      const v = (y / size) * threads;
      const cellX = Math.floor(u);
      const cellY = Math.floor(v);
      const fu = u - cellX;
      const fv = v - cellY;

      const warpOver = (cellX + cellY) % 2 === 0;
      const warpProfile = Math.sin(fu * Math.PI);
      const weftProfile = Math.sin(fv * Math.PI);
      const weaveHeight = warpOver
        ? 0.65 * warpProfile + 0.35 * weftProfile * 0.6
        : 0.65 * weftProfile + 0.35 * warpProfile * 0.6;

      // Noise deterministik agar serat kain tidak terlihat seragam.
      const grain = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const noise = (grain - Math.floor(grain) - 0.5) * 0.08;
      heights[y * size + x] = Math.max(0, Math.min(1, weaveHeight + noise));
    }
  }

  const normalCanvas = document.createElement("canvas");
  normalCanvas.width = size;
  normalCanvas.height = size;
  const nCtx = normalCanvas.getContext("2d");
  const nImg = nCtx.createImageData(size, size);

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d");
  const rImg = rCtx.createImageData(size, size);

  const strength = 2.2;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;

      const hL = heights[y * size + xm];
      const hR = heights[y * size + xp];
      const hD = heights[ym * size + x];
      const hU = heights[yp * size + x];

      const dx = (hL - hR) * strength;
      const dy = (hD - hU) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * size + x) * 4;
      nImg.data[idx] = Math.round((dx * invLen * 0.5 + 0.5) * 255);
      nImg.data[idx + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255);
      nImg.data[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      nImg.data[idx + 3] = 255;

      const roughVal = Math.round((0.96 - heights[y * size + x] * 0.14) * 255);
      rImg.data[idx] = roughVal;
      rImg.data[idx + 1] = roughVal;
      rImg.data[idx + 2] = roughVal;
      rImg.data[idx + 3] = 255;
    }
  }

  nCtx.putImageData(nImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.colorSpace = THREE.NoColorSpace;
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(34, 34);
  normalMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(34, 34);
  roughnessMap.anisotropy = maxAnisotropy;

  return { normalMap, roughnessMap };
}

function attachBackfaceShader(material) {
  const uniforms = {
    uBackAttenuation: { value: 0.86 },
    uBackSaturation: { value: 0.78 },
    uHasBackMap: { value: 0.0 },
    uBackMap: { value: null }
  };

  material.userData.backfaceUniforms = uniforms;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uBackAttenuation = uniforms.uBackAttenuation;
    shader.uniforms.uBackSaturation = uniforms.uBackSaturation;
    shader.uniforms.uHasBackMap = uniforms.uHasBackMap;
    shader.uniforms.uBackMap = uniforms.uBackMap;

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uBackAttenuation;
        uniform float uBackSaturation;
        uniform float uHasBackMap;
        uniform sampler2D uBackMap;`
      )
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        #ifdef USE_MAP
          if (!gl_FrontFacing) {
            if (uHasBackMap > 0.5) {
              vec4 backTexel = texture2D(uBackMap, vMapUv);
              diffuseColor.rgb = backTexel.rgb;
            } else {
              float luma = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
              diffuseColor.rgb = mix(vec3(luma), diffuseColor.rgb, uBackSaturation) * uBackAttenuation;
            }
          }
        #endif`
      );
  };
  material.customProgramCacheKey = () => "batik-cloth-backface-v1";
}

export function createModelLoader(renderer) {
  const gltfLoader = new GLTFLoader();
  const textureLoader = new THREE.TextureLoader();
  textureLoader.setCrossOrigin("anonymous");

  const modelCache = new Map();
  const textureCache = new Map();
  const loadedModels = new Set();
  const loadedTextures = new Set();
  const borrowedTextures = new Set();
  const createdMaterials = new Set();
  let isDisposed = false;

  const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy() || 4, 8);
  const weaveMaps = createProceduralWeaveMaps(maxAnisotropy);

  // [fn] disposeModelEntry: bebaskan seluruh geometri pada satu model entry
  function disposeModelEntry(entry) {
    if (!entry?.pivot) return;
    entry.pivot.traverse((child) => {
      if (child.isMesh && child.geometry) {
        child.geometry.dispose();
      }
    });
  }

  // [fn] loadTexture: muat dan cache promise tekstur motif batik agar klik cepat tidak menggandakan unduhan
  function loadTexture(textureUrl) {
    if (!textureUrl) {
      return Promise.resolve(null);
    }
    if (textureCache.has(textureUrl)) {
      return textureCache.get(textureUrl);
    }

    const promise = new Promise((resolve, reject) => {
      textureLoader.load(
        textureUrl,
        (texture) => {
          if (isDisposed) {
            texture.dispose();
            resolve(null);
            return;
          }
          texture.colorSpace = THREE.SRGBColorSpace;
          // glTF menggunakan origin UV top-left.
          texture.flipY = false;
          texture.wrapS = THREE.RepeatWrapping;
          texture.wrapT = THREE.RepeatWrapping;
          texture.anisotropy = maxAnisotropy;
          texture.needsUpdate = true;
          loadedTextures.add(texture);
          resolve(texture);
        },
        undefined,
        (err) => {
          textureCache.delete(textureUrl);
          reject(err || new Error(`Gagal memuat tekstur: ${textureUrl}`));
        }
      );
    });

    textureCache.set(textureUrl, promise);
    return promise;
  }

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
    const normalizedHalfHeight = (size.y * scaleFactor) * 0.5;

    gltfScene.position.sub(center);
    const wrapper = new THREE.Group();
    wrapper.add(gltfScene);
    wrapper.scale.setScalar(scaleFactor);
    pivot.add(wrapper);

    const targetMeshes = [];
    const clothMaterial = isCloth
      ? new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          roughness: 0.90,
          metalness: 0.0,
          sheen: 0.16,
          sheenRoughness: 0.80,
          sheenColor: new THREE.Color(0xeae2d6),
          normalMap: weaveMaps.normalMap,
          normalScale: new THREE.Vector2(0.14, 0.14),
          roughnessMap: weaveMaps.roughnessMap,
          side: THREE.DoubleSide
        })
      : null;

    if (clothMaterial) {
      attachBackfaceShader(clothMaterial);
      createdMaterials.add(clothMaterial);
    }

    gltfScene.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = true;
      // Hindari self-shadow acne pada mesh kain tipis DoubleSide.
      child.receiveShadow = !isCloth;

      const hasUv = Boolean(child.geometry?.attributes?.uv);
      if (!hasUv) return;

      if (isCloth && clothMaterial) {
        disposeMaterial(child.material);
        child.material = clothMaterial;
        targetMeshes.push(child);
      } else {
        const sourceMat = Array.isArray(child.material) ? child.material[0] : child.material;
        const keepTextures = new Set();
        const keptNormal = sourceMat?.normalMap || null;
        const keptAo = sourceMat?.aoMap || null;
        if (keptNormal) {
          keepTextures.add(keptNormal);
          borrowedTextures.add(keptNormal);
        }
        if (keptAo) {
          keepTextures.add(keptAo);
          borrowedTextures.add(keptAo);
        }
        const nextMat = new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          roughness: 0.90,
          metalness: 0.0,
          sheen: 0.12,
          sheenRoughness: 0.84,
          sheenColor: new THREE.Color(0xeae2d6),
          normalMap: keptNormal || weaveMaps.normalMap,
          normalScale: new THREE.Vector2(0.12, 0.12),
          aoMap: keptAo,
          side: THREE.DoubleSide
        });
        createdMaterials.add(nextMat);
        disposeMaterial(child.material, keepTextures);
        child.material = nextMat;
        targetMeshes.push(child);
      }
    });

    return {
      pivot,
      isCloth,
      normalizedHalfHeight,
      targetMeshes,
      uvSpan: measureUvSpan(targetMeshes),
      clothMaterial
    };
  }

  // [fn] loadModel: muat dan cache promise model .glb agar unduhan paralel tidak ganda
  function loadModel(modelUrl) {
    if (modelCache.has(modelUrl)) {
      return modelCache.get(modelUrl);
    }

    const promise = new Promise((resolve, reject) => {
      gltfLoader.load(
        modelUrl,
        (gltf) => {
          if (isDisposed) {
            gltf.scene.traverse((child) => {
              if (child.isMesh) {
                child.geometry?.dispose();
                disposeMaterial(child.material);
              }
            });
            resolve(null);
            return;
          }
          const entry = normalizeModel(gltf.scene, isClothModelUrl(modelUrl));
          loadedModels.add(entry);
          resolve(entry);
        },
        undefined,
        (err) => {
          modelCache.delete(modelUrl);
          reject(err || new Error(`Gagal memuat model 3D: ${modelUrl}`));
        }
      );
    });

    modelCache.set(modelUrl, promise);
    return promise;
  }

  function applyTexture(entry, texture, backTexture, product, modelUrl) {
    if (!entry) return;
    const preset = resolveFabricPreset(product);
    const repeat = resolveTextureRepeat(modelUrl, entry.uvSpan);

    // Clone tekstur cache sebelum ubah repeat agar tidak memengaruhi model lain.
    if (entry.tiledMaps) {
      entry.tiledMaps.forEach((map) => map.dispose());
    }
    entry.tiledMaps = [];

    function tiled(source) {
      if (!source || repeat === 1) return source || null;
      const map = source.clone();
      map.wrapS = THREE.RepeatWrapping;
      map.wrapT = THREE.RepeatWrapping;
      map.repeat.set(repeat, repeat);
      map.needsUpdate = true;
      entry.tiledMaps.push(map);
      return map;
    }

    const frontMap = tiled(texture);
    const backMap = tiled(backTexture);

    if (entry.isCloth && entry.clothMaterial) {
      const mat = entry.clothMaterial;
      mat.map = frontMap;
      mat.roughness = preset.roughness;
      mat.sheen = preset.sheen;
      mat.sheenRoughness = preset.sheenRoughness;
      mat.normalScale.set(preset.normalStrength, preset.normalStrength);

      const uniforms = mat.userData.backfaceUniforms;
      if (uniforms) {
        uniforms.uBackAttenuation.value = preset.backAttenuation;
        uniforms.uBackSaturation.value = preset.backSaturation;
        uniforms.uBackMap.value = backMap;
        uniforms.uHasBackMap.value = backMap ? 1.0 : 0.0;
      }

      mat.needsUpdate = true;
      return;
    }

    for (const mesh of entry.targetMeshes) {
      if (mesh.material) {
        mesh.material.map = frontMap;
        mesh.material.roughness = preset.roughness;
        mesh.material.sheen = preset.sheen * 0.8;
        mesh.material.needsUpdate = true;
      }
    }
  }

  async function loadProductAsset({ modelUrl, textureUrl, backTextureUrl, product }) {
    const [entry, texture, backTexture] = await Promise.all([
      loadModel(modelUrl),
      textureUrl ? loadTexture(textureUrl) : Promise.resolve(null),
      backTextureUrl ? loadTexture(backTextureUrl).catch(() => null) : Promise.resolve(null)
    ]);
    applyTexture(entry, texture, backTexture, product, modelUrl);
    return entry;
  }

  function disposeAll() {
    isDisposed = true;
    for (const entry of loadedModels) {
      disposeModelEntry(entry);
      if (entry.tiledMaps) {
        entry.tiledMaps.forEach((map) => map.dispose());
      }
    }
    loadedModels.clear();
    modelCache.clear();

    for (const mat of createdMaterials) {
      mat.dispose();
    }
    createdMaterials.clear();

    for (const tex of loadedTextures) {
      tex.dispose();
    }
    loadedTextures.clear();
    textureCache.clear();

    for (const tex of borrowedTextures) {
      tex.dispose();
    }
    borrowedTextures.clear();

    weaveMaps.normalMap.dispose();
    weaveMaps.roughnessMap.dispose();
  }

  return {
    loadProductAsset,
    disposeAll
  };
}
