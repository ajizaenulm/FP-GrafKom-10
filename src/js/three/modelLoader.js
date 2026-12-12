import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const TARGET_MODEL_SIZE = 1.95;

// [fn] resolveMotifTiles: berapa kali motif sebaiknya tampil melintang pada tiap bentuk
// Nilainya berupa jumlah ubin, bukan repeat mentah, karena tiap model punya rentang UV berbeda.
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

// [fn] measureUvSpan: ukur rentang UV terbesar; dipakai agar kepadatan motif seragam antar model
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

// [fn] resolveTextureRepeat: repeat = ubin yang diinginkan / rentang UV model
function resolveTextureRepeat(modelUrl, uvSpan) {
  const tiles = resolveMotifTiles(modelUrl);
  const repeat = tiles / (uvSpan || 1);
  return Math.max(0.05, Math.min(repeat, 8));
}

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
    mat.dispose();
  }
}

// [fn] resolveFabricPreset: tentukan parameter PBR kain & sisi belakang dari metadata bahan/teknik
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

  // Batik Tulis (nerusi) tembus dua sisi sehingga sisi belakang lebih mendekati sisi depan
  if (teknik.includes("tulis") && !teknik.includes("cap")) {
    preset.backAttenuation = 0.93;
    preset.backSaturation = 0.90;
  }

  return preset;
}

// [fn] createProceduralWeaveMaps: buat normalMap & roughnessMap tenunan katun prosedural
function createProceduralWeaveMaps(maxAnisotropy) {
  const size = 128;
  const threads = 8; // jumlah pasang benang pakan/lungsi per ubin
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

      // Tambah mikro-variasi deterministik agar serat tidak terlalu steril
      const grain = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const noise = (grain - Math.floor(grain) - 0.5) * 0.08;
      heights[y * size + x] = Math.max(0, Math.min(1, weaveHeight + noise));
    }
  }

  // Normal map (tangent space) dari gradien heightfield
  const normalCanvas = document.createElement("canvas");
  normalCanvas.width = size;
  normalCanvas.height = size;
  const nCtx = normalCanvas.getContext("2d");
  const nImg = nCtx.createImageData(size, size);

  // Roughness map dari tinggi serat (cekungan antar benang sedikit lebih kasar)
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

// [fn] attachBackfaceShader: dukung teksturBelakang atau peredaman halus pada sisi belakang kain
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

// [fn] createModelLoader: buat loader .glb & tekstur beserta cache dan material kain PBR
export function createModelLoader(renderer) {
  const gltfLoader = new GLTFLoader();
  const textureLoader = new THREE.TextureLoader();
  textureLoader.setCrossOrigin("anonymous");

  const modelCache = new Map();
  const textureCache = new Map();
  const createdMaterials = new Set();

  const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy() || 4, 8);
  const weaveMaps = createProceduralWeaveMaps(maxAnisotropy);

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

  // [fn] normalizeModel: pusatkan pivot, normalkan skala, aktifkan bayangan, dan siapkan PBR kain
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

    // Siapkan material PBR terkendali untuk setiap mesh agar pergantian motif cepat & bebas leak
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
      // Nonaktifkan receiveShadow pada kain tipis DoubleSide agar tidak muncul artefak belang di lipatan
      child.receiveShadow = !isCloth;

      const hasUv = Boolean(child.geometry?.attributes?.uv);
      if (!hasUv) return;

      if (isCloth && clothMaterial) {
        disposeMaterial(child.material);
        child.material = clothMaterial;
        targetMeshes.push(child);
      } else {
        // Best-effort untuk model pakaian/tas: gunakan MeshPhysicalMaterial kain ringan
        const sourceMat = Array.isArray(child.material) ? child.material[0] : child.material;
        const nextMat = new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          roughness: 0.90,
          metalness: 0.0,
          sheen: 0.12,
          sheenRoughness: 0.84,
          sheenColor: new THREE.Color(0xeae2d6),
          normalMap: sourceMat?.normalMap || weaveMaps.normalMap,
          normalScale: new THREE.Vector2(0.12, 0.12),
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
      normalizedHalfHeight,
      targetMeshes,
      uvSpan: measureUvSpan(targetMeshes),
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

  // [fn] applyTexture: tempelkan tekstur motif, preset bahan, dan sisi belakang ke material model
  function applyTexture(entry, texture, backTexture, product, modelUrl) {
    if (!entry) return;
    const preset = resolveFabricPreset(product);
    const repeat = resolveTextureRepeat(modelUrl, entry.uvSpan);

    // Tekstur cache dipakai bersama; clone bila perlu diulang agar model lain tidak ikut berubah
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

  // [fn] loadProductAsset: muat model + tekstur depan & belakang produk sekaligus
  async function loadProductAsset({ modelUrl, textureUrl, backTextureUrl, product }) {
    const [entry, texture, backTexture] = await Promise.all([
      loadModel(modelUrl),
      loadTexture(textureUrl).catch(() => null),
      backTextureUrl ? loadTexture(backTextureUrl).catch(() => null) : Promise.resolve(null)
    ]);
    applyTexture(entry, texture, backTexture, product, modelUrl);
    return entry;
  }

  // [fn] disposeAll: bersihkan seluruh cache geometri, material, dan tekstur (termasuk prosedural)
  function disposeAll() {
    for (const entry of modelCache.values()) {
      entry.pivot.traverse((child) => {
        if (child.isMesh && child.geometry) {
          child.geometry.dispose();
        }
      });
      if (entry.tiledMaps) {
        entry.tiledMaps.forEach((map) => map.dispose());
      }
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

    weaveMaps.normalMap.dispose();
    weaveMaps.roughnessMap.dispose();
  }

  return {
    loadProductAsset,
    disposeAll
  };
}
