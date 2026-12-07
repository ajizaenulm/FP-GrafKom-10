/* Renderer WebGL: shader pencahayaan kain, pemetaan tekstur batik, dan penggambaran mesh.

   Pencahayaan (dihitung di ruang kamera, sehingga kain selalu terang saat diputar):
   - ambient hemisfer lembut
   - key light dari atas-samping + fill light dari sisi berlawanan (difus dengan wrap, cocok untuk kain)
   - highlight Blinn-Phong tipis (kekasaran tinggi) + sheen tepi halus
   Tekstur dibaca sebagai sRGB lalu diubah ke linear, dan hasil akhir dikembalikan ke sRGB (gamma). */

(function initGLRenderer() {
  const VERTEX_SRC = `
    attribute vec3 aPosition;
    attribute vec3 aNormal;
    attribute vec2 aUv;
    uniform mat4 uModel;
    uniform mat4 uView;
    uniform mat4 uProjection;
    uniform mat3 uNormalMatrix;
    uniform vec4 uUvTransform; // x: skala-u, y: skala-v, z: offset-u, w: offset-v
    varying vec3 vNormal;
    varying vec3 vViewPos;
    varying vec2 vUv;
    void main() {
      vec4 viewPos = uView * uModel * vec4(aPosition, 1.0);
      vViewPos = viewPos.xyz;
      vNormal = mat3(uView) * (uNormalMatrix * aNormal);
      vUv = aUv * uUvTransform.xy + uUvTransform.zw;
      gl_Position = uProjection * viewPos;
    }
  `;

  const FRAGMENT_SRC = `
    precision highp float;
    uniform sampler2D uTexture;
    uniform float uHasTexture;
    uniform vec3 uBaseColor;
    uniform float uRoughness;
    varying vec3 vNormal;
    varying vec3 vViewPos;
    varying vec2 vUv;

    vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }

    void main() {
      vec3 N = normalize(vNormal);
      if (!gl_FrontFacing) N = -N;               // kain dua sisi
      vec3 V = normalize(-vViewPos);

      vec3 albedo = uBaseColor;
      if (uHasTexture > 0.5) albedo = texture2D(uTexture, vUv).rgb;
      albedo = toLinear(albedo);

      vec3 keyDir = normalize(vec3(-0.50, 0.70, 0.60));
      vec3 fillDir = normalize(vec3(0.75, 0.10, 0.45));

      float key = clamp((dot(N, keyDir) + 0.30) / 1.30, 0.0, 1.0);    // wrap lighting
      float fill = clamp((dot(N, fillDir) + 0.30) / 1.30, 0.0, 1.0);
      vec3 ambient = mix(vec3(0.34, 0.31, 0.29), vec3(0.50, 0.50, 0.52), N.y * 0.5 + 0.5);

      vec3 light = ambient + key * vec3(0.78, 0.76, 0.72) + fill * vec3(0.20, 0.21, 0.24);
      vec3 color = albedo * light;

      vec3 H = normalize(keyDir + V);
      float shininess = mix(6.0, 48.0, 1.0 - uRoughness);
      float spec = pow(max(dot(N, H), 0.0), shininess) * (1.0 - uRoughness) * 0.35;
      float sheen = pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.07;
      color += vec3(spec + sheen);

      color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));
      gl_FragColor = vec4(color, 1.0);
    }
  `;

  function isPowerOfTwo(v) {
    return (v & (v - 1)) === 0 && v > 0;
  }

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      const opts = { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" };
      this.gl = canvas.getContext("webgl2", opts) || canvas.getContext("webgl", opts);
      if (!this.gl) throw new Error("WebGL tidak tersedia");
      this.isWebGL2 = typeof WebGL2RenderingContext !== "undefined" && this.gl instanceof WebGL2RenderingContext;
      this.maxTextureSize = this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE);
      this.anisotropyExt =
        this.gl.getExtension("EXT_texture_filter_anisotropic") ||
        this.gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
      if (!this.isWebGL2) this.gl.getExtension("OES_element_index_uint");

      this.program = this.createProgram(VERTEX_SRC, FRAGMENT_SRC);
      const gl = this.gl;
      this.attr = {
        position: gl.getAttribLocation(this.program, "aPosition"),
        normal: gl.getAttribLocation(this.program, "aNormal"),
        uv: gl.getAttribLocation(this.program, "aUv")
      };
      this.uniform = {};
      [
        "uModel", "uView", "uProjection", "uNormalMatrix", "uUvTransform",
        "uTexture", "uHasTexture", "uBaseColor", "uRoughness"
      ].forEach((name) => {
        this.uniform[name] = gl.getUniformLocation(this.program, name);
      });

      this.mesh = null;
      this.texture = null;
    }

    compile(type, source) {
      const gl = this.gl;
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw new Error("Shader gagal dikompilasi: " + log);
      }
      return shader;
    }

    createProgram(vsSource, fsSource) {
      const gl = this.gl;
      const program = gl.createProgram();
      gl.attachShader(program, this.compile(gl.VERTEX_SHADER, vsSource));
      gl.attachShader(program, this.compile(gl.FRAGMENT_SHADER, fsSource));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error("Program shader gagal di-link: " + gl.getProgramInfoLog(program));
      }
      return program;
    }

    setMesh(model) {
      const gl = this.gl;
      this.disposeMesh();
      const makeBuffer = (target, data) => {
        const buf = gl.createBuffer();
        gl.bindBuffer(target, buf);
        gl.bufferData(target, data, gl.STATIC_DRAW);
        return buf;
      };
      this.mesh = {
        position: makeBuffer(gl.ARRAY_BUFFER, model.positions),
        normal: makeBuffer(gl.ARRAY_BUFFER, model.normals),
        uv: makeBuffer(gl.ARRAY_BUFFER, model.uvs),
        index: makeBuffer(gl.ELEMENT_ARRAY_BUFFER, model.indices),
        indexCount: model.indices.length,
        indexType: model.indices instanceof Uint16Array ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT
      };
    }

    disposeMesh() {
      if (!this.mesh) return;
      const gl = this.gl;
      [this.mesh.position, this.mesh.normal, this.mesh.uv, this.mesh.index].forEach((b) => gl.deleteBuffer(b));
      this.mesh = null;
    }

    /* Mengunggah gambar sebagai tekstur. Pada WebGL2 ukuran apa pun boleh berulang (repeat);
       pada WebGL1 gambar disamplekan ulang ke ukuran pangkat-dua agar dapat berulang & di-mipmap. */
    createTexture(image) {
      const gl = this.gl;
      let source = image;
      let w = image.naturalWidth || image.width;
      let h = image.naturalHeight || image.height;

      const limit = Math.min(this.maxTextureSize, 2048);
      const needsPot = !this.isWebGL2 && !(isPowerOfTwo(w) && isPowerOfTwo(h));
      if (w > limit || h > limit || needsPot) {
        const scale = Math.min(1, limit / Math.max(w, h));
        let tw = Math.max(1, Math.round(w * scale));
        let th = Math.max(1, Math.round(h * scale));
        if (needsPot) {
          const pot = (v) => Math.min(limit, 1 << Math.round(Math.log2(v)));
          tw = pot(tw);
          th = pot(th);
        }
        const c = document.createElement("canvas");
        c.width = tw;
        c.height = th;
        c.getContext("2d").drawImage(image, 0, 0, tw, th);
        source = c;
      }

      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); // UV glTF berpangkal di kiri-atas gambar
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      // Pengulangan cermin menyembunyikan sambungan foto batik yang bukan pola seamless
      const wrap = this.isWebGL2 || (isPowerOfTwo(source.width) && isPowerOfTwo(source.height))
        ? gl.MIRRORED_REPEAT
        : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      if (this.anisotropyExt) {
        const max = gl.getParameter(this.anisotropyExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
        gl.texParameterf(gl.TEXTURE_2D, this.anisotropyExt.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, max));
      }
      return tex;
    }

    setTexture(image) {
      const gl = this.gl;
      const next = image ? this.createTexture(image) : null;
      if (this.texture) gl.deleteTexture(this.texture);
      this.texture = next;
    }

    resize(width, height) {
      if (this.canvas.width !== width || this.canvas.height !== height) {
        this.canvas.width = width;
        this.canvas.height = height;
      }
      this.gl.viewport(0, 0, width, height);
    }

    draw(params) {
      const gl = this.gl;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (!this.mesh) return;

      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE); // kain dua sisi
      gl.useProgram(this.program);

      gl.uniformMatrix4fv(this.uniform.uModel, false, params.model);
      gl.uniformMatrix4fv(this.uniform.uView, false, params.view);
      gl.uniformMatrix4fv(this.uniform.uProjection, false, params.projection);
      gl.uniformMatrix3fv(this.uniform.uNormalMatrix, false, params.normalMatrix);
      gl.uniform4fv(this.uniform.uUvTransform, params.uvTransform);
      gl.uniform3fv(this.uniform.uBaseColor, params.baseColor);
      gl.uniform1f(this.uniform.uRoughness, params.roughness);

      const hasTex = Boolean(this.texture);
      gl.uniform1f(this.uniform.uHasTexture, hasTex ? 1 : 0);
      if (hasTex) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.texture);
        gl.uniform1i(this.uniform.uTexture, 0);
      }

      const bind = (buffer, loc, size) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      };
      bind(this.mesh.position, this.attr.position, 3);
      bind(this.mesh.normal, this.attr.normal, 3);
      bind(this.mesh.uv, this.attr.uv, 2);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.mesh.index);
      gl.drawElements(gl.TRIANGLES, this.mesh.indexCount, this.mesh.indexType, 0);
    }

    dispose() {
      const gl = this.gl;
      this.disposeMesh();
      if (this.texture) gl.deleteTexture(this.texture);
      this.texture = null;
      gl.deleteProgram(this.program);
    }
  }

  window.BatikGLRenderer = Renderer;
})();
