// Ajudantes de WebGL2: programas, texturas, alvos de renderização.
export let gl = null;
export function initGL(canvas) {
  gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false, desynchronized: false });
  if (!gl) throw new Error('Este aparelho não oferece WebGL2.'); gl.getExtension('EXT_color_buffer_float'); return gl;
}
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DArray; precision highp sampler2DShadow;
`;
export class Prog {
  constructor(name, vs, fs, defs = {}) {
    this.name = name; const d = HEAD + Object.entries(defs).filter(([, v]) => v !== false && v !== undefined).map(([k, v]) => `#define ${k} ${v === true ? 1 : v}\n`).join('');
    const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, d + s); gl.compileShader(o); return o; };
    this.p = gl.createProgram(); this.sh = [mk(gl.VERTEX_SHADER, vs), mk(gl.FRAGMENT_SHADER, fs)]; this.sh.forEach(s => gl.attachShader(this.p, s)); gl.linkProgram(this.p); this.u = null;
  }
  ready() { // conferido só no primeiro uso, para o navegador compilar em paralelo
    if (this.u) return this; if (!gl.getProgramParameter(this.p, gl.LINK_STATUS)) throw new Error('shader ' + this.name + ': ' + (this.sh.map(s => gl.getShaderInfoLog(s)).join('\n') || gl.getProgramInfoLog(this.p)));
    this.u = {}; const n = gl.getProgramParameter(this.p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(this.p, i), k = a.name.replace(/\[0\]$/, ''); this.u[k] = gl.getUniformLocation(this.p, a.name); } this.sh.forEach(s => gl.deleteShader(s)); return this;
  }
  use() { this.ready(); gl.useProgram(this.p); return this.u; }
}
export function tex2D(img, o = {}) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !!o.flip); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); const f = o.srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8; if (img.data) gl.texImage2D(gl.TEXTURE_2D, 0, f, img.width, img.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, img.data); else gl.texImage2D(gl.TEXTURE_2D, 0, f, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  const w = o.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (o.mip !== false) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (o.maxLod !== undefined) gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, o.maxLod); aniso(gl.TEXTURE_2D, o.aniso ?? 2); } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); return t; }
export function aniso(target, n) { const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e && n > 1) gl.texParameterf(target, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(n, gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }
export function texArray(size, layers, srgb, an) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(size) + 1, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, size, size, layers); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); aniso(gl.TEXTURE_2D_ARRAY, an); return t; }
export function target(w, h, o = {}) { // alvo: cor (textura) + profundidade; com MSAA opcional
  const T = { w, h, samples: o.samples || 0 }; T.fb = gl.createFramebuffer(); T.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, T.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, T.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.tex, 0); T.rb = [];
  if (T.samples) { T.ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, T.ms); const c = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, T.samples, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); T.rb.push(c); }
  if (o.depth) { const d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); if (T.samples) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, T.samples, gl.DEPTH_COMPONENT24, w, h); else gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); T.rb.push(d); }
  const s = gl.checkFramebufferStatus(gl.FRAMEBUFFER); if (s !== gl.FRAMEBUFFER_COMPLETE) { if (T.samples) { freeTarget(T); return target(w, h, { ...o, samples: 0 }); } throw new Error('framebuffer ' + s); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); return T;
}
export function freeTarget(T) { if (!T) return; gl.deleteTexture(T.tex); gl.deleteFramebuffer(T.fb); if (T.ms) gl.deleteFramebuffer(T.ms); T.rb.forEach(r => gl.deleteRenderbuffer(r)); }
export function resolve(T) { if (!T.samples) return; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.fb); gl.blitFramebuffer(0, 0, T.w, T.h, 0, 0, T.w, T.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); }
export function shadowMap(size) { const T = { size }; T.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, T.tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v); T.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, T.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, T.tex, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return T; }
export function buffer(data, kind) { const b = gl.createBuffer(); kind ??= gl.ARRAY_BUFFER; gl.bindBuffer(kind, b); gl.bufferData(kind, data, gl.STATIC_DRAW); return b; }
let quadV = null; export function fullscreen() { if (!quadV) quadV = gl.createVertexArray(); gl.bindVertexArray(quadV); gl.drawArrays(gl.TRIANGLES, 0, 3); }
export const QUAD = `out vec2 vUv; void main(){ vec2 p = vec2(float((gl_VertexID<<1)&2), float(gl_VertexID&2)); vUv = p; gl_Position = vec4(p*2.-1., 0., 1.); }`;
