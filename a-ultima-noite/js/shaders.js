// GLSL do jogo. Um "uber shader" cobre arquitetura, móveis, objetos dinâmicos, decalques, vidro e criatura.
export const COMMON = `
const float PI = 3.14159265;
float sat(float x){ return clamp(x, 0., 1.); }
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
`;
export const WORLD_VS = `
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec2 aUv; layout(location=3) in vec4 aMat; layout(location=4) in vec4 aTint;
layout(location=5) in vec4 aL0; layout(location=6) in vec2 aL1; layout(location=7) in vec2 aUv2;
uniform mat4 uVP, uFM; uniform vec4 uO; uniform vec3 uEmF; // x: emergência, y: energia, z: extra
#if defined(DYN) || defined(SKIN)
uniform mat4 uM; uniform vec3 uAC[6];
#endif
#ifdef SKIN
layout(location=8) in vec4 aJ; layout(location=9) in vec4 aW; uniform mat4 uB[JOINTS];
#endif
out vec3 vW, vN; out vec2 vUv; flat out vec2 vLay; out vec2 vWw; out vec3 vT; out vec4 vF; out float vEm;
#ifdef ARCH
out vec2 vUv2;
#else
out vec3 vE; out vec3 vE2;
#endif
void main(){
  vec3 p = aPos * uO.w + uO.xyz, n = aNrm;
#ifdef SKIN
  mat4 S = uB[int(aJ.x)] * aW.x + uB[int(aJ.y)] * aW.y + uB[int(aJ.z)] * aW.z + uB[int(aJ.w)] * aW.w; p = (S * vec4(p, 1.)).xyz; n = mat3(S) * n;
#endif
#if defined(DYN) || defined(SKIN)
  p = (uM * vec4(p, 1.)).xyz; n = mat3(uM) * n; vec3 nn = normalize(n), q = nn * nn; ivec3 s = ivec3(nn.x < 0. ? 1 : 0, nn.y < 0. ? 3 : 2, nn.z < 0. ? 5 : 4);
  vE = q.x * uAC[s.x] + q.y * uAC[s.y] + q.z * uAC[s.z]; vE2 = vec3(0., 0., aL1.y);
#elif defined(ARCH)
  vUv2 = aUv2;
#else
  vE = aL0.rgb * aL0.rgb * 4.; vE2 = vec3(aL0.a * aL0.a * 4., aL1.x * aL1.x * 2., aL1.y);
#endif
  vW = p; vN = n; vUv = aUv * UVS; vLay = aMat.xy; vWw = aMat.zw / 255.; vT = aTint.rgb * aTint.rgb * (4. / 65025.);
  float e = aTint.a; vEm = e < .5 ? 0. : e < 127.5 ? (e - 1.) / 126. * uEmF.x : (e - 128.) / 127. * uEmF.y; vF = uFM * vec4(p, 1.); gl_Position = uVP * vec4(p, 1.);
}`;
export const WORLD_FS = COMMON + `
in vec3 vW, vN; in vec2 vUv; flat in vec2 vLay; in vec2 vWw; in vec3 vT; in vec4 vF; in float vEm;
#ifdef ARCH
in vec2 vUv2; uniform sampler2D uLm0, uLm1;
#else
in vec3 vE, vE2;
#endif
uniform sampler2DArray uAlb, uNrm; uniform sampler2D uNoise; uniform sampler2DShadow uSh; uniform samplerCube uDummy;
#ifdef DECAL
uniform sampler2D uD0, uD1;
#endif
#ifdef SKIN
uniform sampler2D uSkA, uSkN; uniform vec2 uSkin; // x: dissolução, y: brilho dos olhos
#endif
uniform vec3 uCam; uniform vec3 uSky, uPow, uEmC; uniform vec4 uRoom; // sala: céu, energia, emergência, teto
uniform vec3 uFp, uFd, uFc; uniform vec4 uFx; // lanterna: x tan externo, y ligada, z textura do mapa, w tremor
uniform vec3 uBp, uBn, uBc; // rebote falso da lanterna
uniform vec4 uPL[NPL * 2]; // luzes pontuais dinâmicas: pos.xyz, raio ; cor.rgb, _
uniform vec4 uGl[NGL * 2 + 1]; // reflexos de luminárias: pos.xyz, tam ; cor.rgb, _
uniform vec4 uFog; uniform vec3 uFogC; // densidade, altura-base, altura-queda, dispersão ; cor
uniform float uExp, uTime, uFlash; uniform vec2 uRes;
#ifdef MIRROR
uniform sampler2D uRef; uniform vec4 uMir;
#endif
#ifdef CLIP
uniform vec4 uClip;
#endif
out vec4 o;
float D(float nh, float a){ float a2 = a * a, d = nh * nh * (a2 - 1.) + 1.; return a2 / (PI * d * d + 1e-5); }
float spec(vec3 N, vec3 V, vec3 L, float r, float f0){ vec3 H = normalize(V + L); float a = max(r * r, .006), nh = sat(dot(N, H)), nl = sat(dot(N, L)), nv = sat(dot(N, V)) + .02, lh = sat(dot(L, H)); float k = a * .5 + .02; float vis = 1. / ((nl * (1. - k) + k) * (nv * (1. - k) + k) * 4.); return D(nh, a) * vis * (f0 + (1. - f0) * pow(1. - lh, 5.)) * nl; }
float shadow(vec3 q){ 
#if PCF == 0
  return texture(uSh, q);
#else
  float s = 0., r = uFx.z * (1.2 + 1.4 * PCFR), a = ign(gl_FragCoord.xy + uFx.w) * 6.2832; vec2 d = vec2(cos(a), sin(a)) * r;
  #if PCF == 1
  s = texture(uSh, q + vec3(d, 0.)) + texture(uSh, q - vec3(d, 0.)) + texture(uSh, q + vec3(-d.y, d.x, 0.)) + texture(uSh, q + vec3(d.y, -d.x, 0.)); return s * .25;
  #else
  for (int i = 0; i < 8; i++) { float f = (float(i) + .5) / 8., t = float(i) * 2.39996 + a; s += texture(uSh, q + vec3(cos(t), sin(t), 0.) * vec3(vec2(sqrt(f) * r * 1.7), 0.)); } return s * .125;
  #endif
#endif
}
vec3 film(vec3 x){ x *= uExp; vec3 a = x * (2.51 * x + .03), b = x * (2.43 * x + .59) + .14; return clamp(a / b, 0., 1.); }
float cone(float r){ return sat(exp(-r * r * 7.) * .92 + .30 * smoothstep(1., .62, r) + .10 * smoothstep(.10, 0., abs(r - .60)) * smoothstep(1., .7, r)); }
void main(){
#ifdef CLIP
  if (dot(vec4(vW, 1.), uClip) < 0.) discard;
#endif
  vec3 V = uCam - vW; float dist = length(V); V /= dist; vec3 N0 = normalize(vN);
#ifndef ARCH
  if (!gl_FrontFacing) N0 = -N0;
#endif
  vec3 alb; float rough, metal = 0., alpha = 1., emi = vEm; vec3 nt = vec3(0., 0., 1.); vec2 uv = vUv;
#ifdef SKIN
  alb = texture(uSkA, uv).rgb; alb *= alb * .40; vec4 nn = texture(uSkN, uv); nt.xy = nn.xy * 2. - 1.; rough = nn.z; emi = nn.w > .5 ? 0. : 0.;
#elif defined(DECAL)
  vec4 c = vLay.x < .5 ? texture(uD0, uv) : texture(uD1, uv); alb = c.rgb * vT; alpha = c.a; rough = vWw.y; if (vWw.x > .5) emi = abs(vEm); if (alpha < .01) discard;
#elif defined(GLASS)
  float g1 = texture(uNoise, vW.xy * .37 + vW.zz * .37).r, g2 = texture(uNoise, vec2(vW.x + vW.z, vW.y * .35) * 1.3).g; float dirt = sat(vWw.x * (g1 * 1.5 - .25) + .25 * vWw.x * g2); alb = vT * (.10 + .55 * dirt) * .5; alpha = sat(.10 + dirt * .72); rough = .08 + .5 * dirt;
#else
  vec3 ta = vec3(uv, vLay.x); vec4 a = texture(uAlb, ta), n = texture(uNrm, ta); float w = 0.;
  if (vWw.x > .004) { vec4 gn = texture(uNoise, uv * WUV + vLay.xy * .13); float m = gn.r * .72 + gn.g * .28; float th = 1. - vWw.x * 1.05; w = smoothstep(th - .07, th + .07, m + (a.r - .5) * .06); if (w > .003) { vec3 tb = vec3(uv, vLay.y); vec4 a2 = texture(uAlb, tb), n2 = texture(uNrm, tb); a = mix(a, a2, w); n = mix(n, n2, w); } }
  vec3 tt = mix(vT, vec3(1.), w * step(.5, abs(vLay.x - vLay.y)) * .75); alb = a.rgb * tt; nt.xy = n.xy * 2. - 1.; rough = n.z; metal = mix(step(12.5, vLay.x) * step(vLay.x, 13.5), step(12.5, vLay.y) * step(vLay.y, 13.5), w);
  #ifndef LOW
  float gr = texture(uNoise, vW.xz * .11 + vW.y * .07).r; alb *= .74 + .52 * gr; rough = clamp(rough + (gr - .5) * .25, .05, 1.);
  #endif
#endif
  nt.z = sqrt(max(.04, 1. - dot(nt.xy, nt.xy)));
#if defined(GLASS) || defined(NONM)
  vec3 N = N0;
#else
  vec3 d1 = dFdx(vW), d2 = dFdy(vW); vec2 t1 = dFdx(vUv), t2 = dFdy(vUv); vec3 p2 = cross(d2, N0), p1 = cross(N0, d1); vec3 T = p2 * t1.x + p1 * t2.x, B = p2 * t1.y + p1 * t2.y; float im = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12)); vec3 N = normalize(T * im * nt.x + B * im * nt.y + N0 * nt.z);
#endif
  // luz pré-calculada em camadas
#ifdef ARCH
  vec3 l0 = texture(uLm0, vUv2).rgb, l1 = texture(uLm1, vUv2).rgb; vec3 em = l1 * l1 * 4.; float sky = l0.r * l0.r * 4., pw = l0.g * l0.g * 2., ao = l0.b;
#else
  vec3 em = vE; float sky = vE2.x, pw = vE2.y, ao = vE2.z;
#endif
#ifdef DYNL
  vec3 E = em;
#else
  vec3 E = sky * uSky * uRoom.x + pw * uPow * uRoom.y + em * uEmC * uRoom.z;
#endif
  float cav = mix(1., clamp(nt.z * 1.35 - .32 + nt.y * .22, .25, 1.15), .8); E *= cav;
  float wet = 0.;
#ifdef WETS
  wet = vWw.y; 
#endif
  float f0 = .04; vec3 dif = E * alb * (1. - metal * .86), sp = vec3(0.); vec3 sc = mix(vec3(1.), alb * 3.2, metal); f0 = mix(f0, .62, metal);
#if NGL > 0
  if (rough < .55 || metal > .5) { for (int i = 0; i < NGL; i++) { vec4 g = uGl[i * 2]; if (g.w <= 0.) break; vec3 L = g.xyz - vW; float d2 = dot(L, L); L *= inversesqrt(d2); float rr = clamp(rough + g.w * .16 / sqrt(d2 + .2), .07, 1.); sp += uGl[i * 2 + 1].rgb * spec(N, V, L, rr, f0) / (d2 + .35); } sp *= ao; }
#endif
  // lanterna
  vec3 fl = vec3(0.); float fdist = 0.;
  if (uFx.y > .5) {
    vec3 L = uFp - vW; float d2 = dot(L, L); fdist = sqrt(d2); L /= fdist; vec3 q = vF.xyz / vF.w; float r = length(q.xy);
    if (vF.w > 0. && r < 1.) { vec2 sv = q.xy * .5 + .5; float ck = cone(r) * (.86 + .28 * texture(uNoise, q.xy * .23 + .4).r); float s = shadow(vec3(sv, q.z * .5 + .5)); float at = ck * s / (d2 * .21 + 1.95); vec3 c = uFc * mix(vec3(1.), vec3(.80, .93, 1.12), smoothstep(.35, 1., r)) * at; float nl = sat(dot(N, L));
#ifdef SKIN
      nl = sat((dot(N, L) + .25) / 1.25);
#endif
      fl = c; dif += c * nl * alb * (1. - metal * .86) * mix(cav, 1., .5); sp += c * spec(N, V, L, max(rough, .10), f0) * 1.1; }
    vec3 bl = uBp - vW; float bd = dot(bl, bl); bl *= inversesqrt(bd); float bn = sat(dot(N, bl) * .8 + .2) * sat(dot(uBn, -bl) * .85 + .15); dif += uBc * bn / (bd * .8 + 1.) * alb * (1. - metal * .7) * ao;
  }
  for (int i = 0; i < NPL; i++) { vec4 p = uPL[i * 2]; if (p.w <= 0.) break; vec3 L = p.xyz - vW; float d2 = dot(L, L); if (d2 > p.w * p.w) continue; float d = sqrt(d2); L /= d; float at = 1. / (d2 + .12) * sat(1. - d / p.w); vec3 c = uPL[i * 2 + 1].rgb * at; dif += c * sat(dot(N, L) * .85 + .15) * alb * (1. - metal * .8); sp += c * spec(N, V, L, max(rough, .12), f0); }
  vec3 col = dif + sp * sc;
#ifdef MIRROR
  { vec2 su = gl_FragCoord.xy / uRes; float dt = texture(uNoise, vW.zy * .55).r, dr = texture(uNoise, vec2(vW.z * 1.7, vW.y * .33)).g; vec3 rf = texture(uRef, su + (dr - .5) * .010).rgb; rf = rf * rf; float m = smoothstep(.52, .78, dt) * .75 + .16 * dr; col = mix(rf * vec3(.80, .92, .88) / uExp * .92, col * 1.6 + E * .06, m); }
#endif
#ifdef SKIN
  { float rim = pow(1. - sat(dot(N, V)), 3.); col += (E * .5 + fl * .06) * rim * .16; }
  if (uSkin.x > 0.) { float ds = texture(uNoise, vW.xy * .9 + vW.z * .7).r; float e = ds - uSkin.x * 1.15 + .08; if (e < 0.) discard; }
#endif
#ifdef DECAL
  col += (vWw.x > .5 ? alb * emi * 2.6 : vec3(0.));
#else
  col += vT * emi * 2.2;
#endif
  // neblina: altura + espalhamento da lanterna ao longo do raio de visão
  float hf = exp(-max(0., min(vW.y, uCam.y) - uFog.y) * uFog.z), fg = 1. - exp(-dist * uFog.x * (.35 + .65 * hf)); vec3 sca = uFogC * fg;
#ifndef NOSCAT
  if (uFx.y > .5) { vec3 dv = -V; float b = dot(uCam - uFp, dv), c0 = dot(uCam - uFp, uCam - uFp), h = sqrt(max(c0 - b * b, .0)) + .16; float it = (atan((b + dist) / h) - atan(b / h)) / h; float ca = sat(dot(dv, uFd)); float rr = sqrt(max(0., 1. - ca * ca)) / (ca * uFx.x); float nz = .55 + .9 * texture(uNoise, vW.xy * .05 + vW.z * .043 + uTime * .011).r; sca += uFc * uFog.w * it * cone(min(rr, 1.)) * step(rr, 1.) * nz; }
#endif
  col = col * (1. - fg * .85) + sca;
#ifdef GLASS
  alpha = sat(alpha + dot(sp, vec3(.3)) * 2.);
#endif
  vec3 c2 = film(col); float br = max(max(col.r, col.g), col.b) * uExp; c2 = sqrt(c2); c2 += (ign(gl_FragCoord.xy) - .5) / 255.;
#if defined(DECAL) || defined(GLASS)
  o = vec4(c2, alpha);
#else
  o = vec4(c2, sat((br - .9) * .22));
#endif
}`;
export const DEPTH_VS = `
layout(location=0) in vec3 aPos; uniform mat4 uVP; uniform vec4 uO;
#if defined(DYN) || defined(SKIN)
uniform mat4 uM;
#endif
#ifdef SKIN
layout(location=8) in vec4 aJ; layout(location=9) in vec4 aW; uniform mat4 uB[JOINTS];
#endif
void main(){ vec4 p = vec4(aPos * uO.w + uO.xyz, 1.);
#ifdef SKIN
  p = (uB[int(aJ.x)] * aW.x + uB[int(aJ.y)] * aW.y + uB[int(aJ.z)] * aW.z + uB[int(aJ.w)] * aW.w) * p;
#endif
#if defined(DYN) || defined(SKIN)
  p = uM * vec4(p.xyz, 1.);
#endif
  gl_Position = uVP * vec4(p.xyz, 1.); }`;
