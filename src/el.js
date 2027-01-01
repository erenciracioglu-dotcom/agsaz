// Bir el: gerçek parmak ya da elini ezberlemiş ateşböceği. Aynı hareket, aynı ses.
let sayac = 1;
export class El {
  constructor(d) { this.d = d; this.no = sayac++; this.x = this.y = 0; this.px = this.py = 0; this.t = 0; this.hiz = 0; this.mod = ''; this.rz = new Map(); }
  bas(x, y, arac, r, t) {
    if (this.mod) this.birak(t);
    const { ag, yolla, hayat } = this.d; this.x = this.px = x; this.y = this.py = y; this.r = r; this.t = t; this.hiz = 0; this.arac = arac; this.mod = '';
    if (arac === 'cal') {
      const b = hayat.boncukBul(x, y, r); if (b) { this.mod = 'boncuk'; this.bn = b; return; }
      const n = ag.enYakinDugum(x, y, r * .75); const q = ag.enYakin(x, y, r);
      if (n >= 0 && !(q && q.d < r * .18 && q.u > .2 && q.u < .8)) { this.mod = 'dugum'; this.n = n; ag.N[n].tut = { x, y }; this.nu = ag.N[n].uid; return; }
      if (q) { this.mod = 'ip'; this.e = q.e; this.eu = ag.E[q.e].uid; this.u = Math.max(.05, Math.min(.95, q.u)); this.h = 0; yolla({ k: 'temas', id: this.no * 1000, e: q.e, t: 1, p: this.u, v: .3, t0: t }); ag.E[q.e].cek = { u: this.u, h: 0 }; return; }
      this.mod = 'tara';
    } else this.mod = arac;
  }
  git(x, y, t) {
    const { ag, yolla, hayat } = this.d; const dt = Math.max(.004, t - this.t), dx = x - this.x, dy = y - this.y, v = Math.hypot(dx, dy) / dt; this.hiz += (Math.min(12, v) - this.hiz) * Math.min(1, dt * 24);
    if (this.mod === 'dugum') { const n = ag.N[this.n]; if (!n || n.uid !== this.nu) this.mod = 'tara'; else { const m = .42, ex = x - n.hx, ey = y - n.hy, l = Math.hypot(ex, ey), k = l > m ? (m + (l - m) * .25) / l : 1; n.tut = { x: n.hx + ex * k, y: n.hy + ey * k }; } }
    else if (this.mod === 'boncuk') hayat.boncukGit(this.bn, x, y);
    else if (this.mod === 'ip') {
      const e = ag.E[this.e]; if (e?.uid !== this.eu) this.mod = 'tara';
      else {
        const A = ag.N[e.a], B = ag.N[e.b], lx = B.x - A.x, ly = B.y - A.y, L = Math.hypot(lx, ly) + 1e-6, p = ag.nokta(e, this.u), h = ((x - p.x) * -ly + (y - p.y) * lx) / L, mx = .05 + .22 * L; this.h = h; this.u = Math.max(.05, Math.min(.95, this.u + ((x - p.x) * lx + (y - p.y) * ly) / L / L * .5)); e.cek = { u: this.u, h };
        if (Math.abs(h) > mx) { this.cek(mx, t, mx); this.mod = 'tara'; }
      }
    } else if (this.mod === 'tara') {
      for (const q of ag.kesisen(this.x, this.y, x, y)) { const a = Math.min(.42, .07 + this.hiz * .055), tt = this.t + q.t * dt; yolla({ k: 'cek', e: q.e, p: q.u, a, s: 1 + Math.min(1, this.hiz * .12), t0: tt }); hayat.cekildi(q.e, q.u, a, dx / dt, dy / dt); }
    }
    this.px = this.x; this.py = this.y; this.x = x; this.y = y; this.t = t;
  }
  cek(h, t, mx) { const { ag, yolla, hayat } = this.d, e = ag.E[this.e]; yolla({ k: 'temas', id: this.no * 1000, e: this.e, t: 0, t0: t }); if (e?.uid !== this.eu) return; e.cek = null; const a = .13 + .36 * Math.min(1, Math.abs(h) / mx); yolla({ k: 'cek', e: this.e, p: this.u, a: Math.abs(h) < .008 ? .22 : a, s: 1, t0: t }); hayat.cekildi(this.e, this.u, a, 0, 0, h); }
  kare(dt, t) { // her karede: yay ve esinti süreklidir
    const { ag, yolla, hayat } = this.d; this.hiz *= Math.exp(-dt * 7);
    if (this.mod === 'yay') {
      const q = ag.enYakin(this.x, this.y, this.r * 2); if (q) { const v = .055 + Math.min(.22, this.hiz * .075); this.ye = q.e; this.yu = q.u; const p = Math.max(.07, Math.min(.93, q.u)); yolla({ k: 'temas', id: this.no * 1000 + 1, e: q.e, t: 2, p, v, b: 4.2 - v * 6, t0: t }); } else if (this.ye != null) { yolla({ k: 'temas', id: this.no * 1000 + 1, e: this.ye, t: 0, t0: t }); this.ye = null; }
    } else if (this.mod === 'esinti') {
      const g = Math.min(1, .3 + this.hiz * .32), R = .34; hayat.esinti(this.x, this.y, (this.x - this.px) / .016, (this.y - this.py) / .016, g, dt); this.px += (this.x - this.px) * .3; this.py += (this.y - this.py) * .3;
      const l = []; ag.E.forEach((e, k) => { if (!e) return; const p = ag.nokta(e, .5), d = Math.hypot(p.x - this.x, p.y - this.y); if (d < R) l.push([d, k]); }); l.sort((a, b) => a[0] - b[0]); const s = new Set(); for (const [d, k] of l.slice(0, 9)) { s.add(k); const w = g * (1 - d / R); this.rz.set(k, 1); yolla({ k: 'temas', id: this.no * 1000 + 10 + k, e: k, t: 3, p: .27, v: w, b: 0, t0: t }); } for (const k of this.rz.keys()) if (!s.has(k)) { this.rz.delete(k); yolla({ k: 'temas', id: this.no * 1000 + 10 + k, e: k, t: 0, t0: t }); }
    }
  }
  birak(t) {
    const { ag, yolla } = this.d;
    if (this.mod === 'dugum') { const n = ag.N[this.n]; if (n && n.tut) { const g = Math.hypot(n.x - n.hx, n.y - n.hy); n.tut = 0; for (const k of ag.dugumler(this.n)) { const e = ag.E[k]; this.d.yolla({ k: 'cek', e: k, p: e.a === this.n ? .12 : .88, a: .05 + Math.min(.22, g * .8), s: .8, t0: t }); } } }
    else if (this.mod === 'ip') { const e = ag.E[this.e]; if (e) { const A = ag.N[e.a], B = ag.N[e.b]; this.cek(this.h, t, .05 + .22 * Math.hypot(B.x - A.x, B.y - A.y)); } }
    else if (this.mod === 'yay' && this.ye != null) { yolla({ k: 'temas', id: this.no * 1000 + 1, e: this.ye, t: 0, t0: t }); this.ye = null; }
    for (const k of this.rz.keys()) yolla({ k: 'temas', id: this.no * 1000 + 10 + k, e: k, t: 0, t0: t }); this.rz.clear(); this.mod = '';
  }
}
// Ateşböceği: kaydedilmiş hareketi döngüyle yeniden yapar.
export class Bocek {
  constructor(d, ol, boy, ofs, i) { this.d = d; this.els = []; this.el = this.parmak(0); this.ol = ol; this.boy = boy; this.ofs = ofs; this.i = i; this.bas0 = null; this.k = 0; this.tur = 0; this.sus = 0; this.x = ol[0]?.[2] ?? 0; this.y = ol[0]?.[3] ?? 0; this.iz = []; this.yan = 0; this.tx = this.x; this.ty = this.y; }
  // olay: [t, tip(1 bas,2 git,0 bırak), x, y, araç, r, parmak]
  parmak(i) { return this.els[i] ??= new El(this.d); }
  kare(t, kok, dt) {
    if (this.bas0 == null) { this.bas0 = kok + this.ofs; while (this.bas0 + this.boy < t) this.bas0 += this.boy; while (this.k < this.ol.length && this.bas0 + this.ol[this.k][0] < t - .1) this.k++; }
    let g = 0; while (g++ < 300) { if (this.k >= this.ol.length) { if (this.bas0 + this.boy > t) break; this.k = 0; this.bas0 += this.boy; if (this.bas0 + this.boy < t - 1) this.bas0 += Math.floor((t - this.bas0) / this.boy) * this.boy; }
      const o = this.ol[this.k]; if (this.bas0 + o[0] > t) break; const tt = this.bas0 + o[0], el = this.parmak(o[6] | 0); if (!this.sus || o[1] === 0) { if (o[1] === 1) { el.bas(o[2], o[3], o[4], o[5], tt); this.el = el; this.yan = 1; } else if (o[1] === 2) { if (el.mod) el.git(o[2], o[3], tt); } else if (el.mod) { el.birak(tt); this.el = this.els.find(q => q?.mod) || el; } } this.k++; }
    for (const q of this.els) if (q?.mod) q.kare(dt, t);
    if (this.el.mod) { this.tx = this.el.x; this.ty = this.el.y; } else { const o = this.ol[this.k % this.ol.length]; if (o?.[1]) { this.tx = o[2]; this.ty = o[3]; } }
    const s = this.el.mod ? 30 : 5; this.x += (this.tx + Math.sin(t * 1.7 + this.i * 2) * .012 - this.x) * Math.min(1, dt * s); this.y += (this.ty + Math.cos(t * 2.1 + this.i) * .012 - this.y) * Math.min(1, dt * s); this.yan += ((this.el.mod ? 1 : .35) - this.yan) * Math.min(1, dt * 4); this.iz.push(this.x, this.y); if (this.iz.length > 44) this.iz.splice(0, 2);
  }
  kapat(t) { for (const q of this.els) if (q?.mod) q.birak(t); }
}
