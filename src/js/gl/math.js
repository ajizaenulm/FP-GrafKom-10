/* Matematika grafika: matriks 4x4 (kolom-mayor, konvensi WebGL) dan 3x3.
   Dipakai untuk transformasi model (translasi, rotasi, skala), kamera (lookAt), dan proyeksi perspektif. */

(function initGLMath() {
  const mat4 = {
    identity() {
      return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    },

    // out = a * b  (b diterapkan lebih dulu pada vektor)
    multiply(a, b) {
      const out = new Float32Array(16);
      for (let c = 0; c < 4; c++) {
        for (let r = 0; r < 4; r++) {
          out[c * 4 + r] =
            a[r] * b[c * 4] +
            a[4 + r] * b[c * 4 + 1] +
            a[8 + r] * b[c * 4 + 2] +
            a[12 + r] * b[c * 4 + 3];
        }
      }
      return out;
    },

    translation(x, y, z) {
      const m = mat4.identity();
      m[12] = x;
      m[13] = y;
      m[14] = z;
      return m;
    },

    scaling(x, y, z) {
      const m = mat4.identity();
      m[0] = x;
      m[5] = y;
      m[10] = z;
      return m;
    },

    rotationX(rad) {
      const c = Math.cos(rad);
      const s = Math.sin(rad);
      const m = mat4.identity();
      m[5] = c;
      m[6] = s;
      m[9] = -s;
      m[10] = c;
      return m;
    },

    rotationY(rad) {
      const c = Math.cos(rad);
      const s = Math.sin(rad);
      const m = mat4.identity();
      m[0] = c;
      m[2] = -s;
      m[8] = s;
      m[10] = c;
      return m;
    },

    perspective(fovY, aspect, near, far) {
      const f = 1 / Math.tan(fovY / 2);
      const nf = 1 / (near - far);
      const m = new Float32Array(16);
      m[0] = f / aspect;
      m[5] = f;
      m[10] = (far + near) * nf;
      m[11] = -1;
      m[14] = 2 * far * near * nf;
      return m;
    },

    // Matriks dari translasi, rotasi (kuaternion), skala: M = T * R * S
    fromTRS(t, q, s) {
      const [x, y, z, w] = q;
      const x2 = x + x, y2 = y + y, z2 = z + z;
      const xx = x * x2, xy = x * y2, xz = x * z2;
      const yy = y * y2, yz = y * z2, zz = z * z2;
      const wx = w * x2, wy = w * y2, wz = w * z2;
      return new Float32Array([
        (1 - (yy + zz)) * s[0], (xy + wz) * s[0], (xz - wy) * s[0], 0,
        (xy - wz) * s[1], (1 - (xx + zz)) * s[1], (yz + wx) * s[1], 0,
        (xz + wy) * s[2], (yz - wx) * s[2], (1 - (xx + yy)) * s[2], 0,
        t[0], t[1], t[2], 1
      ]);
    },

    transformPoint(m, p) {
      return [
        m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
        m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
        m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]
      ];
    },

    transformDirection(m, d) {
      return [
        m[0] * d[0] + m[4] * d[1] + m[8] * d[2],
        m[1] * d[0] + m[5] * d[1] + m[9] * d[2],
        m[2] * d[0] + m[6] * d[1] + m[10] * d[2]
      ];
    },

    // Matriks normal (3x3, kolom-mayor) = kofaktor dari 3x3 kiri-atas matriks m.
    // Kofaktor setara dengan inverse-transpose (hingga faktor skala yang dinormalisasi di shader).
    normalMatrix(m) {
      const a00 = m[0], a01 = m[1], a02 = m[2];
      const a10 = m[4], a11 = m[5], a12 = m[6];
      const a20 = m[8], a21 = m[9], a22 = m[10];
      return new Float32Array([
        a11 * a22 - a12 * a21, a12 * a20 - a10 * a22, a10 * a21 - a11 * a20,
        a02 * a21 - a01 * a22, a00 * a22 - a02 * a20, a01 * a20 - a00 * a21,
        a01 * a12 - a02 * a11, a02 * a10 - a00 * a12, a00 * a11 - a01 * a10
      ]);
    }
  };

  window.BatikGLMath = { mat4 };
})();