export const DEPTH_FS = `out vec4 o; void main(){ o = vec4(1.); }`;
// céu noturno: nuvens, lua, relâmpago e silhueta de árvores
export const SKY_FS = COMMON + `
in vec2 vUv; uniform mat4 uIVP; uniform vec3 uMoon; uniform vec4 uSk; uniform float uExp; uniform sampler2D uNoise; out vec4 o; // uSk: brilho, relâmpago, tempo, amanhecer
void main(){ vec4 a = uIVP * vec4(vUv * 2. - 1., 1., 1.), b = uIVP * vec4(vUv * 2. - 1., -1., 1.); vec3 d = normalize(a.xyz / a.w - b.xyz / b.w); float el = d.y; vec2 p = d.xz / (abs(el) + .22);
  float c = texture(uNoise, p * .10 + uSk.z * .0035).b, c2 = texture(uNoise, p * .23 - uSk.z * .006).b, cl = smoothstep(.30, .78, c * .65 + c2 * .42); float m = max(0., dot(d, uMoon)); vec3 nt = mix(vec3(.010, .017, .030), vec3(.030, .046, .072), exp(-max(0., el) * 3.)); nt += vec3(.55, .70, 1.) * (pow(m, 900.) * 3. * (1. - cl * .8) + pow(m, 18.) * .10 + pow(m, 5.) * .035); nt *= .55 + .6 * (1. - cl); nt += vec3(.55, .66, 1.) * uSk.y * (.10 + .55 * cl * pow(sat(dot(d, normalize(vec3(uMoon.x + .5, .35, uMoon.z))) * .5 + .5), 4.));
  vec3 dw = mix(vec3(.95, .42, .20), vec3(.20, .30, .52), smoothstep(-.02, .55, el)) + vec3(1., .6, .3) * pow(max(0., dot(d, normalize(vec3(.2, .06, 1.)))), 12.) * 1.4; dw *= .75 + .4 * cl; vec3 s = mix(nt * uSk.x, dw * .55, uSk.w);
  float an = atan(d.x, d.z) * 9.; float tr = .10 + .09 * texture(uNoise, vec2(an * .031, .3)).r + .10 * texture(uNoise, vec2(an * .11, .7)).g; if (el < tr) s = mix(s, vec3(.004, .006, .009) + dw * uSk.w * .04 + vec3(.02, .025, .04) * uSk.y, smoothstep(0., .012, tr - el));
  s *= uExp; s = clamp((s * (2.51 * s + .03)) / (s * (2.43 * s + .59) + .14), 0., 1.); o = vec4(sqrt(s) + (ign(gl_FragCoord.xy) - .5) / 255., 0.); }`;
