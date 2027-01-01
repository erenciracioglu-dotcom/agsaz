import { MALZEME, EM, NM, boncukOran } from './dsp.js';
export const rastgele = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const k53 = (...a) => a.map(x => x * 1200 / 53);
// c: sent, g: güçlü dereceler, p: dizinin tekrar aralığı
export const DIZI = [
  { ad: 'Çoban', not: 'beş ses', c: [0, 204, 386, 702, 884], g: [0, 3] },
  { ad: 'Hüzün', not: 'beş ses', c: [0, 316, 498, 702, 1018], g: [0, 3, 2] },
  { ad: 'Rast', not: 'makam', c: k53(0, 9, 17, 22, 31, 40, 48), g: [0, 4, 2] },
  { ad: 'Uşşak', not: 'makam', c: k53(0, 7, 13, 22, 31, 35, 44), g: [0, 3, 4] },
  { ad: 'Hicaz', not: 'makam', c: k53(0, 5, 17, 22, 31, 35, 44), g: [0, 3, 4] },
  { ad: 'Hüseynî', not: 'makam', c: k53(0, 8, 13, 22, 31, 39, 44), g: [0, 4, 3] },
  { ad: 'Segâh', not: 'makam', c: k53(0, 5, 14, 22, 31, 36, 48), g: [0, 4, 2] },
  { ad: 'Sabâ', not: 'makam', c: k53(0, 8, 13, 18, 31, 35, 44), g: [0, 2] },
  { ad: 'Nihavent', not: 'makam', c: k53(0, 9, 13, 22, 31, 35, 44), g: [0, 4, 2] },
  { ad: 'Doğuşkan', not: 'doğanın dizisi', c: [0, 204, 386, 551, 702, 841, 969], g: [0, 4, 2] },
  { ad: 'Slendro', not: 'beş eşit aralık', c: [0, 240, 480, 720, 960], g: [0, 3] },
  { ad: 'Oktavsız', not: 'on iki ve beşli çatı', c: [0, 293, 585, 878, 1170, 1463], g: [0, 3], p: 1902 },
  { ad: 'Akortsuz', not: 'tel ne derse', c: null },
];
// dizinin h frekansına en yakın perdesi
export function perdeBul(D, karar, h) { const P = D.p || 1200, c = 1200 * Math.log2(h / karar), o = Math.floor(c / P); let en = 1e9, k = c; for (const q of D.c) for (const j of [o - 1, o, o + 1]) { const v = q + j * P; if (Math.abs(v - c) < en) { en = Math.abs(v - c); k = v; } } return karar * 2 ** (k / 1200); }
const KS = 5.5, S0 = 60; // gerinim sertliği, temel gerilim
export const BKUT = 75; // boncuk kütlesi (motor birimi)
let uid = 1;
export const yeniUid = () => uid++;
export class Ag {
  constructor() { this.N = Array(NM).fill(null); this.E = Array(EM).fill(null); this.dizi = 0; this.karar = 146.83; this.dugum = 60; this.vakit = 0; this.sark = .05; this.ton = 1; }
  dugumEkle(x, y, fix = 0) { const i = this.N.indexOf(null); if (i < 0) return -1; this.N[i] = { x, y, hx: x, hy: y, fix, uid: uid++, vx: 0, vy: 0, rx: 0, ry: 0, tut: 0 }; return i; }
  ipEkle(a, b, mat = 0) {
    if (a < 0 || b < 0 || a === b) return -1; for (const e of this.E) if (e && (e.a === a && e.b === b || e.a === b && e.b === a)) return -1;
    const i = this.E.indexOf(null); if (i < 0) return -1; const A = this.N[a], B = this.N[b]; this.E[i] = { a, b, mat, uid: uid++, len0: Math.max(.03, Math.hypot(A.hx - B.hx, A.hy - B.hy)), f0: 200, f: 200, T: 1, isi: 0, dog: 0 }; return i;
  }
  // ip üstündeki nokta (çiyin ağırlığıyla hafif sarkar)
  nokta(e, u, o = {}) { const A = this.N[e.a], B = this.N[e.b], L = Math.abs(A.x - B.x); o.x = A.x + (B.x - A.x) * u; o.y = A.y + (B.y - A.y) * u + this.sark * L * 4 * u * (1 - u); return o; }
  dugumler(i) { const r = []; this.E.forEach((e, k) => { if (e && (e.a === i || e.b === i)) r.push(k); }); return r; }
  enYakin(x, y, r) {
    let b = null, bd = r; const p = {}, q = {};
    this.E.forEach((e, k) => {
      if (!e) return; const A = this.N[e.a], B = this.N[e.b]; if (x < Math.min(A.x, B.x) - r || x > Math.max(A.x, B.x) + r || y < Math.min(A.y, B.y) - r || y > Math.max(A.y, B.y) + r + .1) return;
      this.nokta(e, 0, p); for (let j = 1; j <= 8; j++) { this.nokta(e, j / 8, q); const dx = q.x - p.x, dy = q.y - p.y, t = Math.max(0, Math.min(1, ((x - p.x) * dx + (y - p.y) * dy) / (dx * dx + dy * dy + 1e-9))), d = Math.hypot(x - p.x - dx * t, y - p.y - dy * t); if (d < bd) { bd = d; b = { e: k, u: (j - 1 + t) / 8, d }; } p.x = q.x; p.y = q.y; }
    }); return b;
  }
  enYakinDugum(x, y, r, hepsi) { let b = -1; this.N.forEach((n, i) => { if (!n || n.fix && !hepsi) return; const d = Math.hypot(n.x - x, n.y - y); if (d < r) { r = d; b = i; } }); return b; }
  kesisen(x0, y0, x1, y1) { // parmağın geçtiği ipler: [e,u,t]
    const r = [], p = {}, q = {}; this.E.forEach((e, k) => {
      if (!e) return; const A = this.N[e.a], B = this.N[e.b]; if (Math.max(x0, x1) < Math.min(A.x, B.x) - .02 || Math.min(x0, x1) > Math.max(A.x, B.x) + .02 || Math.max(y0, y1) < Math.min(A.y, B.y) - .02 || Math.min(y0, y1) > Math.max(A.y, B.y) + .1) return;
      this.nokta(e, 0, p); for (let j = 1; j <= 6; j++) { this.nokta(e, j / 6, q); const t = kes(x0, y0, x1, y1, p.x, p.y, q.x, q.y); if (t) { r.push({ e: k, u: (j - 1 + t[1]) / 6, t: t[0] }); break; } p.x = q.x; p.y = q.y; }
    }); return r.sort((a, b) => a.t - b.t);
  }
  bol(k, u) { // ipi bölüp araya düğüm koy
    const e = this.E[k]; if (!e) return -1; if (u < .08) return e.a; if (u > .92) return e.b; const A = this.N[e.a], B = this.N[e.b]; if (e.len0 * Math.min(u, 1 - u) < .035) return u < .5 ? e.a : e.b;
    const i = this.dugumEkle(A.hx + (B.hx - A.hx) * u, A.hy + (B.hy - A.hy) * u); if (i < 0) return -1; const n = this.N[i]; n.x = A.x + (B.x - A.x) * u; n.y = A.y + (B.y - A.y) * u;
    this.E[k] = null; const x = this.ipEkle(e.a, i, e.mat), y = this.ipEkle(i, e.b, e.mat); if (y < 0) { this.E[x] = null; this.N[i] = null; this.E[k] = e; return -1; } return i;
  }
  uc(x, y, r) { let i = this.enYakinDugum(x, y, r, 1); if (i >= 0) return i; const q = this.enYakin(x, y, r); if (q) return this.bol(q.e, q.u); return this.dugumEkle(x, y, 1); }
  ipGer(x0, y0, x1, y1, mat, r = .05) { // kesiştiği iplere de düğümlenir
    const bos = this.E.filter(e => !e).length; if (bos < 4) return 'dolu'; if (Math.hypot(x1 - x0, y1 - y0) < .07) return 'kısa';
    const say0 = this.E.filter(Boolean).length, a = this.uc(x0, y0, r), b = this.uc(x1, y1, r); if (a < 0 || b < 0) return 'dolu'; const A = this.N[a], B = this.N[b]; if (a === b) return 'kısa';
    const gec = [a]; const ks = []; this.E.forEach((e, k) => { if (!e || e.a === a || e.b === a || e.a === b || e.b === b) return; const p = this.N[e.a], q = this.N[e.b], t = kes(A.hx, A.hy, B.hx, B.hy, p.hx, p.hy, q.hx, q.hy); if (t) ks.push([t[0], k, t[1]]); }); ks.sort((x, y) => x[0] - y[0]);
    if (this.E.filter(e => !e).length < ks.length * 2 + 2) { this.supur(); return 'dolu'; }
    for (const [, k, u] of ks) { const i = this.bol(k, u); if (i >= 0 && gec[gec.length - 1] !== i) gec.push(i); } if (gec[gec.length - 1] !== b) gec.push(b);
    let y = []; for (let i = 1; i < gec.length; i++) { const e = this.ipEkle(gec[i - 1], gec[i], mat); if (e >= 0) y.push(e); } this.denge(); return y.length ? y : 'kısa';
  }
  supur() { const say = new Int32Array(NM); for (const e of this.E) if (e) { say[e.a]++; say[e.b]++; } this.N.forEach((n, i) => { if (n && !say[i]) this.N[i] = null; }); return say; }
  kes(k) { // ip kopar; boşta kalan uçlar da düşer
    const dus = []; const at = k => { const e = this.E[k]; dus.push({ e, a: { ...this.nokta(e, 0) }, b: { ...this.nokta(e, 1) } }); this.E[k] = null; }; if (!this.E[k]) return dus; at(k);
    for (let d = 1; d;) { d = 0; const say = this.supur(); this.E.forEach((e, j) => { if (e && (!this.N[e.a].fix && say[e.a] < 2 || !this.N[e.b].fix && say[e.b] < 2)) { at(j); d = 1; } }); } this.supur(); return dus;
  }
  denge() { // kurulu hâl dengede: dışarıdan gelen ön gerilimi sakla
    for (const n of this.N) if (n) { n.rx = n.ry = 0; } for (const e of this.E) if (e) { const A = this.N[e.a], B = this.N[e.b], dx = B.hx - A.hx, dy = B.hy - A.hy, L = e.len0 = Math.max(.02, Math.hypot(dx, dy)); A.rx -= S0 * dx / L; A.ry -= S0 * dy / L; B.rx += S0 * dx / L; B.ry += S0 * dy / L; }
  }
  otur() { for (const n of this.N) if (n && !n.fix) { n.hx = n.x; n.hy = n.y; } this.denge(); }
  adim(dt, kuvvet) {
    const s = Math.min(8, Math.max(1, Math.ceil(dt * 260))), h = dt / s; let hr = 0;
    for (let k = 0; k < s; k++) {
      for (const n of this.N) if (n) { n.fx = n.rx - n.vx * 5; n.fy = n.ry - n.vy * 5; if (kuvvet) kuvvet(n); }
      for (const e of this.E) if (e) { const A = this.N[e.a], B = this.N[e.b], dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) + 1e-6, T = Math.max(.22, 1 + KS * (L / e.len0 - 1)); e.T = T; const F = S0 * T / L; A.fx += F * dx; A.fy += F * dy; B.fx -= F * dx; B.fy -= F * dy; }
      for (const n of this.N) if (n && !n.fix) { if (n.tut) { const q = n.tut; n.vx = (q.x - n.x) * 22; n.vy = (q.y - n.y) * 22; } else { n.vx += n.fx * h; n.vy += n.fy * h; } n.x += n.vx * h; n.y += n.vy * h; hr += n.vx * n.vx + n.vy * n.vy; }
    }
    for (const e of this.E) if (e) { const A = this.N[e.a], B = this.N[e.b], L = Math.hypot(B.x - A.x, B.y - A.y); e.f = Math.max(45, Math.min(2600, (e.fk || e.f0) * Math.sqrt(e.T) * e.len0 / Math.max(.02, L))); }
    return hr;
  }
  // Boncuk teli ağırlaştırır: boncuklu telin temel sesi, dizinin en yakın perdesine gelecek kadar gerilir.
  inceAyar() {
    const D = DIZI[this.dizi], B = {}; for (const e of this.E) if (e) { e.fk = e.f0; e.ox = 1; }
    for (const b of this.boncuk || []) if (this.E[b.e]?.uid === b.uid) (B[b.e] ??= []).push(b.u);
    for (const k in B) { const e = this.E[k], p = B[k].sort((a, b) => a - b); let f = e.f0, x = boncukOran(f, p, BKUT); if (D.c) { const h = perdeBul(D, this.karar, f * x); for (let i = 0; i < 8; i++) { f = h / x; x = boncukOran(f, p, BKUT); } } e.fk = f; e.ox = x; }
  }
  akort() { this.akor0(); this.inceAyar(); }
  akor0() {
    const D = DIZI[this.dizi], ip = this.E.map((e, k) => e && k).filter(k => k != null && this.E[k]), ham = e => Math.max(62, Math.min(1500, 62 * this.ton / e.len0 * MALZEME[e.mat].kat));
    if (!D.c) { for (const k of ip) { this.E[k].f0 = ham(this.E[k]); this.E[k].der = -1; } return; }
    const ad = [], p = D.p || 1200; for (let o = -4; o < 6; o++) D.c.forEach((c, i) => { const f = this.karar * 2 ** ((c + o * p) / 1200); if (f > 58 && f < 1600) ad.push([f, i, D.g.includes(i) ? 0 : .55]); });
    const kom = Array.from({ length: NM }, () => []), ver = {}; ip.sort((a, b) => this.E[b].len0 * (1 / MALZEME[this.E[b].mat].kat) - this.E[a].len0 / MALZEME[this.E[a].mat].kat || a - b);
    for (const k of ip) { const e = this.E[k], h = ham(e); let b = 0, bc = 1e9; ad.forEach(([f, , w], j) => { let c = Math.abs(Math.log2(f / h)) * 12 + w; for (const q of kom[e.a]) if (q === j) c += .9; for (const q of kom[e.b]) if (q === j) c += .9; if (c < bc) { bc = c; b = j; } }); e.f0 = ad[b][0]; e.der = ad[b][1]; kom[e.a].push(b); kom[e.b].push(b); }
  }
  // koddan gelen perde düzeltmesi: [ip sırası, frekans]
  perdele(l) { const D = DIZI[this.dizi]; if (!D.c || !l?.length) return; const ip = this.E.filter(Boolean), P = D.p || 1200; for (const [j, h] of l) { const e = ip[j]; if (!e || !(h > 50 && h < 1700)) continue; e.f0 = perdeBul(D, this.karar, h); const c = 1200 * Math.log2(e.f0 / this.karar); e.der = D.c.findIndex(q => { const k = (c - q) / P; return Math.abs(k - Math.round(k)) < 1e-4; }); } this.inceAyar(); }
  sinir() { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const n of this.N) if (n) { a = Math.min(a, n.hx); c = Math.max(c, n.hx); b = Math.min(b, n.hy); d = Math.max(d, n.hy); } return a > c ? [-1, -1, 1, 1] : [a, b, c, d]; }
  kopya() { return { n: this.N.map(n => n && [n.hx, n.hy, n.fix]), e: this.E.map(e => e && [e.a, e.b, e.mat]), dizi: this.dizi, karar: this.karar, dugum: this.dugum, vakit: this.vakit, sark: this.sark, ton: this.ton }; }
  yukle(k) { this.N.fill(null); this.E.fill(null); const m = {}; k.n.forEach((n, i) => { if (n) m[i] = this.dugumEkle(n[0], n[1], n[2]); }); for (const e of k.e) if (e) this.ipEkle(m[e[0]], m[e[1]], e[2]); for (const q of ['dizi', 'karar', 'dugum', 'vakit', 'sark', 'ton']) if (k[q] != null) this[q] = k[q]; this.denge(); this.akort(); return this; }
}
export function kes(ax, ay, bx, by, cx, cy, dx, dy) { const rx = bx - ax, ry = by - ay, sx = dx - cx, sy = dy - cy, d = rx * sy - ry * sx; if (Math.abs(d) < 1e-9) return null; const t = ((cx - ax) * sy - (cy - ay) * sx) / d, u = ((cx - ax) * ry - (cy - ay) * rx) / d; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [t, u] : null; }

