// Ağın ses motoru. Her ip iki yönlü dalga kılavuzu (hız dalgaları), her düğüm enerjiyi koruyan bir dönme kavşağı.
export const EM = 190, NM = 150, CM = 72, SH = 17;
const N = 2048, M = N - 1, T = Math.PI * 2, BL = 8, BAG = 1.3, GR = 12, KM = NM + 40; // BL: bir seferde işlenen örnek, BAG: düğümlerin bağ gücü, GR: bir kavşaktaki en çok uç
// T1: temel sesin sönme süresi (s), T3: 3 kHz'in sönme süresi, Z: empedans, ap: sertlik (harmonik açılması), sert: mızrap keskinliği
export const MALZEME = [
  { ad: 'İpek', T1: 4.2, T3: .9, Z: 1, ap: 0, kat: 1, sert: .10 },
  { ad: 'Kiriş', T1: 2.6, T3: .28, Z: 1.5, ap: 0, kat: .6, sert: .16 },
  { ad: 'Çelik', T1: 7, T3: 2.4, Z: 1.2, ap: -.12, kat: 1.12, sert: .05 },
  { ad: 'Bakır', T1: 7.5, T3: .7, Z: 2.2, ap: -.06, kat: .5, sert: .10 },
  { ad: 'Cam', T1: 4.5, T3: 1.8, Z: .9, ap: -.52, kat: 1.35, sert: .06 },
];
// Boncuklu tel: D örnek boyundaki telin P konumlarında r kütleleri varken öteki uçtaki hızı. İlk sıfırı telin temel sesidir.
const uc = (w, D, P, r) => { let y = 0, F = 1, x = 0; for (let i = 0; i <= P.length; i++) { const t = w * ((i < P.length ? P[i] : D) - x), c = Math.cos(t), s = Math.sin(t), q = y * c + F * s; F = F * c - y * s; y = q; if (i < P.length) { F -= r * Math.tan(w / 2) * y; x = P[i]; } } return y; };
// boncuklu telin temel sesi / boş telin sesi; p: konumlar (0-1, artan)
export function boncukOran(f, p, r, sr = 48000) { const D = sr / (2 * f), P = p.map(x => x * D), W = Math.PI / D; let a = .01; while (a < 1 && uc(W * (a + .01), D, P, r) > 0) a += .01; let b = a + .01; for (let i = 0; i < 24; i++) { const c = (a + b) / 2; if (uc(W * c, D, P, r) > 0) a = c; else b = c; } return Math.min(1, (a + b) / 2); }
// Cayley dönüşümü: ters bakışık J'den dik matris S = -(I + J/2)(I - J/2)^-1
function kay(J, K) {
  const A = Array.from({ length: K }, (_, i) => { const r = new Float64Array(2 * K); for (let j = 0; j < K; j++) { r[j] = (i === j ? 1 : 0) - J[i * K + j] / 2; r[K + j] = -(i === j ? 1 : 0) - J[i * K + j] / 2; } return r; });
  for (let c = 0; c < K; c++) { let p = c; for (let r = c + 1; r < K; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; const t = A[c]; A[c] = A[p]; A[p] = t; const d = A[c][c]; for (let j = c; j < 2 * K; j++) A[c][j] /= d; for (let r = 0; r < K; r++) if (r !== c) { const f = A[r][c]; if (f) for (let j = c; j < 2 * K; j++) A[r][j] -= f * A[c][j]; } }
  return A.map(r => r.subarray(K));
}
export class Motor {
  constructor(sr) {
    this.sr = sr; this.w = 0; this.n = 0;
    const F = k => new Float64Array(k), I = k => new Int32Array(k);
    this.R = new Float32Array(EM * N); this.L = new Float32Array(EM * N);
    this.uid = I(EM); this.ea = I(EM); this.eb = I(EM); this.mat = I(EM); this.f = F(EM); this.ft = F(EM); this.Z = F(EM);
    this.d = F(EM); this.di = I(EM); this.h0 = F(EM); this.h1 = F(EM); this.h2 = F(EM); this.h3 = F(EM);
    this.g = F(EM); this.a = F(EM); this.ap = F(EM); this.sA = F(EM); this.sB = F(EM);
    this.x1 = F(EM); this.y1 = F(EM); this.x2 = F(EM); this.y2 = F(EM); this.x3 = F(EM); this.y3 = F(EM); this.x4 = F(EM); this.y4 = F(EM);
    this.pl = F(EM); this.pr = F(EM); this.pk = F(EM); this.uyku = I(EM); this.on = new Uint8Array(EM); this.sus = F(EM).fill(1);
    this.nu = I(NM); this.fix = new Uint8Array(NM); this.ek = F(EM); this.zq = F(EM).fill(1); this.pk2 = new Float32Array(EM); this.ox = F(EM).fill(1);
    // kavşaklar: kO/kS uçların ve matrisin başı, kN uç sayısı, kU uç numaraları (ip*2 + uç), bag en güçlü bağ
    this.nk = 0; this.kO = I(KM); this.kS = I(KM); this.kN = I(KM); this.kU = I(EM * 2); this.SK = F(EM * 2 * GR); this.bag = F(KM); this.gi = F(EM * 2 * BL); this.ci = F(EM * 2 * BL); this.t8 = F(BL); this.o8 = F(BL * 2); this.blok = BL;
    this.nE = Array.from({ length: NM }, () => []);
    this.C = []; this.bon = new Uint8Array(EM); this.kuy = []; this.dugum = 60; this.rng = 1234567;
    // oda
    const ln = [1129, 1447, 1733, 2011, 2357, 2687, 2999, 3331].map(x => Math.round(x * sr / 48000));
    this.rl = ln; this.rb = ln.map(x => new Float32Array(x)); this.ri = I(8); this.rz = F(8); this.rt = 2.6; this.rm8 = F(8); this.oda = .3; this.odaK = .35; this.odaAyar();
    this.hl = this.hr = this.hl1 = this.hr1 = this.tl = this.tr = 0; this.env = 0; this.kaz = 1; this.ses = 1; this.seT = 1;
    this.ruz = 0; this.ruzT = 0; this.yag = 0; this.yagT = 0; this.nz = F(4); this.act = I(EM); this.nact = I(KM); this.vu = 0; this.sl = this.sr2 = this.ol = this.or = 0; this.kop = 0;
  }
  rnd() { let x = this.rng; x ^= x << 13; x ^= x >>> 17; x ^= x << 5; this.rng = x; return x / 2147483648; }
  odaAyar() { for (let i = 0; i < 8; i++) this.rm8[i] = Math.pow(10, -3 * this.rl[i] / (this.rt * this.sr)); }
  ag(g) { // {dugum, n:[[fix]], e:[[slot,uid,a,b,mat,f,pan]]}
    if (g.dugum) this.dugum = g.dugum;
    const var_ = new Uint8Array(EM); for (const q of this.nE) q.length = 0;
    for (let i = 0; i < NM; i++) { this.nu[i] = g.n[i] ? g.n[i][1] : 0; this.fix[i] = g.n[i] ? g.n[i][0] : 1; }
    for (const [e, u, a, b, m, f, pan] of g.e) {
      var_[e] = 1; const yeni = this.uid[e] !== u; this.ea[e] = a; this.eb[e] = b; this.mat[e] = m; this.Z[e] = MALZEME[m].Z; this.zq[e] = Math.sqrt(this.Z[e]); this.ft[e] = f;
      if (yeni) { if (this.on[e]) this.kop = 1; this.uid[e] = u; this.f[e] = f; this.sil(e); this.on[e] = 0; }
      const p = (Math.max(-1, Math.min(1, pan)) * .75 + 1) * Math.PI / 4; this.pl[e] = Math.cos(p); this.pr[e] = Math.sin(p); this.nE[a].push(e); this.nE[b].push(e); this.par(e);
    }
    for (let e = 0; e < EM; e++) if (!var_[e] && this.uid[e]) { if (this.on[e]) this.kop = 1; this.uid[e] = 0; this.on[e] = 0; this.sil(e); }
    this.C = this.C.filter(c => this.uid[c.e] && c.u === this.uid[c.e]); this.bonSay();
    this.kavsak(); for (const [e] of g.e) this.par(e);
  }
  // Köşegen gerçek olduğundan tel kendi perdesinden kaymaz. (Kütleli düğüm evreyi 1/frekansla kaydırıyor, gevşek ağda
  // temel ses 48 sent tiz, kısmi sesler 90 sent pes kalıyordu.) Perdeleri çakışan komşularda bağ kısılır, vuru yavaş kalsın.
  kavsak() {
    let o = 0, q = 0, n = 0; this.ek.fill(0);
    for (let i = 0; i < NM; i++) if (!this.fix[i]) for (let g = 0, T = this.nE[i]; g < T.length; g += GR) {
      const E = T.slice(g, g + GR), K = E.length, J = new Float64Array(K * K); let z = 0, fa = 300, enb = 0; for (const e of E) { z += this.Z[e]; fa = Math.min(fa, this.ft[e] * 1.3); } const x0 = BAG / (this.dugum * Math.max(1, z / 4));
      for (let k = 0; k < K; k++) for (let l = k + 1; l < K; l++) {
        const a = E[k], b = E[l], f1 = this.ft[a], f2 = this.ft[b], r = Math.max(f1, f2) / Math.min(f1, f2), m = Math.round(r), c = 1200 * Math.log2(r / m) / 70, yk = m <= 4 ? Math.exp(-c * c) : 0;
        let x = x0 * this.zq[a] * this.zq[b] * Math.min(1.3, fa / Math.sqrt(f1 * f2)); x += (Math.min(x, .024) - x) * yk; J[k * K + l] = x; J[l * K + k] = -x; enb = Math.max(enb, x);
        for (const [p, s] of [[a, b], [b, a]]) { const t = Math.PI * this.ft[p] / this.ft[s], sn = Math.sin(t); this.ek[p] += x * x / 2 * sn * Math.cos(t) / (sn * sn + .004 + x * x / 4); }
      }
      kay(J, K).forEach((r, k) => { this.SK.set(r, o + k * K); this.kU[q + k] = E[k] * 2 + (this.ea[E[k]] === i ? 0 : 1); }); this.kO[n] = q; this.kS[n] = o; this.kN[n] = K; this.bag[n++] = enb; o += K * K; q += K;
    }
    this.nk = n;
  }
  sil(e) { this.R.fill(0, e * N, e * N + N); this.L.fill(0, e * N, e * N + N); for (const k of ['sA', 'sB', 'x1', 'y1', 'x2', 'y2', 'x3', 'y3', 'x4', 'y4', 'pk', 'pk2']) this[k][e] = 0; }
  par(e) {
    const sr = this.sr, f = this.f[e], m = MALZEME[this.mat[e]], w = T * f / sr, sus = this.sus[e];
    // Kısa teller daha çabuk söner; uzun bas teller biraz uzun.
    const T1 = m.T1 * sus * Math.pow(220 / f, .35), T3 = Math.min(m.T3 * sus, T1 * .8);
    this.g[e] = Math.pow(10, -3 / (2 * f * T1));
    const h = Math.pow(10, -3 / (2 * f) * Math.max(.02, 1 / T3 - 1 / T1)), h2 = h * h, c3 = Math.cos(T * 3000 / sr), A = 1 - h2, B = 1 - h2 * c3;
    const a = this.a[e] = A < 1e-9 ? 0 : (B - Math.sqrt(Math.max(0, B * B - A * A))) / A;
    const ap = this.ap[e] = m.ap;
    let d = sr / (2 * f); // tek yön gecikmesi
    d -= Math.atan2(a * Math.sin(w), 1 - a * Math.cos(w)) / w;
    if (ap) { const c = ap; d -= 2 * (Math.atan2(Math.sin(w), c + Math.cos(w)) - Math.atan2(c * Math.sin(w), 1 + c * Math.cos(w))) / w; }
    d += this.ek[e] / (2 * w); d = Math.max(3, Math.min(2040, d)); // komşu tellerin ikinci dereceden evre payı
    if (this.bon[e]) { // boncuk tam örneğe oturur; kayan perdeyi telin boyu kapatır
      const B = this.C.filter(c => c.tip === 4 && c.e === e), f0 = sr / (2 * f), ek = f0 - d, r = B[0]?.vt ?? 0, wh = w * this.ox[e], di = d | 0; for (const c of B) c.m0 = Math.max(2, Math.min(di - 2, Math.round(c.p * d))); const K = B.map(c => c.m0).sort((x, y) => x - y);
      if (r) { let lo = Math.max(3 + ek, f0 * .9 - 2), hi = f0 * 1.1 + 2; for (let i = 0; i < 22; i++) { const D = (lo + hi) / 2, t = (D - (D - ek | 0)) / 2; if (uc(wh, D, K.map(k => k + t), r) > 0) lo = D; else hi = D; } d = Math.max(3, (lo + hi) / 2 - ek); }
    }
    this.d[e] = d; const i = this.di[e] = d | 0, r = d - i;
    this.h0[e] = -r * (r - 1) * (r - 2) / 6; this.h1[e] = (r + 1) * (r - 1) * (r - 2) / 2; this.h2[e] = -(r + 1) * r * (r - 2) / 2; this.h3[e] = (r + 1) * r * (r - 1) / 6;
  }
  uyan(e) { if (!this.on[e] && this.uid[e]) { this.on[e] = 1; this.uyku[e] = 0; } }
  // Mızrap: bırakılan üçgen biçimi doğrudan dalgalara yazar.
  cek(e, p, amp, sert = 1) {
    if (!this.uid[e]) return; this.uyan(e); p = Math.max(.04, Math.min(.96, p));
    const d = this.d[e], D = d | 0, o = e * N, w = this.w, sg = Math.max(1.5 / d, MALZEME[this.mat[e]].sert * .5 / sert, .00006 * this.sr / d), s = this.rnd() < 0 ? -1 : 1;
    for (let k = 0; k <= D; k++) {
      let x = (k / d - p) / sg * .5 + .5; x = x < 0 ? 0 : x > 1 ? 1 : x; x = x * x * (3 - 2 * x);
      const y = s * amp * ((1 - p) - x); this.R[o + (w - k & M)] -= y; this.L[o + (w - (D - k) & M)] += y;
    }
  }
  // Temaslar: 1 parmak, 2 yay, 3 rüzgâr, 4 kütle
  temas(id, e, tip, p, v, b) {
    let c = this.C.find(q => q.id === id); const es = c?.tip === 4 ? c.e : -1;
    if (c && (c.e !== e || tip === 0)) { // bırakılan ya da başka tele geçen temas; yay ve rüzgâr sönerek gider
      if (c.tip === 2 || c.tip === 3) { c.son = 1; c.vt = 0; c.id = -1; } else this.C.splice(this.C.indexOf(c), 1); c = null;
    }
    if (tip && this.uid[e] && p >= 0 && p <= 1) {
      if (tip === 4) v *= this.sr / 48000; if (!c) { if (this.C.length >= CM) return; c = { id, e, u: this.uid[e], tip, p, v: 0, vt: v, b, s: 0, son: 0, n: 0, pt: p, m0: 0 }; this.C.push(c); }
      c.pt = p; c.vt = v; c.b = b; if (tip === 1) c.v = v; if (tip === 2 || tip === 3) this.uyan(e); if (tip === 4) { this.bonSay(); this.par(e); }
    }
    if (es >= 0) { this.bonSay(); if (this.uid[es]) this.par(es); }
  }
  bonSay() { this.bon.fill(0); this.ox.fill(1); for (const c of this.C) if (c.tip === 4) { this.bon[c.e]++; this.ox[c.e] = c.b; } }
  emir(m) {
    switch (m.k) {
      case 'ag': this.ag(m); break;
      case 'f': for (let i = 0; i < m.f.length; i++) if (this.uid[i] && m.f[i] > 0) this.ft[i] = m.f[i]; break;
      case 'cek': this.cek(m.e, m.p, m.a, m.s); break;
      case 'temas': this.temas(m.id, m.e, m.t, m.p, m.v, m.b); break;
      case 'ayar': if (m.ses != null) this.seT = m.ses; if (m.rt) { this.rt = m.rt; this.odaAyar(); } if (m.oda != null) this.oda = m.oda; if (m.ruz != null) this.ruzT = m.ruz; if (m.yag != null) this.yagT = m.yag; break;
      case 'sus': for (let e = 0; e < EM; e++) { this.sil(e); this.on[e] = 0; } this.kop = 1; break;
    }
  }
  al(m) { // bırakış, aynı elin sırada bekleyen temaslarını da iptal eder; yoksa ses takılı kalır
    if (m.k === 'temas' && m.t === 0) this.kuy = this.kuy.filter(q => !(q.k === 'temas' && q.id === m.id && q.t0 > (m.t0 || 0)));
    if (m.t0) { let i = this.kuy.length; while (i && this.kuy[i - 1].t0 > m.t0) i--; this.kuy.splice(i, 0, m); } else this.emir(m); }
  process(oL, oR, n) {
    const now = this.n / this.sr; while (this.kuy.length && this.kuy[0].t0 <= now) this.emir(this.kuy.shift());
    const { R, L, ea, eb, di, h0, h1, h2, h3, g, a, ap, sA, sB, x1, y1, x2, y2, x3, y3, x4, y4, pl, pr, pk, pk2, fix, on, act, nact, C, gi, ci, t8, o8, kO, kS, kN, kU, SK, zq, bag } = this;
    for (let e = 0; e < EM; e++) { const t = this.ft[e], f = this.f[e]; if (this.uid[e] && Math.abs(t - f) > 1e-4 * f) { this.f[e] = f * Math.pow(t / f, .3); this.par(e); } }
    for (let i = 0; i < this.nk; i++) { const u = kO[i], v = u + kN[i]; let m = 0; for (let k = u; k < v; k++) { const t = pk2[kU[k] >> 1]; if (t > m) m = t; } if (m * bag[i] > 1.6e-4) for (let k = u; k < v; k++) this.uyan(kU[k] >> 1); }
    let na = 0, nn = 0; for (let e = 0; e < EM; e++) if (on[e]) act[na++] = e;
    for (let i = 0; i < this.nk; i++) for (let k = kO[i], v = k + kN[i]; k < v; k++) if (on[kU[k] >> 1]) { nact[nn++] = i; break; }
    let B = this.blok; for (let k = 0; k < na; k++) while (B >= di[act[k]]) B >>= 1;
    for (let j = C.length - 1; j >= 0; j--) { const c = C[j], e = c.e; c.v += (c.vt - c.v) * .12; if (c.p !== c.pt) { c.p = Math.abs(c.pt - c.p) < 5e-4 ? c.pt : c.p + (c.pt - c.p) * .2; if (c.tip === 4) this.par(e); } const D = di[e]; c.m = c.tip === 4 ? Math.min(c.m0, D - 2) : Math.max(2, Math.min(D - 2, Math.round(c.p * this.d[e]))); c.q = D - c.m; if (c.son && Math.abs(c.v) < .002) { C.splice(j, 1); continue; } if (on[c.e]) { if (c.tip !== 4 && D >= 2 * BL) { c.m = Math.max(BL, Math.min(D - BL, c.m)); c.q = D - c.m; } while (B > 1 && (B > c.m || B > c.q)) B >>= 1; } }
    const nc = C.length; let w = this.w, mx = 0;
    // Gecikme hatları BL örnekten uzun olduğu sürece öbek öbek işlemek örnek örnek işlemekle aynı sonucu verir.
    for (let i = 0, b = 0; i < n; i += b) {
      b = Math.min(B, n - i);
      if (nc) for (let t = 1; t <= b; t++) for (let j = 0; j < nc; j++) {
        const c = C[j], e = c.e; if (!on[e]) continue;
        const o = e * N, iR = o + (w + t - c.m & M), iL = o + (w + t - c.q & M), A = R[iR], B = L[iL];
        if (c.tip === 4) { const r = c.v, vj = (2 * (A + B) + 2 * r * c.s) / (2 + r); c.s = vj - c.s; R[iR] = vj - B; L[iL] = vj - A; }
        else {
          const u = A + B; let F;
          if (c.tip === 1) F = -u * c.v;
          else if (c.tip === 2) { const dv = c.v * (1 + .03 * this.rnd()) - u; let t = Math.abs(dv) * c.b + .75; t *= t; t = 1 / (t * t); F = dv * (t > .98 ? .98 : t) * Math.min(1, Math.abs(c.v) * 40); }
          else { c.n += (this.rnd() - c.n) * .25; const k = c.v; F = u * k * .05 * (1 - Math.min(3, u * u * 90 / (k + .05))) + c.n * k * .006; }
          R[iR] = A + F; L[iL] = B + F;
        }
      }
      for (let k = 0; k < na; k++) {
        const e = act[k], o = e * N, q0 = h0[e], q1 = h1[e], q2 = h2[e], q3 = h3[e], al = a[e], gg = g[e] * (1 - al), c = ap[e], zz = zq[e], PA = e * 2 * BL, PB = PA + BL; let sa = sA[e], sb = sB[e], mk = pk[e], p = w + 1 - di[e];
        let r1 = R[o + (p & M)], r2 = R[o + (p - 1 & M)], r3 = R[o + (p - 2 & M)], l1 = L[o + (p & M)], l2 = L[o + (p - 1 & M)], l3 = L[o + (p - 2 & M)];
        for (let t = 0; t < b; t++) { const z = o + (++p & M), r0 = R[z], l0 = L[z]; sb = gg * (r0 * q0 + r1 * q1 + r2 * q2 + r3 * q3) + al * sb; sa = gg * (l0 * q0 + l1 * q1 + l2 * q2 + l3 * q3) + al * sa; r3 = r2; r2 = r1; r1 = r0; l3 = l2; l2 = l1; l1 = l0; gi[PA + t] = sa * zz; gi[PB + t] = sb * zz; const m = sa < 0 ? -sa : sa; if (m > mk) mk = m; }
        sA[e] = sa; sB[e] = sb; pk[e] = mk;
        if (c !== 0) for (let t = 0; t < b; t++) { let v = gi[PB + t], y = c * (v - y1[e]) + x1[e]; x1[e] = v; y1[e] = y; gi[PB + t] = y2[e] = c * (y - y2[e]) + x2[e]; x2[e] = y; v = gi[PA + t]; y = c * (v - y3[e]) + x3[e]; x3[e] = v; y3[e] = y; gi[PA + t] = y4[e] = c * (y - y4[e]) + x4[e]; x4[e] = y; }
      }
      for (let z = 0; z < nn; z++) {
        const j = nact[z], K = kN[j], u = kO[j]; let m = kS[j];
        for (let k = 0; k < K; k++, m += K) { const p = kU[u + k]; if (!on[p >> 1]) continue; for (let t = 0; t < b; t++) t8[t] = 0; for (let q = 0; q < K; q++) { const r = kU[u + q]; if (!on[r >> 1]) continue; const s = SK[m + q], Q = r * BL; for (let t = 0; t < b; t++) t8[t] += s * gi[Q + t]; } const P = p * BL; for (let t = 0; t < b; t++) ci[P + t] = t8[t]; }
      }
      o8.fill(0);
      for (let k = 0; k < na; k++) {
        const e = act[k], o = e * N, zz = zq[e], iz = 1 / zz, PA = e * 2 * BL, PB = PA + BL, f1 = fix[ea[e]], f2 = fix[eb[e]], gl = pl[e] * zz, gr = pr[e] * zz;
        for (let t = 0; t < b; t++) { const A = gi[PA + t], oa = f1 ? -A : ci[PA + t], ob = f2 ? -gi[PB + t] : ci[PB + t], z = o + (w + 1 + t & M), F = A - oa; R[z] = oa * iz; L[z] = ob * iz; o8[t] += F * gl; o8[BL + t] += F * gr; }
      }
      w = w + b & M;
      for (let t = 0; t < b; t++) {
      let l = o8[t], r = o8[BL + t];
      // tel kesilince ya da ağ değişince kalan sıçramayı iki milisaniyede erit
      if (this.kop) { this.kop = 0; this.ol += this.sl - l; this.or += this.sr2 - r; } this.sl = l; this.sr2 = r; l += this.ol; r += this.or; this.ol *= .99; this.or *= .99;
      // dış ses: çok alçağı at, tizi biraz yumuşat
      this.hl1 += (l - this.hl1) * .0062; this.hr1 += (r - this.hr1) * .0062; l -= this.hl1; r -= this.hr1;
      this.tl += (l - this.tl) * .32; this.tr += (r - this.tr) * .32; l = this.tl * .8 + l * .2; r = this.tr * .8 + r * .2;
      // ortam: esinti ve yağmur
      if (this.ruz > 1e-4 || this.yag > 1e-4) { const q = this.nz, n1 = this.rnd(), n2 = this.rnd(); q[0] += (n1 - q[0]) * .03; q[1] += (n2 - q[1]) * .03; q[2] += (n1 - q[2]) * .35; q[3] += (n2 - q[3]) * .35; l += q[0] * this.ruz * .05 + (n1 - q[2]) * this.yag * .01; r += q[1] * this.ruz * .05 + (n2 - q[3]) * this.yag * .01; }
      // oda (8 hatlı geri beslemeli gecikme ağı)
      const rz = this.rz, rb = this.rb, ri = this.ri, g8 = this.rm8, K = this.odaK; let x0 = rb[0][ri[0]], x_1 = rb[1][ri[1]], x_2 = rb[2][ri[2]], x_3 = rb[3][ri[3]], x_4 = rb[4][ri[4]], x5 = rb[5][ri[5]], x6 = rb[6][ri[6]], x7 = rb[7][ri[7]];
      const wl = x0 - x_2 + x_4 - x6, wr = x_1 - x_3 + x5 - x7;
      x0 = rz[0] += (x0 * g8[0] - rz[0]) * (1 - K); x_1 = rz[1] += (x_1 * g8[1] - rz[1]) * (1 - K); x_2 = rz[2] += (x_2 * g8[2] - rz[2]) * (1 - K); x_3 = rz[3] += (x_3 * g8[3] - rz[3]) * (1 - K); x_4 = rz[4] += (x_4 * g8[4] - rz[4]) * (1 - K); x5 = rz[5] += (x5 * g8[5] - rz[5]) * (1 - K); x6 = rz[6] += (x6 * g8[6] - rz[6]) * (1 - K); x7 = rz[7] += (x7 * g8[7] - rz[7]) * (1 - K);
      const S = (x0 + x_1 + x_2 + x_3 + x_4 + x5 + x6 + x7) * .25, il = l * .35 + 1e-15, ir = r * .35 - 1e-15;
      rb[0][ri[0]] = il + x0 - S; rb[1][ri[1]] = ir + x_1 - S; rb[2][ri[2]] = il + x_2 - S; rb[3][ri[3]] = ir + x_3 - S; rb[4][ri[4]] = il + x_4 - S; rb[5][ri[5]] = ir + x5 - S; rb[6][ri[6]] = il + x6 - S; rb[7][ri[7]] = ir + x7 - S;
      for (let k = 0; k < 8; k++) if (++ri[k] >= this.rl[k]) ri[k] = 0;
      l = (l + wl * this.oda) * .42; r = (r + wr * this.oda) * .42;
      const p = Math.max(l < 0 ? -l : l, r < 0 ? -r : r); this.env += (p - this.env) * (p > this.env ? .02 : .00006);
      const kz = (this.env > .28 ? Math.pow(.28 / this.env, .72) : 1); this.kaz += (kz - this.kaz) * .01; const G = this.kaz * 1.5 * this.ses;
      l *= G; r *= G; l = .9 * Math.tanh(l / .9); r = .9 * Math.tanh(r / .9); oL[i + t] = l; oR[i + t] = r; if (l > mx) mx = l;
      }
    }
    if (!(this.env < 1e6)) { this.emir({ k: 'sus' }); for (const b of this.rb) b.fill(0); this.rz.fill(0); this.hl = this.hr = this.hl1 = this.hr1 = this.tl = this.tr = this.env = this.sl = this.sr2 = this.ol = this.or = 0; this.kaz = 1; this.C = this.C.filter(c => c.tip === 4 && Number.isFinite(c.p)); for (const c of this.C) c.s = 0; oL.fill(0); oR.fill(0); }
    this.w = w; this.n += n; this.ses += (this.seT - this.ses) * .05; this.ruz += (this.ruzT - this.ruz) * .01; this.yag += (this.yagT - this.yag) * .005; this.vu = mx;
    for (let k = 0; k < na; k++) { const e = act[k]; pk2[e] = pk[e]; if (pk[e] < 1e-4) { if (++this.uyku[e] > 24) { on[e] = 0; this.sil(e); } } else this.uyku[e] = 0; pk[e] = 0; }
    this.nAct = na;
  }
  // Ekran için: gecikme hatlarındaki gerçek biçim, stroboskopla yavaşlatılmış.
  resim(hiz = 1.6) {
    let k = 0; for (let e = 0; e < EM; e++) if (this.on[e] && this.pk2[e] > 1.5e-4) k++;
    const o = new Float32Array(k * (SH + 2)); let q = 0;
    for (let e = 0; e < EM; e++) {
      if (!(this.on[e] && this.pk2[e] > 1.5e-4)) continue;
      const P = this.sr / (this.f[e] * this.ox[e]), fi = (this.n * hiz / this.sr) % 1, dl = Math.round((((this.n - fi * P) % P) + P) % P), D = this.d[e] | 0, b = e * N, w = this.w - dl;
      o[q++] = e; o[q++] = this.pk2[e]; let y = 0, sy = q; let j = 0;
      for (let i = 0; i <= D; i++) { if (i >= j * D / (SH - 1) - 1e-6 && j < SH) { o[q++] = y; j++; } y += this.L[b + (w - (D - i) & M)] - this.R[b + (w - i & M)]; }
      while (j < SH) { o[q++] = y; j++; } const son = o[sy + SH - 1]; for (let i = 0; i < SH; i++) o[sy + i] -= son * i / (SH - 1);
    }
    return o;
  }
}