// partículas/brilhos: quadriláteros voltados para a câmera
export const FX_VS = `
layout(location=0) in vec4 iP; layout(location=1) in vec4 iC; layout(location=2) in vec4 iX; // pos,tam ; cor,alfa ; tipo, rot, alongamento, semente
uniform mat4 uVP; uniform vec3 uCx, uCy, uCam; out vec2 vQ; out vec4 vC; flat out vec4 vX; out vec3 vW; out float vD;
void main(){ vec2 q = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2. - 1.; vQ = q; vC = iC; vX = iX; float c = cos(iX.y), s = sin(iX.y); vec2 r = vec2(q.x * c - q.y * s, q.x * s + q.y * c); vec3 up = uCy, rt = uCx; if (iX.x > 2.5 && iX.x < 3.5) up = vec3(0., 1., 0.); vec3 p = iP.xyz + (rt * r.x + up * r.y * iX.z) * iP.w; vW = p; vD = length(uCam - p); gl_Position = uVP * vec4(p, 1.); }`;
export const FX_FS = COMMON + `
in vec2 vQ; in vec4 vC; flat in vec4 vX; in vec3 vW; in float vD; uniform float uExp, uTime; uniform sampler2D uNoise; uniform vec3 uFp, uFd, uFc; uniform vec4 uFx; uniform mat4 uFM; uniform sampler2DShadow uSh; out vec4 o;
void main(){ float r = length(vQ), a; vec3 c = vC.rgb;
  if (vX.x < .5) { a = pow(max(0., 1. - r), 2.4) + .5 * pow(max(0., 1. - r), 8.); } // brilho
  else if (vX.x < 1.5) { a = smoothstep(1., .1, r); vec3 L = uFp - vW; float d2 = dot(L, L); vec4 q = uFM * vec4(vW, 1.); vec3 k = q.xyz / q.w; float rr = length(k.xy), f = 0.; if (uFx.y > .5 && q.w > 0. && rr < 1.) f = (exp(-rr * rr * 5.) + .15) * texture(uSh, vec3(k.xy * .5 + .5, k.z * .5 + .5)) / (d2 * .4 + .7); c = c * .05 + uFc * f * .9; a *= smoothstep(.12, .5, vD); } // poeira
  else if (vX.x < 2.5) { float n = texture(uNoise, vQ * .22 + vX.w + uTime * .01).b; a = smoothstep(1., .2, r) * smoothstep(.2, .8, n) ; vec3 L = uFp - vW; vec4 q = uFM * vec4(vW, 1.); vec2 k = q.xy / q.w; float rr = length(k), f = uFx.y > .5 && q.w > 0. ? exp(-rr * rr * 4.) / (dot(L, L) * .6 + 1.) : 0.; c = c + uFc * f * .16; a *= smoothstep(.1, .9, vD); } // fumaça
  else if (vX.x < 3.5) { vec2 q = vQ; q.x += (texture(uNoise, vec2(vX.w, uTime * .55 + vX.w - q.y * .12)).r - .5) * .55 * sat(q.y * .5 + .6); float y = q.y * .5 + .5, w = .34 * sqrt(max(0., y * 1.5)) * (1. - y * y); a = smoothstep(w, w * .25, abs(q.x)) * smoothstep(1., .55, y) * smoothstep(0., .08, y); c = mix(vec3(1., .42, .08), vec3(1., .86, .50), smoothstep(.0, .55, a)) * vC.r; c = mix(vec3(.12, .25, 1.) * .5 * vC.r, c, smoothstep(.02, .28, y)); } // chama
  else if (vX.x < 4.5) { a = smoothstep(1., .0, abs(vQ.x)) * smoothstep(1., .6, abs(vQ.y)); } // gota/chuva
  else { a = smoothstep(1., .7, r); } // faísca
  c = c * uExp * a * vC.a; o = vec4(sqrt(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14)), 0.); if (vX.x > 1.5 && vX.x < 2.5) o.a = a * vC.a * .55; }`;
