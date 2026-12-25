// Iluminação global pré-calculada: traçador de caminhos com BVH4 (SSE), 3 camadas de luz (céu, energia, emergência RGB) + oclusão.
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cmath>
#include <vector>
#include <thread>
#include <atomic>
#include <algorithm>
#include <chrono>
#include <immintrin.h>
using namespace std;
struct V3 { float x, y, z; };
static inline V3 operator+(V3 a, V3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
static inline V3 operator-(V3 a, V3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
static inline V3 operator*(V3 a, float k) { return {a.x * k, a.y * k, a.z * k}; }
static inline float dot(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline V3 cross(V3 a, V3 b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
static inline V3 norm(V3 a) { float l = sqrtf(dot(a, a)); return l > 0 ? a * (1 / l) : V3{0, 1, 0}; }
struct Rng { uint64_t s; Rng(uint64_t q) : s(q * 0x9E3779B97F4A7C15ull + 0x1234567) {} inline float f() { s ^= s << 13; s ^= s >> 7; s ^= s << 17; return (float)((s >> 40) & 0xFFFFFF) * (1.0f / 16777216.0f); } };
struct Tri { V3 a, b, c; float al[3]; };
static vector<Tri> T;
// ---- BVH
struct B2 { V3 mn, mx; int l, r, first, n; };
static vector<B2> B; static vector<int> ord; static vector<V3> cen;
static int build2(int lo, int hi) {
  int id = B.size(); B.push_back({}); V3 mn{1e9, 1e9, 1e9}, mx{-1e9, -1e9, -1e9}, cn = mn, cx = mx;
  auto gr = [](V3& a, V3& b, V3 p) { a.x = min(a.x, p.x); a.y = min(a.y, p.y); a.z = min(a.z, p.z); b.x = max(b.x, p.x); b.y = max(b.y, p.y); b.z = max(b.z, p.z); };
  for (int i = lo; i < hi; i++) { Tri& t = T[ord[i]]; gr(mn, mx, t.a); gr(mn, mx, t.b); gr(mn, mx, t.c); gr(cn, cx, cen[ord[i]]); }
  B[id].mn = mn; B[id].mx = mx; B[id].first = lo; B[id].n = hi - lo; B[id].l = B[id].r = -1; if (hi - lo <= 4) return id;
  float best = 1e30f; int ba = -1, bs = 0; const int K = 16; float ext[3] = {cx.x - cn.x, cx.y - cn.y, cx.z - cn.z};
  for (int a = 0; a < 3; a++) { if (ext[a] < 1e-6f) continue; int cnt[K] = {}; V3 bm[K], bM[K]; for (int k = 0; k < K; k++) { bm[k] = {1e9, 1e9, 1e9}; bM[k] = {-1e9, -1e9, -1e9}; }
    float o = (&cn.x)[a], s = K / ext[a] * .9999f; for (int i = lo; i < hi; i++) { int k = ((&cen[ord[i]].x)[a] - o) * s; Tri& t = T[ord[i]]; cnt[k]++; gr(bm[k], bM[k], t.a); gr(bm[k], bM[k], t.b); gr(bm[k], bM[k], t.c); }
    float RA[K]; int RC[K]; V3 m{1e9, 1e9, 1e9}, M{-1e9, -1e9, -1e9}; int c = 0; auto area = [](V3 p, V3 q) { V3 d = q - p; return d.x < 0 ? 0.f : d.x * d.y + d.y * d.z + d.z * d.x; };
    for (int k = K - 1; k > 0; k--) { if (cnt[k]) { gr(m, M, bm[k]); gr(m, M, bM[k]); } c += cnt[k]; RA[k] = area(m, M); RC[k] = c; } m = {1e9, 1e9, 1e9}; M = {-1e9, -1e9, -1e9}; c = 0;
    for (int k = 0; k < K - 1; k++) { if (cnt[k]) { gr(m, M, bm[k]); gr(m, M, bM[k]); } c += cnt[k]; if (!c || !RC[k + 1]) continue; float cost = area(m, M) * c + RA[k + 1] * RC[k + 1]; if (cost < best) { best = cost; ba = a; bs = k; } } }
  int mid; if (ba < 0) mid = (lo + hi) / 2; else { float o = (&cn.x)[ba], s = K / ext[ba] * .9999f; mid = partition(ord.begin() + lo, ord.begin() + hi, [&](int i) { return (int)(((&cen[i].x)[ba] - o) * s) <= bs; }) - ord.begin(); if (mid == lo || mid == hi) mid = (lo + hi) / 2; }
  int l = build2(lo, mid), r = build2(mid, hi); B[id].l = l; B[id].r = r; return id;
}
struct alignas(16) N4 { __m128 mnx, mny, mnz, mxx, mxy, mxz; int ch[4]; };
struct alignas(16) T4 { __m128 ax, ay, az, e1x, e1y, e1z, e2x, e2y, e2z; int id[4]; };
static vector<N4> N; static vector<T4> Q;
static int leaf4(const B2& b) { T4 t; float d[9][4]; for (int i = 0; i < 4; i++) { t.id[i] = -1; for (auto& q : d) q[i] = 0; if (i < b.n) { int k = ord[b.first + i]; Tri& s = T[k]; V3 e1 = s.b - s.a, e2 = s.c - s.a; d[0][i] = s.a.x; d[1][i] = s.a.y; d[2][i] = s.a.z; d[3][i] = e1.x; d[4][i] = e1.y; d[5][i] = e1.z; d[6][i] = e2.x; d[7][i] = e2.y; d[8][i] = e2.z; t.id[i] = k; } } __m128* m = &t.ax; for (int i = 0; i < 9; i++) m[i] = _mm_loadu_ps(d[i]); Q.push_back(t); return -(int)Q.size(); }
static int build4(int i) {
  if (B[i].l < 0) return leaf4(B[i]); vector<int> c{B[i].l, B[i].r}; while (c.size() < 4) { int bi = -1; float ba = -1; for (int k = 0; k < (int)c.size(); k++) if (B[c[k]].l >= 0) { V3 d = B[c[k]].mx - B[c[k]].mn; float a = d.x * d.y + d.y * d.z + d.z * d.x; if (a > ba) { ba = a; bi = k; } } if (bi < 0) break; int q = c[bi]; c[bi] = B[q].l; c.push_back(B[q].r); }
  int id = N.size(); N.push_back(N4()); float d[6][4]; int ch[4]; for (int k = 0; k < 4; k++) { if (k < (int)c.size()) { B2& b = B[c[k]]; d[0][k] = b.mn.x; d[1][k] = b.mn.y; d[2][k] = b.mn.z; d[3][k] = b.mx.x; d[4][k] = b.mx.y; d[5][k] = b.mx.z; } else { for (int j = 0; j < 6; j++) d[j][k] = 1e9; ch[k] = 0; } }
  for (int k = 0; k < (int)c.size(); k++) ch[k] = build4(c[k]); N4& n = N[id]; n.mnx = _mm_loadu_ps(d[0]); n.mny = _mm_loadu_ps(d[1]); n.mnz = _mm_loadu_ps(d[2]); n.mxx = _mm_loadu_ps(d[3]); n.mxy = _mm_loadu_ps(d[4]); n.mxz = _mm_loadu_ps(d[5]); memcpy(n.ch, ch, 16); return id;
}
// any=true: só oclusão
template <bool ANY> static int trace(V3 o, V3 d, float& tmax) {
  __m128 ox = _mm_set1_ps(o.x), oy = _mm_set1_ps(o.y), oz = _mm_set1_ps(o.z), dx = _mm_set1_ps(d.x), dy = _mm_set1_ps(d.y), dz = _mm_set1_ps(d.z); auto inv = [](float v) { return fabsf(v) < 1e-9f ? (v < 0 ? -1e9f : 1e9f) : 1 / v; };
  __m128 ix = _mm_set1_ps(inv(d.x)), iy = _mm_set1_ps(inv(d.y)), iz = _mm_set1_ps(inv(d.z)); int st[256], sp = 0, cur = 0, hit = -1; __m128 tm = _mm_set1_ps(tmax); const __m128 zero = _mm_setzero_ps(), eps = _mm_set1_ps(1e-4f);
  for (;;) {
    if (cur >= 0) {
      const N4& n = N[cur]; __m128 a = _mm_mul_ps(_mm_sub_ps(n.mnx, ox), ix), b = _mm_mul_ps(_mm_sub_ps(n.mxx, ox), ix), c = _mm_mul_ps(_mm_sub_ps(n.mny, oy), iy), e = _mm_mul_ps(_mm_sub_ps(n.mxy, oy), iy), f = _mm_mul_ps(_mm_sub_ps(n.mnz, oz), iz), g = _mm_mul_ps(_mm_sub_ps(n.mxz, oz), iz);
      __m128 t0 = _mm_max_ps(_mm_max_ps(_mm_min_ps(a, b), _mm_min_ps(c, e)), _mm_max_ps(_mm_min_ps(f, g), zero)), t1 = _mm_min_ps(_mm_min_ps(_mm_max_ps(a, b), _mm_max_ps(c, e)), _mm_min_ps(_mm_max_ps(f, g), tm)); int m = _mm_movemask_ps(_mm_cmple_ps(t0, t1));
      if (m) { float tt[4]; _mm_storeu_ps(tt, t0); int k0 = -1; float b0 = 1e30f; int rest[4], nr = 0; while (m) { int k = __builtin_ctz(m); m &= m - 1; if (tt[k] < b0) { if (k0 >= 0) rest[nr++] = k0; b0 = tt[k]; k0 = k; } else rest[nr++] = k; } for (int k = 0; k < nr; k++) st[sp++] = n.ch[rest[k]]; cur = n.ch[k0]; continue; }
    } else {
      const T4& t = Q[-cur - 1]; __m128 px = _mm_sub_ps(_mm_mul_ps(dy, t.e2z), _mm_mul_ps(dz, t.e2y)), py = _mm_sub_ps(_mm_mul_ps(dz, t.e2x), _mm_mul_ps(dx, t.e2z)), pz = _mm_sub_ps(_mm_mul_ps(dx, t.e2y), _mm_mul_ps(dy, t.e2x));
      __m128 det = _mm_add_ps(_mm_add_ps(_mm_mul_ps(t.e1x, px), _mm_mul_ps(t.e1y, py)), _mm_mul_ps(t.e1z, pz)), id = _mm_div_ps(_mm_set1_ps(1), det); __m128 sx = _mm_sub_ps(ox, t.ax), sy = _mm_sub_ps(oy, t.ay), sz = _mm_sub_ps(oz, t.az);
      __m128 u = _mm_mul_ps(_mm_add_ps(_mm_add_ps(_mm_mul_ps(sx, px), _mm_mul_ps(sy, py)), _mm_mul_ps(sz, pz)), id); __m128 qx = _mm_sub_ps(_mm_mul_ps(sy, t.e1z), _mm_mul_ps(sz, t.e1y)), qy = _mm_sub_ps(_mm_mul_ps(sz, t.e1x), _mm_mul_ps(sx, t.e1z)), qz = _mm_sub_ps(_mm_mul_ps(sx, t.e1y), _mm_mul_ps(sy, t.e1x));
      __m128 v = _mm_mul_ps(_mm_add_ps(_mm_add_ps(_mm_mul_ps(dx, qx), _mm_mul_ps(dy, qy)), _mm_mul_ps(dz, qz)), id), tt = _mm_mul_ps(_mm_add_ps(_mm_add_ps(_mm_mul_ps(t.e2x, qx), _mm_mul_ps(t.e2y, qy)), _mm_mul_ps(t.e2z, qz)), id);
      int m = _mm_movemask_ps(_mm_and_ps(_mm_and_ps(_mm_cmpge_ps(u, zero), _mm_cmpge_ps(v, zero)), _mm_and_ps(_mm_cmple_ps(_mm_add_ps(u, v), _mm_set1_ps(1)), _mm_and_ps(_mm_cmpgt_ps(tt, eps), _mm_cmplt_ps(tt, tm)))));
      if (m) { float r[4]; _mm_storeu_ps(r, tt); while (m) { int k = __builtin_ctz(m); m &= m - 1; if (t.id[k] < 0) continue; if (ANY) return t.id[k]; if (r[k] < tmax) { tmax = r[k]; hit = t.id[k]; } } tm = _mm_set1_ps(tmax); }
    }
    if (!sp) return hit; cur = st[--sp];
  }
}
static inline bool occl(V3 o, V3 d, float t) { return trace<true>(o, d, t) >= 0; }
// ---- cena
struct Light { int kind, layer, room; V3 p, u, v, n; float r, c[3], I, A; };
struct Win { int room; V3 p, u, v, n; float tr, hu, hv; int side; };
struct Room { V3 a, b, moon; int open; };
struct Chart { int room; V3 o, u, v, n; float w, h; int x, y, pw, ph; float d; };
static vector<Light> LI; static vector<Win> WI; static vector<Room> RO; static vector<Chart> CH; static vector<vector<int>> RL, RW; static vector<char> CN; static int NRr;
static V3 MN[4]; static const float SKY = .55f, MOONI = 2.6f;
static int roomAt(V3 p) { int best = -1; float bd = 1e9; for (int i = 0; i < NRr; i++) { Room& r = RO[i]; float dx = max(max(r.a.x - p.x, p.x - r.b.x), 0.f), dy = max(max(r.a.y - p.y, p.y - r.b.y), 0.f), dz = max(max(r.a.z - p.z, p.z - r.b.z), 0.f), d = dx + dy + dz; if (d < bd) { bd = d; best = i; if (d <= 0) break; } } return best; }
struct S5 { float v[5]; };
static inline void moonAt(V3 p, V3 n, int room, Rng& R, int ns, float* out) { // luar direto passando por janelas
  if (RO[room].open) { V3 m = RO[room].moon; float c = dot(n, m); if (c > 0 && !occl(p, m, 60)) out[0] += MOONI * c; return; }
  for (int w : RW[room]) { Win& W = WI[w]; V3 m0 = RO[W.room].moon; float c = dot(n, m0); if (c <= .01f) continue; float dn = -dot(m0, W.n); if (dn <= .02f) continue; float t = -dot(W.p - p, W.n) / dn; if (t <= 0 || t > 26) continue; V3 h = p + m0 * t - W.p; float a = dot(h, W.u) / (W.hu * W.hu), b = dot(h, W.v) / (W.hv * W.hv); if (fabsf(a) > 1.12f || fabsf(b) > 1.12f) continue;
    float acc = 0; for (int s = 0; s < ns; s++) { V3 m = norm(m0 + V3{(R.f() - .5f) * .05f, (R.f() - .5f) * .05f, (R.f() - .5f) * .05f}); float dn2 = -dot(m, W.n), t2 = -dot(W.p - p, W.n) / dn2; V3 q = p + m * t2 - W.p; if (fabsf(dot(q, W.u)) > W.hu * W.hu || fabsf(dot(q, W.v)) > W.hv * W.hv) continue; if (!occl(p, m, t2 + .4f)) acc += 1; } out[0] += MOONI * c * W.tr * acc / ns; }
}
static inline void winAt(V3 p, V3 n, int room, Rng& R, int ns, float* out, bool one) {
  auto& L = RW[room]; if (L.empty()) return; if (one) { float tot = 0; float w[24]; int k = 0; for (int i : L) { V3 d = WI[i].p - p; float r2 = dot(d, d) + .2f; w[k] = WI[i].hu * WI[i].hv / r2; tot += w[k]; if (++k >= 24) break; } if (tot <= 0) return; float x = R.f() * tot; int c = 0; while (c < k - 1 && x > w[c]) { x -= w[c]; c++; } Win& W = WI[L[c]]; V3 q = W.p + W.u * (R.f() * 2 - 1) + W.v * (R.f() * 2 - 1), d = q - p; float r2 = dot(d, d), r = sqrtf(r2); d = d * (1 / r); float a = dot(n, d), b = -dot(W.n, d); if (a <= 0 || b <= 0) return; if (!occl(p, d, r + .1f)) out[0] += SKY * W.tr / 3.14159f * 4 * W.hu * W.hv * a * b / max(r2, .02f) * tot / w[c]; return; }
  for (int i : L) { Win& W = WI[i]; V3 dc = W.p - p; float rr = dot(dc, dc); if (W.hu * W.hv * 4 / rr < .002f) continue; float acc = 0; for (int s = 0; s < ns; s++) { V3 q = W.p + W.u * (R.f() * 2 - 1) + W.v * (R.f() * 2 - 1), d = q - p; float r2 = dot(d, d), r = sqrtf(r2); d = d * (1 / r); float a = dot(n, d), b = -dot(W.n, d); if (a <= 0 || b <= 0) continue; if (!occl(p, d, r + .1f)) acc += a * b / max(r2, .02f); } out[0] += SKY * W.tr / 3.14159f * 4 * W.hu * W.hv * acc / ns; }
}
static inline float lit(const Light& l, V3 p, V3 n, Rng& R) { V3 q, d; float r2, r; if (l.kind == 0) { q = l.p + l.u * (R.f() * 2 - 1) + l.v * (R.f() * 2 - 1); d = q - p; r2 = dot(d, d); r = sqrtf(r2); d = d * (1 / r); float a = dot(n, d), b = -dot(l.n, d); if (a <= 0 || b <= 0) return 0; if (occl(p, d, r - .015f)) return 0; return l.A * a * b / max(r2, .01f); }
  float z = R.f() * 2 - 1, ph = R.f() * 6.28318f, s = sqrtf(1 - z * z); q = l.p + V3{s * cosf(ph), z, s * sinf(ph)} * l.r; d = q - p; r2 = dot(d, d); r = sqrtf(r2); d = d * (1 / r); float a = dot(n, d); if (a <= 0) return 0; if (occl(p, d, max(0.f, r - l.r * 1.1f - .10f))) return 0; return a / max(r2, .02f); }
static void direct(V3 p, V3 n, int room, Rng& R, int ns, float* out) {
  for (int i : RL[room]) { Light& l = LI[i]; V3 d = l.p - p; float r2 = max(dot(d, d), .05f), est = l.I / r2; if (est < .0015f) continue; int k = est < .02f ? max(2, ns / 4) : ns; float acc = 0; for (int s = 0; s < k; s++) acc += lit(l, p, n, R); acc /= k; if (l.layer == 2) out[1] += acc * l.c[1]; else for (int c = 0; c < 3; c++) out[2 + c] += acc * l.c[c]; }
  winAt(p, n, room, R, ns, out, false); moonAt(p, n, room, R, max(4, ns / 2), out);
}
static void directOne(V3 p, V3 n, int room, Rng& R, float* out) {
  auto& L = RL[room]; for (int layer = 1; layer <= 2; layer++) { float tot = 0; static thread_local float w[256]; int k = 0; for (int i : L) { Light& l = LI[i]; float x = 0; if (l.layer == layer) { V3 d = l.p - p; x = l.I / (dot(d, d) + .15f); } w[k++] = x; tot += x; } if (tot <= 0) continue; float x = R.f() * tot; int c = 0; while (c < k - 1 && x > w[c]) { x -= w[c]; c++; } if (w[c] <= 0) continue; Light& l = LI[L[c]]; float e = lit(l, p, n, R) * tot / w[c]; if (layer == 2) out[1] += e * l.c[1]; else for (int j = 0; j < 3; j++) out[2 + j] += e * l.c[j]; }
  winAt(p, n, room, R, 1, out, true); moonAt(p, n, room, R, 1, out);
}
static inline V3 cosd(V3 n, float u, float v) { float r = sqrtf(u), ph = 6.28318f * v, x = r * cosf(ph), y = r * sinf(ph), z = sqrtf(max(0.f, 1 - u)); V3 a = fabsf(n.x) > .9f ? V3{0, 1, 0} : V3{1, 0, 0}, t = norm(cross(a, n)), b = cross(n, t); return t * x + b * y + n * z; }
static void indirect(V3 p, V3 n, int room, Rng& R, int spp, float* out, float& ao, float* back) {
  int g = max(1, (int)sqrtf(spp)); spp = g * g; float acc[5] = {}, A = 0, bk = 0;
  for (int s = 0; s < spp; s++) { V3 o = p, nn = n; float th[4] = {1, 1, 1, 1}; int rm = room; float smp[5] = {};
    for (int b = 0; b < 4; b++) { V3 d = b ? cosd(nn, R.f(), R.f()) : cosd(nn, (s % g + R.f()) / g, (s / g + R.f()) / g); float t = 60; int h = trace<false>(o, d, t); if (!b) { A += h < 0 ? 1 : min(1.f, t / 1.1f); }
      if (h < 0) { if (RO[rm].open) smp[0] += th[3] * SKY; break; } Tri& T0 = T[h]; V3 gn = norm(cross(T0.b - T0.a, T0.c - T0.a)); if (dot(gn, d) > 0) { gn = gn * -1; if (!b) bk += 1; } float lum = T0.al[0] * .3f + T0.al[1] * .55f + T0.al[2] * .15f; for (int c = 0; c < 3; c++) th[c] *= T0.al[c]; th[3] *= lum; if (max(th[3], th[0]) < .004f) break;
      o = o + d * t + gn * .003f; nn = gn; rm = roomAt(o); float e[5] = {}; directOne(o, nn, rm, R, e); smp[0] += min(e[0], 8.f) * th[3]; smp[1] += min(e[1], 8.f) * th[3]; for (int c = 0; c < 3; c++) smp[2 + c] += min(e[2 + c], 8.f) * th[c]; }
    for (int c = 0; c < 5; c++) acc[c] += min(smp[c], 3.f); }
  for (int c = 0; c < 5; c++) out[c] = acc[c] / spp; ao = A / spp; if (back) *back = bk / spp;
}
template <class F> static void par(int n, int step, F f) { atomic<int> k{0}; vector<thread> th; int nt = max(1u, thread::hardware_concurrency()); for (int t = 0; t < nt; t++) th.emplace_back([&] { for (;;) { int a = k.fetch_add(step); if (a >= n) break; for (int i = a; i < min(n, a + step); i++) f(i); } }); for (auto& t : th) t.join(); }
int main(int ac, char** av) {
  const char* dir = av[1]; int SPL = ac > 2 ? atoi(av[2]) : 16, SPV = ac > 3 ? atoi(av[3]) : 36, ND = ac > 4 ? atoi(av[4]) : 8; char fn[512]; snprintf(fn, 512, "%s/bake.in", dir); FILE* f = fopen(fn, "rb"); int H[9]; if (!f || fread(H, 4, 9, f) != 9) return 1; auto rd = [&](size_t n) { vector<float> v(n); if (fread(v.data(), 4, n, f) != n) { fprintf(stderr, "arquivo curto\n"); exit(1); } return v; };
  auto t0 = chrono::steady_clock::now(); auto el = [&] { return chrono::duration<double>(chrono::steady_clock::now() - t0).count(); };
  int nT = H[1], nL = H[2], nW = H[3], nR = H[4], nC = H[5], nV = H[6], nP = H[7], SZ = H[8]; NRr = nR; auto v = rd((size_t)nT * 12); T.resize(nT); cen.resize(nT); for (int i = 0; i < nT; i++) { memcpy(&T[i], &v[i * 12], 48); cen[i] = (T[i].a + T[i].b + T[i].c) * (1 / 3.f); }
  v = rd(nL * 19); LI.resize(nL); for (int i = 0; i < nL; i++) { float* q = &v[i * 19]; Light& l = LI[i]; l.kind = q[0]; l.layer = q[1]; l.room = q[2]; memcpy(&l.p, q + 3, 48); l.r = q[15]; memcpy(l.c, q + 16, 12); l.A = l.kind == 0 ? 4 * sqrtf(dot(l.u, l.u) * dot(l.v, l.v)) : 1; l.I = max(l.c[0], max(l.c[1], l.c[2])) * l.A; }
  v = rd(nW * 14); WI.resize(nW); for (int i = 0; i < nW; i++) { float* q = &v[i * 14]; Win& w = WI[i]; w.room = q[0]; memcpy(&w.p, q + 1, 48); w.tr = q[13]; w.hu = sqrtf(dot(w.u, w.u)); w.hv = sqrtf(dot(w.v, w.v)); }
  v = rd(nR * 10); RO.resize(nR); for (int i = 0; i < nR; i++) { float* q = &v[i * 10]; RO[i] = {{q[0], q[1], q[2]}, {q[3], q[4], q[5]}, {q[6], q[7], q[8]}, (int)q[9]}; } v = rd(nR * nR); RL.resize(nR); RW.resize(nR); for (int i = 0; i < nR; i++) { for (int j = 0; j < nL; j++) if (v[i * nR + LI[j].room] > .5f) RL[i].push_back(j); for (int j = 0; j < nW; j++) if (v[i * nR + WI[j].room] > .5f) RW[i].push_back(j); }
  v = rd(nC * 20); CH.resize(nC); for (int i = 0; i < nC; i++) { float* q = &v[i * 20]; Chart& c = CH[i]; c.room = q[0]; memcpy(&c.o, q + 1, 48); c.w = q[13]; c.h = q[14]; c.x = q[15]; c.y = q[16]; c.pw = q[17]; c.ph = q[18]; c.d = q[19]; } auto VP = rd((size_t)nV * 3), VN = rd((size_t)nV * 3), PP = rd((size_t)nP * 3); fclose(f);
  ord.resize(nT); for (int i = 0; i < nT; i++) ord[i] = i; B.reserve(nT); build2(0, nT); build4(0); fprintf(stderr, "bvh %.1fs nos %zu\n", el(), N.size());
  // --- lightmap
  vector<float> D((size_t)SZ * SZ * 5), I((size_t)SZ * SZ * 5), AO((size_t)SZ * SZ); vector<uint8_t> M((size_t)SZ * SZ); vector<pair<int, int>> rows; for (int c = 0; c < nC; c++) for (int y = 0; y < CH[c].ph; y++) rows.push_back({c, y});
  par(rows.size(), 4, [&](int k) { Chart& c = CH[rows[k].first]; int y = rows[k].second; Rng R(k * 7919 + 13); for (int x = 0; x < c.pw; x++) { size_t ix = (size_t)(c.y + y) * SZ + c.x + x; float s = min(c.w - .001f, max(.001f, x / c.d)), t = min(c.h - .001f, max(.001f, y / c.d)); V3 p = c.o + c.u * s + c.v * t + c.n * .004f; float tt = .05f; // existe parede aqui?
      if (trace<false>(p + c.n * .02f, c.n * -1, tt) < 0) continue; M[ix] = 1; direct(p, c.n, c.room, R, ND, &D[ix * 5]); indirect(p, c.n, c.room, R, SPL, &I[ix * 5], AO[ix], nullptr); } });
  fprintf(stderr, "lightmap %.1fs\n", el());
  // --- filtro bilateral separável dentro de cada carta (só no indireto e AO)
  { vector<float> J = I, AO2 = AO; for (int it = 0; it < 4; it++) { int st = 1 << it; par(rows.size(), 8, [&](int k) { Chart& c = CH[rows[k].first]; int y = rows[k].second; for (int x = 0; x < c.pw; x++) { size_t ix = (size_t)(c.y + y) * SZ + c.x + x; if (!M[ix]) continue; float a[5] = {}, w = 0, ao = 0; float ao0 = AO[ix]; static const float K[3] = {.4f, .25f, .06f}; for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { int xx = x + i * st, yy = y + j * st; if (xx < 0 || yy < 0 || xx >= c.pw || yy >= c.ph) continue; size_t q = (size_t)(c.y + yy) * SZ + c.x + xx; if (!M[q]) continue; float da = (AO[q] - ao0) * (it ? 7.f : 4.f), ww = K[abs(i)] * K[abs(j)] * expf(-da * da); w += ww; ao += AO[q] * ww; for (int e = 0; e < 5; e++) a[e] += I[q * 5 + e] * ww; } for (int e = 0; e < 5; e++) J[ix * 5 + e] = a[e] / w; AO2[ix] = ao / w; } }); I.swap(J); AO.swap(AO2); } }
  // --- soma, dilata
  vector<float> O((size_t)SZ * SZ * 6); for (size_t i = 0; i < (size_t)SZ * SZ; i++) if (M[i]) { for (int e = 0; e < 5; e++) O[i * 6 + e] = D[i * 5 + e] + I[i * 5 + e]; O[i * 6 + 5] = AO[i]; }
  for (int it = 0; it < 6; it++) { auto M2 = M; auto O2 = O; par(SZ, 16, [&](int y) { for (int x = 0; x < SZ; x++) { size_t i = (size_t)y * SZ + x; if (M[i]) continue; float a[6] = {}, w = 0; for (int j = -1; j <= 1; j++) for (int k = -1; k <= 1; k++) { int xx = x + k, yy = y + j; if (xx < 0 || yy < 0 || xx >= SZ || yy >= SZ) continue; size_t q = (size_t)yy * SZ + xx; if (!M[q]) continue; w++; for (int e = 0; e < 6; e++) a[e] += O[q * 6 + e]; } if (w) { for (int e = 0; e < 6; e++) O2[i * 6 + e] = a[e] / w; M2[i] = 1; } } }); M.swap(M2); O.swap(O2); }
  snprintf(fn, 512, "%s/lm.bin", dir); f = fopen(fn, "wb"); fwrite(O.data(), 4, O.size(), f); fclose(f); fprintf(stderr, "filtro %.1fs\n", el());
  // --- vértices
  vector<float> VO((size_t)nV * 6); par(nV, 256, [&](int i) { V3 p{VP[i * 3], VP[i * 3 + 1], VP[i * 3 + 2]}, n = norm({VN[i * 3], VN[i * 3 + 1], VN[i * 3 + 2]}); p = p + n * .012f; int rm = roomAt(p); Rng R(i * 104729ull + 5); float d[5] = {}, e[5]; direct(p, n, rm, R, max(4, ND / 2), d); indirect(p, n, rm, R, SPV, e, VO[i * 6 + 5], nullptr); for (int c = 0; c < 5; c++) VO[(size_t)i * 6 + c] = d[c] + e[c]; });
  snprintf(fn, 512, "%s/vl.bin", dir); f = fopen(fn, "wb"); fwrite(VO.data(), 4, VO.size(), f); fclose(f); fprintf(stderr, "vertices %.1fs\n", el());
  // --- sondas (cubo ambiente)
  vector<float> PO((size_t)nP * 31); par(nP, 8, [&](int i) { V3 p{PP[i * 3], PP[i * 3 + 1], PP[i * 3 + 2]}; int rm = roomAt(p); Rng R(i * 6151ull + 99); static const V3 ax[6] = {{1, 0, 0}, {-1, 0, 0}, {0, 1, 0}, {0, -1, 0}, {0, 0, 1}, {0, 0, -1}}; float bk = 0; for (int a = 0; a < 6; a++) { float d[5] = {}, e[5], ao, b; direct(p, ax[a], rm, R, 8, d); indirect(p, ax[a], rm, R, 196, e, ao, &b); bk += b / 6; for (int c = 0; c < 5; c++) PO[(size_t)i * 31 + a * 5 + c] = d[c] + e[c]; } PO[(size_t)i * 31 + 30] = bk; });
  snprintf(fn, 512, "%s/pl.bin", dir); f = fopen(fn, "wb"); fwrite(PO.data(), 4, PO.size(), f); fclose(f); fprintf(stderr, "sondas %.1fs\n", el()); return 0;
}
