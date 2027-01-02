// A thin layer over WebGL 2: programs, textures, buffers.
export class GL {
  constructor(canvas, opt) { const g = this.g = canvas.getContext('webgl2', opt); if (!g) throw new Error('nogl'); g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'); g.getExtension('OES_texture_float_linear'); this.fast = g.getExtension('KHR_parallel_shader_compile'); this.aniso = g.getExtension('EXT_texture_filter_anisotropic'); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); }
  // start compiling; the answer is read later so several can compile at once
  program(name, vs, fs) { const g = this.g, p = g.createProgram(); const sh = [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]].map(([t, s]) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); return o; }); g.linkProgram(p); return { p, sh, name, u: null }; }
  async ready(pr) {
    const g = this.g; if (this.fast) while (!g.getProgramParameter(pr.p, this.fast.COMPLETION_STATUS_KHR)) { if (g.isContextLost()) throw new Error('lost'); await new Promise((r) => setTimeout(r, 15)); }
    if (!g.getProgramParameter(pr.p, g.LINK_STATUS)) throw new Error(pr.name + ': ' + pr.sh.map((s) => g.getShaderInfoLog(s)).join('\n') + g.getProgramInfoLog(pr.p));
    pr.u = {}; let unit = 0; const n = g.getProgramParameter(pr.p, g.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = g.getActiveUniform(pr.p, i), k = a.name.replace('[0]', ''), tex = [g.SAMPLER_2D, g.SAMPLER_3D, g.SAMPLER_2D_ARRAY, g.UNSIGNED_INT_SAMPLER_2D].includes(a.type); pr.u[k] = { l: g.getUniformLocation(pr.p, a.name), t: a.type, unit: tex ? unit++ : -1 }; }
    g.useProgram(pr.p); for (const u of Object.values(pr.u)) if (u.unit >= 0) g.uniform1i(u.l, u.unit); return pr;
  }
  use(pr, ...sets) {
    const g = this.g; g.useProgram(pr.p);
    for (const s of sets) for (const k in s) { const u = pr.u[k]; if (!u) continue; const v = s[k];
      if (u.unit >= 0) { g.activeTexture(g.TEXTURE0 + u.unit); g.bindTexture(v.k, v.t); continue; }
      switch (u.t) { case g.FLOAT: v.length ? g.uniform1fv(u.l, v) : g.uniform1f(u.l, v); break; case g.INT: case g.BOOL: g.uniform1i(u.l, v); break; case g.FLOAT_VEC2: g.uniform2fv(u.l, v); break; case g.FLOAT_VEC3: g.uniform3fv(u.l, v); break; case g.FLOAT_VEC4: g.uniform4fv(u.l, v); break; case g.FLOAT_MAT4: g.uniformMatrix4fv(u.l, false, v); } }
  }
  tex(k, inner, w, h, d, fmt, type, data, filter = this.g.NEAREST, wrap = this.g.CLAMP_TO_EDGE, levels = 1) {
    const g = this.g, t = g.createTexture(); g.bindTexture(k, t); const three = k !== g.TEXTURE_2D;
    three ? g.texStorage3D(k, levels, inner, w, h, d) : g.texStorage2D(k, levels, inner, w, h);
    if (data) three ? g.texSubImage3D(k, 0, 0, 0, 0, w, h, d, fmt, type, data) : g.texSubImage2D(k, 0, 0, 0, w, h, fmt, type, data);
    g.texParameteri(k, g.TEXTURE_MAG_FILTER, filter); g.texParameteri(k, g.TEXTURE_MIN_FILTER, levels > 1 ? g.LINEAR_MIPMAP_LINEAR : filter); g.texParameteri(k, g.TEXTURE_WRAP_S, wrap); g.texParameteri(k, g.TEXTURE_WRAP_T, wrap); return { k, t };
  }
  // strips of square pictures -> one stack
  async stack(strips, size, wrap, maxLod) {
    const g = this.g, n = strips.reduce((a, s) => a + s.n, 0), levels = Math.log2(size) + 1, t = this.tex(g.TEXTURE_2D_ARRAY, g.RGBA8, size, size, n, g.RGBA, g.UNSIGNED_BYTE, null, g.LINEAR, wrap, levels); let z = 0;
    for (const s of strips) { for (let i = 0; i < s.n; i++) { const one = await createImageBitmap(s.img, 0, i * size, size, size, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); g.bindTexture(t.k, t.t); g.texSubImage3D(t.k, 0, 0, 0, z++, size, size, 1, g.RGBA, g.UNSIGNED_BYTE, one); one.close(); } s.img.close(); }
    g.bindTexture(t.k, t.t); g.generateMipmap(t.k); if (maxLod) g.texParameterf(t.k, g.TEXTURE_MAX_LOD, maxLod); if (this.aniso) g.texParameterf(t.k, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t;
  }
  // parts: [data, stride, [[slot, size, type, normalised, offset, whole numbers?, per copy?]...]]
  mesh(parts, idx) {
    const g = this.g, vao = g.createVertexArray(), bufs = []; g.bindVertexArray(vao);
    for (const [data, stride, at, use] of parts) { const b = g.createBuffer(); bufs.push(b); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, data, use || g.STATIC_DRAW); for (const [l, n, t, nz, o, whole, per] of at) { g.enableVertexAttribArray(l); whole ? g.vertexAttribIPointer(l, n, t, stride, o) : g.vertexAttribPointer(l, n, t, !!nz, stride, o); if (per) g.vertexAttribDivisor(l, 1); } }
    if (idx) { const b = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, b); g.bufferData(g.ELEMENT_ARRAY_BUFFER, idx, g.STATIC_DRAW); } g.bindVertexArray(null); return { vao, bufs, n: idx ? idx.length : 0, type: idx instanceof Uint16Array ? g.UNSIGNED_SHORT : g.UNSIGNED_INT };
  }
  city(s) { const g = this.g; return Object.assign(this.mesh([[s.buf, 32, [[0, 3, g.FLOAT, 0, 0], [1, 3, g.BYTE, 1, 12], [2, 2, g.SHORT, 0, 16], [3, 4, g.UNSIGNED_BYTE, 1, 20], [4, 4, g.UNSIGNED_BYTE, 1, 24], [5, 4, g.UNSIGNED_BYTE, 0, 28, 1]]]], s.idx), { chunks: s.chunks }); }
}