// feixes de luar pelas janelas
export const SHAFT_VS = `layout(location=0) in vec3 aPos; layout(location=1) in vec3 aQ; uniform mat4 uVP; out vec3 vQ, vW; void main(){ vQ = aQ; vW = aPos; gl_Position = uVP * vec4(aPos, 1.); }`;
export const SHAFT_FS = COMMON + `in vec3 vQ, vW; uniform vec3 uCol, uCam; uniform float uTime; uniform sampler2D uNoise; out vec4 o; void main(){ vec2 e = smoothstep(vec2(0.), vec2(.16), vQ.xy) * smoothstep(vec2(1.), vec2(.84), vQ.xy); float n = texture(uNoise, vW.xz * .21 + vec2(vW.y * .13 + uTime * .012, uTime * .007)).b; float k = e.x * e.y * (1. - vQ.z) * (.25 + 1.3 * n * n) * smoothstep(.2, 1.4, length(uCam - vW)); vec3 c = uCol * k; o = vec4(sqrt(c / (1. + c)) * .9, 0.); o.rgb *= o.rgb * 1.8 + .0; }`;
// água rasa: reflexo planar (ou falso) + ondulação
export const WATER_VS = `layout(location=0) in vec3 aPos; uniform mat4 uVP; out vec3 vW; void main(){ vW = aPos; gl_Position = uVP * vec4(aPos, 1.); }`;
export const WATER_FS = COMMON + `in vec3 vW; uniform sampler2D uRef, uNoise; uniform vec3 uCam, uFp, uFd, uFc, uAmb; uniform vec4 uFx; uniform mat4 uFM; uniform sampler2DShadow uSh; uniform vec4 uRip[4]; uniform vec2 uRes; uniform float uTime, uExp, uHasRef; uniform vec4 uGl[8]; out vec4 o;
void main(){ vec2 p = vW.xz; vec2 n = (texture(uNoise, p * .33 + uTime * .013).rg + texture(uNoise, p * .71 - uTime * .021).gr - 1.) * .10; for (int i = 0; i < 4; i++) { float t = uTime - uRip[i].z; if (uRip[i].w <= 0. || t > 3.) continue; vec2 d = p - uRip[i].xy; float l = length(d); float w = sin(l * 26. - t * 13.) * exp(-abs(l - t * .55) * 5.) * exp(-t * 1.4) * uRip[i].w; n += d / (l + .05) * w * .28; }
  vec3 N = normalize(vec3(n.x, 1., n.y)), V = uCam - vW; float dist = length(V); V /= dist; float fr = .03 + .97 * pow(1. - sat(dot(N, V)), 5.); vec2 su = gl_FragCoord.xy / uRes; vec3 rf = uAmb * .9; if (uHasRef > .5) { rf = texture(uRef, clamp(su + n * vec2(.35, .6), .002, .998)).rgb; rf = rf * rf / uExp * 1.1; }
  vec3 c = rf * fr * 1.6; for (int i = 0; i < 4; i++) { if (uGl[i * 2].w <= 0.) break; vec3 L = uGl[i * 2].xyz - vW; float d2 = dot(L, L); L *= inversesqrt(d2); vec3 H = normalize(L + V); c += uGl[i * 2 + 1].rgb * pow(sat(dot(N, H)), 380.) * 14. / (d2 + .5); }
  if (uFx.y > .5) { vec3 L = uFp - vW; float d2 = dot(L, L); L *= inversesqrt(d2); vec4 q = uFM * vec4(vW, 1.); vec3 k = q.xyz / q.w; float rr = length(k.xy); if (q.w > 0. && rr < 1.) { float s = texture(uSh, vec3(k.xy * .5 + .5, k.z * .5 + .5)) * (exp(-rr * rr * 6.) + .12) / (d2 * .30 + 1.3); vec3 H = normalize(L + V); c += uFc * s * (pow(sat(dot(N, H)), 520.) * 26. + .012); } }
  c += uAmb * .015; float a = clamp(.52 + fr, 0., 1.); c *= uExp; o = vec4(sqrt(clamp(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0., 1.)), a); }`;
