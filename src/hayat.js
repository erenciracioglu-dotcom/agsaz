import { rastgele, BKUT } from './web.js';
// Ağda yaşayanlar: akan çiy, boncuk, örümcek, güve, yağmur, savrulan zerreler.
export const BONCUK = [[1, .55, .16], [.25, .8, .72], [.95, .28, .30], [.96, .92, .8], [.35, .55, .95], [.6, .85, .3]];
export class Hayat {
  constructor(d) { this.d = d; d.hayat = this; this.r = rastgele(99); this.ciy = []; this.boncuk = []; this.orumcek = []; this.guve = []; this.zerre = []; this.parla = []; this.kopan = []; this.ruz = { x: 0, y: 0, vx: 0, vy: 0, g: 0 }; this.yagmur = 0; this.yt = 0; this.t = 0; this.bid = 1; this.nabiz = .32; this.kok = 0; }
  temizle() { this.ciy = []; this.boncuk.forEach(b => this.bCik(b)); this.boncuk = []; this.orumcek = []; this.guve.forEach(g => this.gBirak(g)); this.guve = []; }
  yolla(m) { this.d.yolla(m); }
  // ---- etkiler
  cekildi(k, u, a, vx, vy, h = 0) {
    const g = this.d.ag, e = g.E[k]; if (!e) return; const p = g.nokta(e, u), A = g.N[e.a], B = g.N[e.b], L = Math.hypot(B.x - A.x, B.y - A.y) + .01, nx = -(B.y - A.y) / L, ny = (B.x - A.x) / L, s = (h ? -Math.sign(h) : Math.sign(vx * nx + vy * ny) || 1) * a * .5;
    for (const n of [A, B]) if (!n.fix) { n.vx += nx * s; n.vy += ny * s; } this.parla.push({ x: p.x, y: p.y, t: 0, a }); if (this.parla.length > 24) this.parla.shift();
    const say = Math.min(7, 1 + a * 22 * (e.dol ?? 1) | 0); for (let i = 0; i < say && this.zerre.length < 160; i++) { const q = g.nokta(e, Math.max(.03, Math.min(.97, u + (this.r() - .5) * .5))); this.zerre.push({ x: q.x, y: q.y, vx: nx * s * (1 + this.r()) * 1.6 + (this.r() - .5) * .25, vy: ny * s * (1 + this.r()) * 1.6 - .1 - this.r() * .2, r: .0022 + this.r() * .0035, t: 0 }); } e.dol = Math.max(.25, (e.dol ?? 1) - a * .35);
  }
  esinti(x, y, vx, vy, g, dt) { const q = this.ruz, k = Math.min(1, dt * 8), c = v => Math.max(-4, Math.min(4, v)); q.x = x; q.y = y; q.vx += (c(vx) - q.vx) * k; q.vy += (c(vy) - q.vy) * k; q.g = Math.max(q.g, g); if (this.r() < dt * 30 * g && this.zerre.length < 160) this.zerre.push({ x: x + (this.r() - .5) * .5, y: y + (this.r() - .5) * .5, vx: q.vx * .5, vy: q.vy * .5, r: .0015 + this.r() * .002, t: 0, toz: 1 }); }
  kuvvet = n => { const t = this.t, q = this.ruz, s = Math.sin(t * .7 + n.hx * 1.3) + .6 * Math.sin(t * 1.27 + n.hy * 1.7 + 2); n.fx += s * .9; n.fy += Math.sin(t * .9 + n.hx * 2) * .35; if (q.g > .01) { const d = Math.hypot(n.x - q.x, n.y - q.y), w = Math.max(0, 1 - d / .6) * q.g; n.fx += q.vx * 9 * w; n.fy += q.vy * 9 * w; } };
  // ---- çiy
  ciyKoy(x, y, yay = .12, n = 1) { for (let i = 0; i < n; i++) { if (this.ciy.length >= 40) return; const q = this.d.ag.enYakin(x + (this.r() - .5) * yay * 2, y + (this.r() - .5) * yay * 2, .09); if (q) { this.ciy.push({ e: q.e, u: q.u, v: 0, r: .008 + this.r() * .007, uid: this.d.ag.E[q.e].uid, x: 0, y: 0 }); this.d.ag.E[q.e].dol = 1.3; } } }
  damla(x, y, r) { if (this.ciy.length < 46) this.ciy.push({ e: -1, x, y, vx: 0, vy: 0, r, atla: -1 }); }
  // ---- boncuk
  boncukKoy(x, y, r, c, kut = .016) { const q = this.d.ag.enYakin(x, y, r); if (!q || this.boncuk.length >= 16) return null; const b = { id: this.bid++, e: q.e, u: Math.max(.1, Math.min(.9, q.u)), uid: this.d.ag.E[q.e].uid, c: c ?? this.boncuk.length % BONCUK.length, r: kut, x, y }; this.boncuk.push(b); this.bYolla(b); return b; }
  boncukTak(e, u, c) { const E = this.d.ag.E[e]; if (!E || this.boncuk.length >= 16) return; const b = { id: this.bid++, e, u: Math.max(.06, Math.min(.94, u)), uid: E.uid, c, r: .016, x: 0, y: 0 }; this.d.ag.nokta(E, b.u, b); this.boncuk.push(b); this.bYolla(b); }
  bYolla(b, ayar = 1) { const g = this.d.ag; g.boncuk = this.boncuk; if (ayar) g.inceAyar(); for (const q of this.boncuk) if (q.e === b.e) this.yolla({ k: 'temas', id: -100 - q.id, e: q.e, t: 4, p: q.u, v: BKUT, b: g.E[q.e]?.ox || 1 }); }
  bCik(b) { this.yolla({ k: 'temas', id: -100 - b.id, e: b.e, t: 0 }); b.uid = -1; this.d.ag.inceAyar(); }
  boncukBul(x, y, r) { let m = null; for (const b of this.boncuk) { const d = Math.hypot(b.x - x, b.y - y); if (d < r) { r = d; m = b; } } return m; }
  boncukGit(b, x, y) { const e = this.d.ag.E[b.e]; if (!e) return; const A = this.d.ag.N[e.a], B = this.d.ag.N[e.b], lx = B.x - A.x, ly = B.y - A.y, L2 = lx * lx + ly * ly; b.u = Math.max(.06, Math.min(.94, ((x - A.x) * lx + (y - A.y) * ly) / L2)); this.bYolla(b); const q = this.d.ag.enYakin(x, y, .035); if (q && q.e !== b.e && Math.hypot(b.x - x, b.y - y) > .07) { b.e = q.e; b.uid = this.d.ag.E[q.e].uid; b.u = q.u; this.bYolla(b); } }
  // ---- örümcek, güve
  orumcekKoy(x, y) { if (this.orumcek.length >= 4) return 0; const n = this.d.ag.enYakinDugum(x, y, .5, 1); if (n < 0) return 0; const N = this.d.ag.N[n]; this.orumcek.push({ n, uid: N.uid, x, y, a: 0, h: null, t: 0, sn: -1, ay: Array.from({ length: 8 }, () => ({ x, y, t: 1, x0: x, y0: y, x1: x, y1: y })), sira: 0, git: 0, duy: 0 }); return 1; }
  guveKoy(x, y) { if (this.guve.length >= 3) return 0; this.guve.push({ id: this.bid++, x: x + .9, y: y - 1.2, hx: x, hy: y, vx: 0, vy: 0, hal: 'uc', t: 0, sure: 1.2, f: this.r() * 9, a: 0, ka: 0 }); return 1; }
  gBirak(g) { if (g.e != null) { this.yolla({ k: 'temas', id: -2000 - g.id, e: g.e, t: 0 }); g.e = null; } }
  // ağ değişince tutunduğu ipi yeniden bul
  baglan() { const G = this.d.ag; for (const L of [this.ciy, this.boncuk]) for (let i = L.length - 1; i >= 0; i--) { const b = L[i]; if (b.e < 0) continue; if (G.E[b.e]?.uid === b.uid) { continue; } const q = G.enYakin(b.x, b.y, .09); if (q) { b.e = q.e; b.u = Math.max(.1, Math.min(.9, q.u)); b.uid = G.E[q.e].uid; } else { if (L === this.boncuk) this.yolla({ k: 'temas', id: -100 - b.id, e: b.e, t: 0 }); L.splice(i, 1); this.damla(b.x, b.y, b.r * .8); } }
    G.boncuk = this.boncuk; G.inceAyar(); for (const b of this.boncuk) this.yolla({ k: 'temas', id: -100 - b.id, e: b.e, t: 4, p: b.u, v: BKUT, b: G.E[b.e].ox || 1 });
    for (const s of this.orumcek) if (!G.N[s.n] || G.N[s.n].uid !== s.uid || s.h != null && !G.E[s.ip]) { const n = G.enYakinDugum(s.x, s.y, 9, 1); if (n >= 0) { s.n = n; s.uid = G.N[n].uid; } s.h = null; }
    for (const g of this.guve) if (g.e != null && G.E[g.e]?.uid !== g.uid) { this.gBirak(g); g.hal = 'uc'; g.t = 0; } }
  adim(dt, st) { // st: ses saati
    const G = this.d.ag, r = this.r; this.t += dt; this.ruz.g *= Math.exp(-dt * 2.2); this.ruz.vx *= Math.exp(-dt * 2); this.ruz.vy *= Math.exp(-dt * 2);
    for (const e of G.E) if (e && (e.dol ?? 1) !== 1) e.dol += (1 - e.dol) * Math.min(1, dt * .06);
    for (let i = this.parla.length - 1; i >= 0; i--) if ((this.parla[i].t += dt) > 1) this.parla.splice(i, 1);
    for (let i = this.zerre.length - 1; i >= 0; i--) { const z = this.zerre[i]; z.t += dt; z.vy += (z.toz ? .02 : 1.5) * dt; z.x += z.vx * dt; z.y += z.vy * dt; if (z.t > 2.2 || z.y > 2) this.zerre.splice(i, 1); }
    for (let i = this.kopan.length - 1; i >= 0; i--) { const k = this.kopan[i]; k.t += dt; for (const q of k.p) { q.vy += 1.4 * dt; q.x += q.vx * dt; q.y += q.vy * dt; } if (k.t > 1.8) this.kopan.splice(i, 1); }
    // yağmur ve çiy
    const S = this.sinir || [-1.2, -1, 1.2, 1]; if (this.yagmur) { this.yt -= dt; if (this.yt < 0) { this.yt = .12 + r() * .75; this.damla(S[0] + r() * (S[2] - S[0]), S[1] - .35, .006 + r() * .006); } }
    for (let i = this.ciy.length - 1; i >= 0; i--) {
      const c = this.ciy[i];
      if (c.e < 0) { const y0 = c.y, x0 = c.x; c.vy += 2.6 * dt; c.y += c.vy * dt; c.x += c.vx * dt; if (c.y > S[3] + .5) { this.ciy.splice(i, 1); continue; }
        const q = G.kesisen(x0, y0, c.x, c.y + .004).find(q => q.e !== c.atla); if (q) { const a = Math.min(.2, .035 + c.vy * .05 + c.r * 2.5); this.yolla({ k: 'cek', e: q.e, p: q.u, a, s: .7, t0: st }); this.cekildi(q.e, q.u, a * .6, 0, 1); const e = G.E[q.e]; if (r() < .5 && c.r > .006) { c.e = q.e; c.u = q.u; c.v = 0; c.uid = e.uid; c.r *= .9; } else { c.atla = q.e; c.vy *= .35; c.r *= .8; if (c.r < .0035) this.ciy.splice(i, 1); } } continue; }
      const e = G.E[c.e]; if (!e) { c.e = -1; c.vx = 0; c.vy = 0; c.atla = -1; continue; } const A = G.N[e.a], B = G.N[e.b], L = Math.hypot(B.x - A.x, B.y - A.y) + .01, eg = (B.y - A.y) / L; c.v += (eg * (.5 + c.r * 30) * (1 + e.isi * 6) - c.v * 4) * dt; if (Math.abs(eg) < .12) c.v *= 1 - dt * 3; c.u += c.v * dt / L; G.nokta(e, Math.max(0, Math.min(1, c.u)), c); c.r += dt * .00008;
      if (c.u < 0 || c.u > 1) { const n = c.u < 0 ? e.a : e.b, N = G.N[n]; let b = -1, be = .1; for (const k of G.dugumler(n)) { if (k === c.e) continue; const q = G.E[k], o = G.N[q.a === n ? q.b : q.a], s = (o.y - N.y) / (Math.hypot(o.x - N.x, o.y - N.y) + .01) + (r() - .5) * .25; if (s > be) { be = s; b = k; } }
        if (b >= 0) { const q = G.E[b]; c.e = b; c.uid = q.uid; c.u = q.a === n ? .01 : .99; c.v = Math.abs(c.v) * (q.a === n ? 1 : -1) * .6; } else { c.x = N.x; c.y = N.y + .012; c.e = -1; c.vx = 0; c.vy = .05; c.atla = -1; } } else if (c.r > .0165 || e.isi > .16 && r() < dt * 2) { c.e = -1; c.vx = 0; c.vy = .05; c.atla = G.E.indexOf(e); c.y += .01; }
    }
    for (const b of this.boncuk) { const e = G.E[b.e]; if (e) G.nokta(e, b.u, b); }
    // örümcekler: vuruşta bir düğüm ilerler, bastığı teli çalar, en çok titreşen tele yürür
    const nb = this.nabiz, bu = Math.floor((st + .07 - this.kok) / nb);
    for (const s of this.orumcek) {
      if (bu !== s.sn) { const ilk = s.sn < 0; s.sn = bu; const tt = this.kok + bu * nb; if (s.h != null && --s.kal <= 0) { s.n = s.h; s.uid = G.N[s.n]?.uid; s.h = null; }
        if (s.h == null && !ilk && G.N[s.n]) { const k = G.dugumler(s.n); if (k.length) {
          let hed = -1, hi = .03; G.E.forEach((e, j) => { if (e && e.isi > hi && e.kim !== s) { hi = e.isi; hed = j; } }); let sec = null; s.duy = hed >= 0 ? 1 : s.duy * .8;
          if (hed >= 0 && !k.includes(hed)) { const o = new Map([[s.n, -1]]), ku = [s.n]; while (ku.length) { const a = ku.shift(); if (a === G.E[hed].a || a === G.E[hed].b) { let q = a; while (q !== s.n) { const z = o.get(q); sec = z; q = G.E[z].a === q ? G.E[z].b : G.E[z].a; } break; } for (const z of G.dugumler(a)) { const b = G.E[z].a === a ? G.E[z].b : G.E[z].a; if (!o.has(b)) { o.set(b, z); ku.push(b); } } } }
          else if (hed >= 0 && r() < .55) sec = hed;
          if (sec == null) { const a = k.filter(z => z !== s.ip); sec = (a.length ? a : k)[r() * (a.length || 1) | 0] ?? k[0]; }
          const e = G.E[sec], o = e.a === s.n ? e.b : e.a; if (r() < .9) { s.ip = sec; s.h = o; s.don = e.a === s.n; s.kal = s.kal0 = Math.max(1, Math.round(e.len0 / .32)); s.b0 = tt; const a = .06 + .07 * r(); this.yolla({ k: 'cek', e: sec, p: s.don ? .22 : .78, a, s: .8, t0: tt }); e.kim = s; this.parla.push({ x: s.x, y: s.y, t: .3, a: a * .6 }); } } }
      }
      let X, Y; const N = G.N[s.n]; if (!N) continue; if (s.h != null && G.E[s.ip]) { const f = Math.max(0, Math.min(1, (st - s.b0) / (nb * s.kal0))), q = f * f * (3 - 2 * f), p = G.nokta(G.E[s.ip], s.don ? q : 1 - q); X = p.x; Y = p.y; } else { X = N.x; Y = N.y; } const dx = X - s.x, dy = Y - s.y, k = Math.min(1, dt * 14); s.x += dx * k; s.y += dy * k; if (Math.hypot(dx, dy) > .002) { let d = Math.atan2(dy, dx) - s.a; d = Math.atan2(Math.sin(d), Math.cos(d)); s.a += d * Math.min(1, dt * 7); }
    }
    for (const g of this.guve) {
      g.t += dt; g.f += dt; const k = g.hal === 'uc'; g.ka += ((k ? 1 : .55) - g.ka) * dt * 6;
      if (k) { const tx = g.hx + Math.sin(g.f * 1.1) * .25 + Math.sin(g.f * 2.7) * .12, ty = g.hy + Math.cos(g.f * 1.4) * .2; g.vx += ((tx - g.x) * 5 - g.vx * 2.4) * dt + (r() - .5) * .05; g.vy += ((ty - g.y) * 5 - g.vy * 2.4) * dt + (r() - .5) * .05; g.x += g.vx * dt; g.y += g.vy * dt; g.a += (Math.max(-.7, Math.min(.7, g.vx * 1.2)) - g.a) * dt * 5;
        if (g.t > g.sure) { const q = G.enYakin(g.x, g.y, .09); if (q) { g.hal = 'kon'; g.e = q.e; g.u = Math.max(.12, Math.min(.88, q.u)); g.uid = G.E[q.e].uid; g.t = 0; g.sure = 2.4 + r() * 3.5; } } }
      else { const e = G.E[g.e]; if (!e || this.orumcek.some(s => Math.hypot(s.x - g.x, s.y - g.y) < .07)) { this.gBirak(g); g.hal = 'uc'; g.t = 0; g.sure = 3; g.vy = -1; continue; } G.nokta(e, g.u, g); const v = Math.sin(Math.min(1, g.t / g.sure) * Math.PI) * (.6 + .4 * Math.sin(g.f * 6.5)); this.yolla({ k: 'temas', id: -2000 - g.id, e: g.e, t: 2, p: g.u, v: .02 + .055 * v, b: 4.5 }); if (g.t > g.sure) { this.gBirak(g); g.hal = 'uc'; g.t = 0; g.sure = 2.5 + r() * 5; const S = this.sinir; g.hx = S[0] + (S[2] - S[0]) * (.15 + .7 * r()); g.hy = S[1] + (S[3] - S[1]) * (.15 + .7 * r()); } }
    }
  }
}