// ---- hazır ağlar ----
function dairesel(g, r, { cx = 0, cy = 0, R = 1, kol = 11, halka = 5, kose = 6, don = 0, cer = 1, yirtik = 0, mat = 0, sp = mat, es = 1.1 }) {
  const K = []; for (let i = 0; i < kose; i++) { const a = don + (i + (r() - .5) * .4) / kose * Math.PI * 2, q = R * (1 + (r() - .5) * .16); K.push(g.dugumEkle(cx + Math.cos(a) * q * es, cy + Math.sin(a) * q, 1)); }
  const hx = cx + (r() - .5) * .14 * R, hy = cy - .1 * R, gob = g.dugumEkle(hx, hy), ucl = [], kenar = K.map(() => []);
  for (let j = 0; j < kol; j++) {
    const a = don + .2 + (j + (r() - .5) * .42) / kol * Math.PI * 2, dx = Math.cos(a) * 3, dy = Math.sin(a) * 3;
    for (let i = 0; i < kose; i++) { const A = g.N[K[i]], B = g.N[K[(i + 1) % kose]], t = kes(hx, hy, hx + dx, hy + dy, A.hx, A.hy, B.hx, B.hy); if (t) { const u = t[1]; if (u < .1) ucl.push(K[i]); else if (u > .9) ucl.push(K[(i + 1) % kose]); else { const q = .965, x = hx + dx * t[0] * q, y = hy + dy * t[0] * q, n = g.dugumEkle(x, y); kenar[i].push([u, n]); ucl.push(n); } break; } }
  }
  kenar.forEach((l, i) => { l.sort((a, b) => a[0] - b[0]); let o = K[i]; for (const [, n] of l) { g.ipEkle(o, n, cer); o = n; } g.ipEkle(o, K[(i + 1) % kose], cer); });
  const dd = ucl.map(() => []); ucl.forEach((u, j) => { const B = g.N[u]; for (let h = 0; h < halka; h++) { const t = .17 + .68 * Math.pow(Math.max(0, h + .15 * (r() - .5) + j / kol * .5) / (halka - .5), 1.05); dd[j].push(yirtik && r() < yirtik ? -1 : g.dugumEkle(hx + (B.hx - hx) * t, hy + (B.hy - hy) * t)); } });
  ucl.forEach((u, j) => { let o = gob; for (const n of dd[j]) if (n >= 0) { g.ipEkle(o, n, mat); o = n; } g.ipEkle(o, u, mat); const s = (j + 1) % ucl.length; for (let h = 0; h < halka; h++) { const hh = h; if (dd[j][h] >= 0 && dd[s][hh] >= 0) g.ipEkle(dd[j][h], dd[s][hh], sp); } });
  return gob;
}
export const HAZIR = [
  { ad: 'Şafak', s: 'yuvarlak ağ, ipek', f(g) { Object.assign(g, { vakit: 0, dizi: 0, karar: 146.83, dugum: 60, sark: .07, ton: 1.1 }); dairesel(g, rastgele(7), { kol: 11, halka: 5 }); return { ciy: 5, orumcek: 0 }; } },
  { ad: 'Saçak', s: 'yağmurda arp', f(g) {
    Object.assign(g, { vakit: 1, dizi: 4, karar: 146.83, dugum: 110, sark: .03, ton: 1.5 }); const r = rastgele(4), n = 15, U = [], A = [], sol = g.dugumEkle(-1.45, -.5, 1); let o = sol;
    for (let i = 0; i < n; i++) { const t = i / (n - 1); U.push(g.dugumEkle(-1.25 + t * 2.5, -1 + .16 * t + (r() - .5) * .03, 1)); A.push(g.dugumEkle(-1.25 + t * 2.38 + .05, -.56 + 1.5 * Math.sin(Math.PI * (.1 + t * .62)) * .98 + (r() - .5) * .04)); }
    A.forEach((a, i) => { g.ipEkle(o, a, 1); o = a; g.ipEkle(U[i], a, i < 9 && i > 2 ? 3 : 2); }); g.ipEkle(o, g.dugumEkle(1.45, .5, 1), 1); const b1 = g.dugumEkle(-.5, 1.28, 1), b2 = g.dugumEkle(.45, 1.28, 1); g.ipEkle(A[4], b1, 1); g.ipEkle(A[8], b1, 1); g.ipEkle(A[8], b2, 1); g.ipEkle(A[11], b2, 1);
    const ip = (x0, y0, x1, y1) => g.ipGer(x0, y0, x1, y1, 0, .001); ip(-.95, -.62, .95, -.5); return { yagmur: 1 }; } },
  { ad: 'Köprü', s: 'akşamüstü bakır ve çelik', f(g) {
    Object.assign(g, { vakit: 2, dizi: 3, karar: 110, dugum: 80, sark: .02, ton: 1.8 }); const K = [], D = [], n = 13, r = rastgele(3); const l = g.dugumEkle(-1.6, -.72, 1), q = g.dugumEkle(1.6, -.8, 1), dl = g.dugumEkle(-1.62, .62, 1), dr = g.dugumEkle(1.62, .5, 1);
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = -1.6 + 3.2 * t, c = (2 * t - 1) * (2 * t - 1); K.push(g.dugumEkle(x, .22 - .95 * c + (r() - .5) * .02)); D.push(g.dugumEkle(x + .02, .6 - .05 * t + .12 * (1 - c))); }
    let o = l; K.forEach(k => { g.ipEkle(o, k, 3); o = k; }); g.ipEkle(o, q, 3); o = dl; D.forEach(k => { g.ipEkle(o, k, 1); o = k; }); g.ipEkle(o, dr, 1); K.forEach((k, i) => g.ipEkle(k, D[i], 2));
    const a = g.dugumEkle(-.75, 1.1, 1), b = g.dugumEkle(.7, 1.1, 1);[2, 4].forEach(i => g.ipEkle(D[i], a, 0));[8, 10].forEach(i => g.ipEkle(D[i], b, 0)); return { boncuk: 3, guve: 1 }; } },
  { ad: 'Yırtık', s: 'ay ışığında gevşek düğüm', f(g) { Object.assign(g, { vakit: 3, dizi: 7, karar: 130.81, dugum: 16, sark: .1, ton: 1 }); dairesel(g, rastgele(21), { kol: 9, halka: 5, kose: 5, don: .3, yirtik: .24, mat: 0, sp: 3, cer: 3 }); return { orumcek: 1, guve: 1 }; } },
  { ad: 'Kırağı', s: 'donmuş cam örgü', f(g) {
    Object.assign(g, { vakit: 4, dizi: 9, karar: 164.81, dugum: 28, sark: 0, ton: 1.35 }); const q = [], o = g.dugumEkle(0, 0), r = rastgele(9); const P = (a, d) => g.dugumEkle(Math.cos(a) * d, Math.sin(a) * d, d > .98 ? 1 : 0);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6, k = []; let p = o; for (const d of [.22, .42, .68, 1.04]) { const n = P(a, d * (1 + (r() - .5) * .05)); g.ipEkle(p, n, d > 1 ? 1 : 4); p = n; k.push(n); } q.push({ a, k }); }
    q.forEach((c, i) => { const s = q[(i + 1) % 6], m = [.3, .55, .84].map(d => P(c.a + Math.PI / 6 + (r() - .5) * .05, d)); g.ipEkle(c.k[0], m[0], 4); g.ipEkle(s.k[0], m[0], 4); g.ipEkle(c.k[1], m[0], 2); g.ipEkle(s.k[1], m[0], 2); g.ipEkle(c.k[1], m[1], 4); g.ipEkle(s.k[1], m[1], 4); g.ipEkle(c.k[2], m[1], 2); g.ipEkle(s.k[2], m[1], 2); g.ipEkle(c.k[2], m[2], 4); g.ipEkle(s.k[2], m[2], 4); g.ipEkle(c.k[3], m[2], 3); g.ipEkle(s.k[3], m[2], 3); g.ipEkle(m[0], m[1], 4); g.ipEkle(m[1], m[2], 0); }); return { boncuk: 2 }; } },
  { ad: 'İkiz', s: 'iki yuva, tek köprü', f(g) { Object.assign(g, { vakit: 2, dizi: 5, karar: 146.83, dugum: 45, sark: .06, ton: 1 }); const r = rastgele(12), a = dairesel(g, r, { cx: -.92, cy: .1, R: .78, kol: 8, halka: 3, kose: 5, es: 1 }), b = dairesel(g, r, { cx: .95, cy: -.12, R: .7, kol: 7, halka: 3, kose: 5, don: .5, es: 1, mat: 2, sp: 2, cer: 3 }); g.denge(); g.ipGer(-.35, -.35, .4, -.45, 3, .2); g.ipGer(-.3, .45, .45, .25, 3, .2); return { orumcek: 2, ciy: 2 }; } },
  { ad: 'Boş dal', s: 'kendi ağını ör', f(g) { Object.assign(g, { vakit: 0, dizi: 1, karar: 146.83, dugum: 60, sark: .06, ton: 1.2 }); const a = g.dugumEkle(-1, -.7, 1), b = g.dugumEkle(1.05, -.55, 1), c = g.dugumEkle(.1, .95, 1); g.ipEkle(a, b, 1); g.ipEkle(b, c, 1); g.ipEkle(c, a, 1); return {}; } },
];
export const hazirla = (g, i) => { g.N.fill(null); g.E.fill(null); const c = HAZIR[i].f(g); g.denge(); g.akort(); return c; };
// motor iletisi
export const agIleti = (g, sw = 1) => ({ k: 'ag', dugum: g.dugum, n: g.N.map(n => n && [n.fix, n.uid]), e: g.E.map((e, i) => e && [i, e.uid, e.a, e.b, e.mat, e.fk || e.f0, (g.N[e.a].hx + g.N[e.b].hx) / 2 / sw]).filter(Boolean) });