// telas de TV (estática + olho) e tanque de espécime
export const SCREEN_FS = COMMON + `in vec3 vW; in vec2 vUv; uniform float uTime, uExp; uniform vec4 uS; uniform vec3 uTint, uCam; out vec4 o; // uS: modo, olho x, olho y, abertura
void main(){ vec2 q = vUv * 2. - 1.; vec2 c = q * (1. + .06 * dot(q.yx, q.yx)); float t = floor(uTime * 24.); float st = h12(floor(vUv * vec2(150., 110.)) + t * 7.13), ln = .82 + .18 * sin(vUv.y * 420.), rol = smoothstep(.0, .12, abs(fract(vUv.y * .7 - uTime * .22) - .5)); float v = .0; vec3 k = uTint;
  if (uS.x < .5) v = st * .35 + .04; // estática
  else if (uS.x < 1.5) { vec2 e = c * vec2(1., 1.35); float op = uS.w; float lid = abs(e.y) - op * .62 * sqrt(max(0., 1. - e.x * e.x * 1.15)); vec2 ir = e - vec2(uS.y, uS.z) * .34; float d = length(ir), iris = smoothstep(.40, .36, d), pup = smoothstep(.17, .13, d); float eye = smoothstep(.02, -.02, lid); v = eye * (.95 - iris * .55 - pup * .40 + iris * .16 * sin(atan(ir.y, ir.x) * 24. + d * 30.)) + st * .13; } // olho
  else if (uS.x < 2.5) { v = .10 + st * .16; vec2 g = c * vec2(1.3, 1.); float w = .055 * (1. - smoothstep(-.3, 1.2, abs(g.y))) + .02; float fig = smoothstep(.03, 0., abs(g.x - uS.y) - w * (g.y > .36 ? 1.3 : 1.)) * step(g.y, .62) * step(-.85, g.y); v *= .5 + .6 * smoothstep(-1., 1., -c.y); v = mix(v, .015, fig * uS.w); vec2 e1 = vec2(abs(g.x - uS.y) - .028, g.y - .52); v += uS.w * smoothstep(.022, .006, length(e1)) * 1.2; } // câmera com vulto
  else { v = .05 + .05 * st; vec2 g = vUv * vec2(26., 14.); vec2 id = floor(g); float on = step(.42, h12(id + floor(uTime * .4) * step(12.5, id.y))) * step(1.5, id.x) * step(id.x, 6. + 16. * h12(vec2(id.y, 3.))); vec2 f = fract(g); v += on * step(.2, f.x) * step(f.x, .8) * step(.25, f.y) * step(f.y, .8) * .9; } // terminal
  v *= ln * (.85 + .15 * rol); v *= smoothstep(1.05, .80, max(abs(c.x), abs(c.y))); vec3 L = k * v * 1.5 * uExp * uS.w; if (uS.x < .5 || uS.x > 2.5) L = k * v * 1.5 * uExp; L = L * (2.51 * L + .03) / (L * (2.43 * L + .59) + .14); o = vec4(sqrt(clamp(L, 0., 1.)), sat(v * .25)); }`;
