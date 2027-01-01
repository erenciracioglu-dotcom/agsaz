// Ağın ses motoru. Her ip iki yönlü dalga kılavuzu (hız dalgaları), her düğüm kütle yüklü saçılma kavşağı.
export const EM = 190, NM = 150, CM = 72, SH = 17;
const N = 2048, M = N - 1, T = Math.PI * 2;
// T1: temel sesin sönme süresi (s), T3: 3 kHz'in sönme süresi, Z: empedans, ap: sertlik (harmonik açılması), sert: mızrap keskinliği
export const MALZEME = [
  { ad: 'İpek', T1: 4.2, T3: .9, Z: 1, ap: 0, kat: 1, sert: .10 },
  { ad: 'Kiriş', T1: 2.6, T3: .28, Z: 1.5, ap: 0, kat: .6, sert: .16 },
  { ad: 'Çelik', T1: 7, T3: 2.4, Z: 1.2, ap: -.12, kat: 1.12, sert: .05 },
  { ad: 'Bakır', T1: 7.5, T3: .7, Z: 2.2, ap: -.06, kat: .5, sert: .10 },
  { ad: 'Cam', T1: 4.5, T3: 1.8, Z: .9, ap: -.52, kat: 1.35, sert: .06 },
];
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
    this.nu = I(NM); this.fix = new Uint8Array(NM); this.acc = F(NM); this.inv = F(NM); this.rm = F(NM); this.s = F(NM); this.v = F(NM); this.vp = F(NM); this.km = F(NM).fill(1);
    this.nE = Array.from({ length: NM }, () => []);
    this.C = []; this.kuy = []; this.dugum = 60; this.rng = 1234567;
    // oda
    const ln = [1129, 1447, 1733, 2011, 2357, 2687, 2999, 3331].map(x => Math.round(x * sr / 48000));
    this.rl = ln; this.rb = ln.map(x => new Float32Array(x)); this.ri = I(8); this.rz = F(8); this.rt = 2.6; this.rm8 = F(8); this.oda = .3; this.odaK = .35; this.odaAyar();
    this.hl = this.hr = this.hl1 = this.hr1 = this.tl = this.tr = 0; this.env = 0; this.kaz = 1; this.ses = 1; this.seT = 1;
    this.ruz = 0; this.ruzT = 0; this.yag = 0; this.yagT = 0; this.nz = F(4); this.act = I(EM); this.nact = I(NM); this.vu = 0;
  }
  rnd() { let x = this.rng; x ^= x << 13; x ^= x >>> 17; x ^= x << 5; this.rng = x; return x / 2147483648; }
  odaAyar() { for (let i = 0; i < 8; i++) this.rm8[i] = Math.pow(10, -3 * this.rl[i] / (this.rt * this.sr)); }
  ag(g) { // {dugum, n:[[fix]], e:[[slot,uid,a,b,mat,f,pan]]}
    if (g.dugum) this.dugum = g.dugum;
    const var_ = new Uint8Array(EM); for (const q of this.nE) q.length = 0;
    for (let i = 0; i < NM; i++) { const nu = g.n[i] ? g.n[i][1] : 0; if (nu !== this.nu[i]) { this.s[i] = this.v[i] = 0; this.nu[i] = nu; } this.fix[i] = g.n[i] ? g.n[i][0] : 1; }
    for (const [e, u, a, b, m, f, pan] of g.e) {
      var_[e] = 1; const yeni = this.uid[e] !== u; this.ea[e] = a; this.eb[e] = b; this.mat[e] = m; this.Z[e] = MALZEME[m].Z; this.ft[e] = f;
      if (yeni) { this.uid[e] = u; this.f[e] = f; this.sil(e); this.on[e] = 0; }
      const p = (Math.max(-1, Math.min(1, pan)) * .75 + 1) * Math.PI / 4; this.pl[e] = Math.cos(p); this.pr[e] = Math.sin(p); this.nE[a].push(e); this.nE[b].push(e); this.par(e);
    }
    for (let e = 0; e < EM; e++) if (!var_[e] && this.uid[e]) { this.uid[e] = 0; this.on[e] = 0; this.sil(e); }
    this.C = this.C.filter(c => this.uid[c.e] && (!c.u || c.u === this.uid[c.e]));
    const m = this.dugum; // düğüm kütlesi: 300 Hz'te empedansın kaç katı
    for (let i = 0; i < NM; i++) { let z = 0, fa = 300; for (const e of this.nE[i]) { z += this.Z[e]; fa = Math.min(fa, this.ft[e] * 1.3); } const mm = m * Math.max(1, z / 4) / (T * fa); this.rm[i] = 2 * mm * this.sr; this.km[i] = mm; this.inv[i] = z ? 2 / (z + this.rm[i] + .15) : 0; }
    for (const [e] of g.e) this.par(e);
  }
  sil(e) { this.R.fill(0, e * N, e * N + N); this.L.fill(0, e * N, e * N + N); for (const k of ['sA', 'sB', 'x1', 'y1', 'x2', 'y2', 'x3', 'y3', 'x4', 'y4', 'pk']) this[k][e] = 0; }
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
    // kütleli düğümün evre payı (iki ucun ortalaması)
    let ek = 0; for (const q of [this.ea[e], this.eb[e]]) if (!this.fix[q] && this.km[q]) { const x = 2 * this.Z[e] / (T * f * this.km[q]); ek += Math.atan(x) / w / 2; }
    d += ek; d = Math.max(3, Math.min(900, d));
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
    let c = this.C.find(q => q.id === id);
    if (c && (c.e !== e || tip === 0)) { if (tip === 0 && (c.tip === 2 || c.tip === 3)) { c.son = 1; c.vt = 0; c.id = -1; return; } this.C.splice(this.C.indexOf(c), 1); if (tip === 0) return; if (c.tip === 2 || c.tip === 3) { c.son = 1; c.vt = 0; c.id = -1; this.C.push(c); } c = null; }
    if (tip === 0 || !this.uid[e]) return;
    if (!c) { if (this.C.length >= CM) return; c = { id, e, u: this.uid[e], tip, p, v: 0, vt: v, b, s: 0, son: 0, n: 0, pt: p }; this.C.push(c); }
    c.pt = p; c.vt = v; c.b = b; if (tip === 1) c.v = v; if (tip !== 4 && tip !== 1) this.uyan(e);
  }
  emir(m) {
    switch (m.k) {
      case 'ag': this.ag(m); break;
      case 'f': for (let i = 0; i < m.f.length; i++) if (this.uid[i] && m.f[i] > 0) this.ft[i] = m.f[i]; break;
      case 'cek': this.cek(m.e, m.p, m.a, m.s); break;
      case 'temas': this.temas(m.id, m.e, m.t, m.p, m.v, m.b); break;
      case 'ayar': if (m.ses != null) this.seT = m.ses; if (m.rt) { this.rt = m.rt; this.odaAyar(); } if (m.oda != null) this.oda = m.oda; if (m.ruz != null) this.ruzT = m.ruz; if (m.yag != null) this.yagT = m.yag; break;
      case 'sus': for (let e = 0; e < EM; e++) { this.sil(e); this.on[e] = 0; } this.s.fill(0); break;
    }
  }
  al(m) { if (m.t0) { let i = this.kuy.length; while (i && this.kuy[i - 1].t0 > m.t0) i--; this.kuy.splice(i, 0, m); } else this.emir(m); }
  process(oL, oR, n) {
    const now = this.n / this.sr; while (this.kuy.length && this.kuy[0].t0 <= now) this.emir(this.kuy.shift());
    const { R, L, ea, eb, Z, di, h0, h1, h2, h3, g, a, ap, sA, sB, x1, y1, x2, y2, x3, y3, x4, y4, pl, pr, pk, acc, inv, rm, s, v, vp, fix, on, act, nact, C } = this;
    const ye = this.ye ??= new Float64Array(EM); ye.fill(1); const ox = this.ox ??= new Float64Array(EM); ox.fill(1); for (const c of C) if (c.tip === 2) ye[c.e] = 1.0075; else if (c.tip === 4) ox[c.e] = c.b; for (let e = 0; e < EM; e++) { const t = this.ft[e] * ye[e], f = this.f[e]; if (this.uid[e] && Math.abs(t - f) > 1e-4 * f) { this.f[e] = f * Math.pow(t / f, .3); this.par(e); } }
    for (let i = 0; i < NM; i++) if (vp[i] > 1.6e-4) { const q = this.nE[i]; for (let k = 0; k < q.length; k++) this.uyan(q[k]); vp[i] = 0; } else vp[i] = 0;
    let na = 0, nn = 0; for (let e = 0; e < EM; e++) if (on[e]) act[na++] = e;
    for (let i = 0; i < NM; i++) if (!fix[i]) { const q = this.nE[i]; for (let k = 0; k < q.length; k++) if (on[q[k]]) { nact[nn++] = i; break; } }
    for (let j = C.length - 1; j >= 0; j--) { const c = C[j]; c.m = Math.max(2, Math.min((this.d[c.e] | 0) - 2, Math.round(c.p * this.d[c.e]))); c.q = (this.d[c.e] | 0) - c.m; c.v += (c.vt - c.v) * .12; c.p += (c.pt - c.p) * .2; if (c.son && Math.abs(c.v) < .002) C.splice(j, 1); }
    const nc = C.length; let w = this.w, mx = 0;
    for (let i = 0; i < n; i++) {
      w = w + 1 & M;
      for (let j = 0; j < nc; j++) {
        const c = C[j], e = c.e; if (!on[e]) continue;
        const o = e * N, iR = o + (w - c.m & M), iL = o + (w - c.q & M), A = R[iR], B = L[iL];
        if (c.tip === 4) { const r = c.v, vj = (2 * (A + B) + 2 * r * c.s) / (2 + r); c.s = vj - c.s; R[iR] = vj - B; L[iL] = vj - A; }
        else {
          const u = A + B; let F;
          if (c.tip === 1) F = -u * c.v;
          else if (c.tip === 2) { const dv = c.v * (1 + .03 * this.rnd()) - u; let t = Math.abs(dv) * c.b + .75; t *= t; t = 1 / (t * t); F = dv * (t > .98 ? .98 : t) * Math.min(1, Math.abs(c.v) * 40); }
          else { c.n += (this.rnd() - c.n) * .25; const k = c.v; F = u * k * .05 * (1 - Math.min(3, u * u * 90 / (k + .05))) + c.n * k * .006; }
          R[iR] = A + F; L[iL] = B + F;
        }
      }
      let l = 0, r = 0;
      for (let k = 0; k < na; k++) {
        const e = act[k], o = e * N, p = w - di[e], i0 = p + 1 & M, i1 = p & M, i2 = p - 1 & M, i3 = p - 2 & M, q0 = h0[e], q1 = h1[e], q2 = h2[e], q3 = h3[e], al = a[e], gg = g[e] * (1 - al), c = ap[e];
        let B = sB[e] = gg * (R[o + i0] * q0 + R[o + i1] * q1 + R[o + i2] * q2 + R[o + i3] * q3) + al * sB[e];
        let A = sA[e] = gg * (L[o + i0] * q0 + L[o + i1] * q1 + L[o + i2] * q2 + L[o + i3] * q3) + al * sA[e];
        if (c !== 0) {
          let y = c * (B - y1[e]) + x1[e]; x1[e] = B; y1[e] = y; B = c * (y - y2[e]) + x2[e]; x2[e] = y; y2[e] = B;
          y = c * (A - y3[e]) + x3[e]; x3[e] = A; y3[e] = y; A = c * (y - y4[e]) + x4[e]; x4[e] = y; y4[e] = A;
        }
        this.v; acc[ea[e]] += Z[e] * A; acc[eb[e]] += Z[e] * B; sA2[e] = A; sB2[e] = B;
        const t = A < 0 ? -A : A; if (t > pk[e]) pk[e] = t;
      }
      for (let k = 0; k < nn; k++) { const j = nact[k], vj = (acc[j] + rm[j] * s[j]) * inv[j]; s[j] = vj - s[j]; v[j] = vj; acc[j] = 0; const t = vj < 0 ? -vj : vj; if (t > vp[j]) vp[j] = t; }
      for (let k = 0; k < na; k++) {
        const e = act[k], o = e * N + w, na_ = ea[e], nb = eb[e], A = sA2[e], B = sB2[e];
        let oa, ob; if (fix[na_]) { oa = -A; acc[na_] = 0; } else oa = v[na_] - A; if (fix[nb]) { ob = -B; acc[nb] = 0; } else ob = v[nb] - B;
        R[o] = oa; L[o] = ob; const F = (A - oa) * Z[e]; l += F * pl[e]; r += F * pr[e];
      }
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
      l *= G; r *= G; l = .9 * Math.tanh(l / .9); r = .9 * Math.tanh(r / .9); oL[i] = l; oR[i] = r; if (l > mx) mx = l;
    }
    this.w = w; this.n += n; this.ses += (this.seT - this.ses) * .05; this.ruz += (this.ruzT - this.ruz) * .01; this.yag += (this.yagT - this.yag) * .005; this.vu = mx;
    for (let k = 0; k < na; k++) { const e = act[k]; if (pk[e] < 1e-4) { if (++this.uyku[e] > 24) { on[e] = 0; this.sil(e); } } else this.uyku[e] = 0; this.sus; this.pk2 ??= new Float32Array(EM); this.pk2[e] = pk[e]; pk[e] = 0; }
    this.nAct = na;
  }
  // Ekran için: gecikme hatlarındaki gerçek biçim, stroboskopla yavaşlatılmış.
  resim(hiz = 1.6) {
    let k = 0; for (let e = 0; e < EM; e++) if (this.on[e] && this.pk2?.[e] > 1.5e-4) k++;
    const o = new Float32Array(k * (SH + 2)); let q = 0;
    for (let e = 0; e < EM; e++) {
      if (!(this.on[e] && this.pk2?.[e] > 1.5e-4)) continue;
      const P = this.sr / (this.f[e] * (this.ox?.[e] || 1)), fi = (this.n * hiz / this.sr) % 1, dl = Math.round((((this.n - fi * P) % P) + P) % P), D = this.d[e] | 0, b = e * N, w = this.w - dl;
      o[q++] = e; o[q++] = this.pk2[e]; let y = 0, sy = q; let j = 0;
      for (let i = 0; i <= D; i++) { if (i >= j * D / (SH - 1) - 1e-6 && j < SH) { o[q++] = y; j++; } y += this.L[b + (w - (D - i) & M)] - this.R[b + (w - i & M)]; }
      while (j < SH) { o[q++] = y; j++; } const son = o[sy + SH - 1]; for (let i = 0; i < SH; i++) o[sy + i] -= son * i / (SH - 1);
    }
    return o;
  }
}
const sA2 = new Float64Array(EM), sB2 = new Float64Array(EM);
