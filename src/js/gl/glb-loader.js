/* Pemuat model GLB (glTF 2.0 biner) tanpa pustaka eksternal.
   Membaca seluruh mesh pada scene, menerapkan transformasi node, lalu menggabungkannya menjadi satu
   set buffer (POSITION, NORMAL, TEXCOORD_0, indeks) beserta bounding box untuk pembingkaian kamera. */

(function initGLBLoader() {
  const M = window.BatikGLMath.mat4;

  const COMPONENT = {
    5120: { size: 1, get: "getInt8" },
    5121: { size: 1, get: "getUint8" },
    5122: { size: 2, get: "getInt16" },
    5123: { size: 2, get: "getUint16" },
    5125: { size: 4, get: "getUint32" },
    5126: { size: 4, get: "getFloat32" }
  };
  const TYPE_COUNT = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
  const NORMALIZE_DIV = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 };

  function parseContainer(buffer) {
    const view = new DataView(buffer);
    if (buffer.byteLength < 20 || view.getUint32(0, true) !== 0x46546c67) {
      throw new Error("Berkas bukan format GLB yang valid");
    }
    const total = Math.min(view.getUint32(8, true), buffer.byteLength);
    let offset = 12;
    let json = null;
    let bin = null;
    while (offset + 8 <= total) {
      const length = view.getUint32(offset, true);
      const type = view.getUint32(offset + 4, true);
      const start = offset + 8;
      if (type === 0x4e4f534a) {
        json = JSON.parse(new TextDecoder("utf-8").decode(new Uint8Array(buffer, start, length)));
      } else if (type === 0x004e4942 && !bin) {
        bin = new DataView(buffer, start, length);
      }
      offset = start + length + ((4 - (length % 4)) % 4);
    }
    if (!json || !bin) throw new Error("GLB tidak memiliki data JSON/BIN");
    return { json, bin };
  }

  function readAccessor(json, bin, index) {
    const acc = json.accessors[index];
    if (acc.bufferView === undefined) throw new Error("Accessor tanpa bufferView tidak didukung");
    const bv = json.bufferViews[acc.bufferView];
    const comp = COMPONENT[acc.componentType];
    const n = TYPE_COUNT[acc.type];
    const stride = bv.byteStride || comp.size * n;
    const start = (bv.byteOffset || 0) + (acc.byteOffset || 0);
    const out = new Float32Array(acc.count * n);
    const div = acc.normalized ? NORMALIZE_DIV[acc.componentType] : 0;
    const isInt = acc.componentType !== 5126;
    for (let i = 0; i < acc.count; i++) {
      for (let k = 0; k < n; k++) {
        const raw = bin[comp.get](start + i * stride + k * comp.size, true);
        out[i * n + k] = div ? Math.max(raw / div, -1) : raw;
      }
    }
    return { data: out, count: acc.count, isInt };
  }

  function nodeMatrix(node) {
    if (node.matrix) return new Float32Array(node.matrix);
    return M.fromTRS(
      node.translation || [0, 0, 0],
      node.rotation || [0, 0, 0, 1],
      node.scale || [1, 1, 1]
    );
  }

  function computeNormals(positions, indices) {
    const normals = new Float32Array(positions.length);
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i] * 3, b = indices[i + 1] * 3, c = indices[i + 2] * 3;
      const ux = positions[b] - positions[a], uy = positions[b + 1] - positions[a + 1], uz = positions[b + 2] - positions[a + 2];
      const vx = positions[c] - positions[a], vy = positions[c + 1] - positions[a + 1], vz = positions[c + 2] - positions[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (const v of [a, b, c]) {
        normals[v] += nx;
        normals[v + 1] += ny;
        normals[v + 2] += nz;
      }
    }
    for (let i = 0; i < normals.length; i += 3) {
      const len = Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1;
      normals[i] /= len;
      normals[i + 1] /= len;
      normals[i + 2] /= len;
    }
    return normals;
  }

  function parse(buffer) {
    const { json, bin } = parseContainer(buffer);
    const sceneIndex = json.scene !== undefined ? json.scene : 0;
    const roots = (json.scenes && json.scenes[sceneIndex] && json.scenes[sceneIndex].nodes) || [0];

    const chunks = [];
    function visit(nodeIndex, parentMatrix) {
      const node = json.nodes[nodeIndex];
      const world = M.multiply(parentMatrix, nodeMatrix(node));
      if (node.mesh !== undefined) {
        for (const prim of json.meshes[node.mesh].primitives) {
          if (prim.mode !== undefined && prim.mode !== 4) continue; // hanya TRIANGLES
          chunks.push({ prim, world });
        }
      }
      (node.children || []).forEach((child) => visit(child, world));
    }
    roots.forEach((r) => visit(r, M.identity()));
    if (chunks.length === 0) throw new Error("GLB tidak berisi mesh segitiga");

    const posParts = [];
    const norParts = [];
    const uvParts = [];
    const idxParts = [];
    let vertexBase = 0;

    for (const { prim, world } of chunks) {
      const pos = readAccessor(json, bin, prim.attributes.POSITION);
      const count = pos.count;
      let indices;
      if (prim.indices !== undefined) {
        indices = Uint32Array.from(readAccessor(json, bin, prim.indices).data);
      } else {
        indices = Uint32Array.from({ length: count }, (_, i) => i);
      }

      const nor = prim.attributes.NORMAL !== undefined
        ? readAccessor(json, bin, prim.attributes.NORMAL).data
        : computeNormals(pos.data, indices);
      const uv = prim.attributes.TEXCOORD_0 !== undefined
        ? readAccessor(json, bin, prim.attributes.TEXCOORD_0).data
        : new Float32Array(count * 2);

      const p = new Float32Array(count * 3);
      const nn = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const tp = M.transformPoint(world, [pos.data[i * 3], pos.data[i * 3 + 1], pos.data[i * 3 + 2]]);
        p.set(tp, i * 3);
        const tn = M.transformDirection(world, [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]]);
        const len = Math.hypot(tn[0], tn[1], tn[2]) || 1;
        nn.set([tn[0] / len, tn[1] / len, tn[2] / len], i * 3);
      }

      posParts.push(p);
      norParts.push(nn);
      uvParts.push(uv);
      idxParts.push(indices.map((v) => v + vertexBase));
      vertexBase += count;
    }

    const concat = (parts, Ctor) => {
      const total = parts.reduce((s, a) => s + a.length, 0);
      const out = new Ctor(total);
      let o = 0;
      parts.forEach((a) => {
        out.set(a, o);
        o += a.length;
      });
      return out;
    };

    const positions = concat(posParts, Float32Array);
    const normals = concat(norParts, Float32Array);
    const uvs = concat(uvParts, Float32Array);
    const indices32 = concat(idxParts, Uint32Array);
    const indices = vertexBase <= 65535 ? Uint16Array.from(indices32) : indices32;

    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < positions.length; i += 3) {
      for (let k = 0; k < 3; k++) {
        min[k] = Math.min(min[k], positions[i + k]);
        max[k] = Math.max(max[k], positions[i + k]);
      }
    }
    const center = min.map((v, k) => (v + max[k]) / 2);
    let radius = 0;
    for (let i = 0; i < positions.length; i += 3) {
      radius = Math.max(
        radius,
        Math.hypot(positions[i] - center[0], positions[i + 1] - center[1], positions[i + 2] - center[2])
      );
    }

    return {
      positions,
      normals,
      uvs,
      indices,
      vertexCount: vertexBase,
      bbox: { min, max, center, radius: radius || 1 }
    };
  }

  const cache = new Map();

  function load(url) {
    if (!cache.has(url)) {
      const promise = fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error(`Model gagal dimuat (${res.status})`);
          return res.arrayBuffer();
        })
        .then(parse)
        .catch((err) => {
          cache.delete(url);
          throw err;
        });
      cache.set(url, promise);
    }
    return cache.get(url);
  }

  window.BatikGLBLoader = { load, parse };
})();