export const TANK_FS = COMMON + `in vec3 vW; in vec2 vUv; in vec3 vN; uniform vec3 uCam, uTint, uFp, uFc; uniform float uTime, uExp, uK; uniform vec4 uFx; uniform mat4 uFM; uniform sampler2D uNoise; uniform vec4 uC; out vec4 o; // uC centro xz, raio, fase
float sdCap(vec3 p, vec3 a, vec3 b, float r){ vec3 q = p - a, d = b - a; return length(q - d * sat(dot(q, d) / dot(d, d))) - r; }
float sm(float a, float b, float k){ float h = sat(.5 + .5 * (b - a) / k); return mix(b, a, h) - k * h * (1. - h); }
float map(vec3 p){ float s = sin(uTime * .35 + uC.w) * .25; float cs = cos(s), sn = sin(s); p.xz = mat2(cs, -sn, sn, cs) * p.xz; p.y -= 1.32 + .02 * sin(uTime * .5 + uC.w); float d = length(p - vec3(0., .42, -.06)) - .105; d = sm(d, length(p - vec3(0., .34, -.10)) - .055, .05); d = sm(d, sdCap(p, vec3(0., .30, .0), vec3(0., .02, .07), .085), .09); d = sm(d, sdCap(p, vec3(0., .02, .07), vec3(0., -.14, .02), .080), .08); vec3 q = vec3(abs(p.x), p.yz); d = sm(d, sdCap(q, vec3(.13, .24, .0), vec3(.19, .02, -.05), .028), .05); d = sm(d, sdCap(q, vec3(.19, .02, -.05), vec3(.06, -.04, -.20), .022), .03); d = sm(d, sdCap(q, vec3(.07, -.14, .0), vec3(.10, -.10, -.25), .046), .05); d = sm(d, sdCap(q, vec3(.10, -.10, -.25), vec3(.07, -.46, -.12), .032), .04); return d; }
void main(){ vec3 V = normalize(vW - uCam), p = vW - vec3(uC.x, 0., uC.y); float t = 0., d = 0.; bool hit = false; for (int i = 0; i < 28; i++) { vec3 q = p + V * t; if (length(q.xz) > uC.z + .02 && t > .03) break; d = map(q); if (d < .004) { hit = true; break; } t += d; if (t > 1.1) break; } t = min(t, 1.);
  float edge = 1. - abs(dot(normalize(vN), V)); float n = texture(uNoise, vec2(atan(p.x, p.z) * .4, p.y * .4 - uTime * .01)).b; vec3 c = uTint * (.10 + .20 * n) * uK * (.45 + .75 * smoothstep(1.9, .5, vW.y)); c += uTint * exp(-pow((vW.y - .5) * 1.7, 2.)) * .35 * uK; float bub = 0.; for (int i = 0; i < 3; i++) { vec2 g = vec2(atan(p.x, p.z) * 5. + float(i) * 2.1, vW.y * 3.2 - uTime * (.22 + .1 * float(i))); vec2 id = floor(g); vec2 f = fract(g) - .5 - (vec2(h12(id), h12(id + 7.)) - .5) * .6; bub += step(.82, h12(id + 3.7)) * smoothstep(.10, .05, length(f)); } c += uTint * bub * .25 * uK;
  if (hit) { vec3 q = p + V * t; vec2 e = vec2(.006, 0.); vec3 N = normalize(vec3(map(q + e.xyy) - map(q - e.xyy), map(q + e.yxy) - map(q - e.yxy), map(q + e.yyx) - map(q - e.yyx))); float l = sat(-N.y * .55 + .5) + .35 * pow(1. - abs(dot(N, V)), 2.); c = mix(c, vec3(.42, .46, .38) * uTint * l * .7 * uK + uTint * .03, .82); }
  vec4 f = uFM * vec4(vW, 1.); vec2 k = f.xy / f.w; float rr = length(k); vec3 L = uFp - vW; if (uFx.y > .5 && f.w > 0. && rr < 1.) { float a = (exp(-rr * rr * 6.) + .1) / (dot(L, L) * .30 + 1.3); c += uFc * a * (hit ? .10 : .035) * vec3(.6, 1., .85); vec3 H = normalize(normalize(L) - V); c += uFc * a * pow(sat(dot(normalize(vN), H)), 160.) * 1.6; } c += uTint * pow(edge, 3.) * .20 * uK; c *= uExp; o = vec4(sqrt(clamp(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0., 1.)), .05); }`;
export const SIMPLE_VS = `layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec2 aUv; uniform mat4 uVP, uM; out vec3 vW, vN; out vec2 vUv; void main(){ vec4 p = uM * vec4(aPos, 1.); vW = p.xyz; vN = mat3(uM) * aNrm; vUv = aUv; gl_Position = uVP * p; }`;
// pós-processamento
export const DOWN_FS = `in vec2 vUv; uniform sampler2D uT; uniform vec2 uP; uniform float uK; out vec4 o; void main(){ vec4 s = vec4(0.); for (int i = 0; i < 4; i++) { vec4 c = texture(uT, vUv + uP * (vec2(float(i & 1), float(i >> 1)) * 2. - 1.)); s += uK > .5 ? vec4(c.rgb * c.rgb * (c.a * 5. + .02), 1.) : c; } o = s * .25; }`;
export const BLUR_FS = `in vec2 vUv; uniform sampler2D uT; uniform vec2 uP; out vec4 o; void main(){ vec3 c = texture(uT, vUv).rgb * .227; c += (texture(uT, vUv + uP * 1.385).rgb + texture(uT, vUv - uP * 1.385).rgb) * .316; c += (texture(uT, vUv + uP * 3.231).rgb + texture(uT, vUv - uP * 3.231).rgb) * .0703; o = vec4(c, 1.); }`;
export const POST_FS = COMMON + `
in vec2 vUv; uniform sampler2D uT, uB, uB2, uNoise; uniform float uTime; uniform vec2 uRes; uniform vec4 uA, uD, uG; out vec4 o; // uA: medo, dano, pálpebra(0 aberta..1), estática ; uD: grão, vinheta, aberração, brilho ; uG: fade rgb, fade
void main(){ vec2 q = vUv - .5; float asp = uRes.x / uRes.y; vec2 qa = q * vec2(asp, 1.) / max(1., asp * .62); float r2 = dot(qa, qa); vec2 uv = vUv;
  uv += q * r2 * .035 * (1. + uA.x * 1.8 * (.7 + .3 * sin(uTime * 5.3))); uv += vec2(sin(uv.y * 11. + uTime * 2.1), cos(uv.x * 9. - uTime * 1.7)) * .0022 * uA.x; float st = uA.w; if (st > .01) { float l = h12(vec2(floor(uv.y * 90.), floor(uTime * 22.))); uv.x += (l - .5) * .05 * st * step(.72, l); }
  float ca = uD.z * (.0012 + .010 * r2) * (1. + uA.x * 2.5 + st * 4.); vec2 dir = q * ca * 6.; vec3 c; c.g = texture(uT, uv).g; c.r = texture(uT, uv + dir * .35).r; c.b = texture(uT, uv - dir * .35).b; c *= c; vec3 b = texture(uB, uv).rgb; 
#ifdef BLOOM2
  b = b * .6 + texture(uB2, uv).rgb * .75;
#endif
  c += b * 1.15; float l = dot(c, vec3(.3, .58, .12)); c = mix(vec3(l), c, .90 - .35 * uA.x); c = mix(c, c * vec3(.90, 1.0, 1.08) + vec3(.0006, .0012, .0022), smoothstep(.12, .0, l)); c *= uD.w; c *= 1. - uD.y * smoothstep(.10, .95, r2 * 1.55) * (1. + uA.x * .5);
  float dm = uA.y; if (dm > .01) { float n = texture(uNoise, qa * .9 + .3).r; float e = smoothstep(.62 - dm * .45, 1.05 - dm * .30, sqrt(r2) * 1.25 + (n - .5) * .5); c = mix(c, vec3(.16, .003, .002) * (.3 + n), e * sat(dm * 1.2)); }
  c = sqrt(max(c, 0.)); float g = h12(gl_FragCoord.xy + fract(uTime * 7.13) * 311.) - .5; c += g * uD.x * (.030 + .05 * st) * (1. - .55 * l); if (st > .01) c = mix(c, vec3(h12(floor(gl_FragCoord.xy * .5) + fract(uTime * 3.7) * 991.)) * .7, st * .55);
  if (uA.z > .001) { float y = abs(q.y + .02 * sin(q.x * 3.)) * 2., op = (1. - uA.z) * 1.25 * sqrt(max(0., 1.12 - q.x * q.x * 1.6)); c *= smoothstep(op + .02, op - .22, y); } c = mix(c, uG.rgb, uG.a); o = vec4(c, 1.); }`;
