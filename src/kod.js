import { Ag, DIZI, HAZIR } from './web.js';
// Ağ kodu: kısa JSON, sıkıştırılmış, adres çubuğuna da sığar.
const b64 = u => { let s = ''; for (const b of u) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, un = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const gec = async (u, S) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
const T = ['cal', 'yay', 'esinti'];
export async function paketle(ag, hayat, bocek) {
  const k = ag.kopya(), m = {}; let j = 0; const n = []; k.n.forEach((q, i) => { if (q) { m[i] = j++; n.push(Math.round(q[0] * 1e4), Math.round(q[1] * 1e4), q[2]); } });
  const e = []; for (const q of k.e) if (q) e.push(m[q[0]], m[q[1]], q[2]);
  const d = { n, e, a: [k.dizi, Math.round(k.karar * 100), k.dugum, k.vakit, Math.round(k.sark * 1000), Math.round(k.ton * 100)], b: hayat.boncuk.flatMap(b => [Math.round(b.x * 1000), Math.round(b.y * 1000), b.c]), o: hayat.orumcek.length, g: hayat.guve.length };
  // kod açılınca yuvarlama yüzünden başka perdeye oturacak teller ve boncukların kesin yeri (eski kodlarda yok)
  const ip = ag.E.filter(Boolean), y = new Ag().yukle({ n: n.reduce((a, v, i) => (i % 3 ? a[a.length - 1].push(i % 3 < 2 ? v / 1e4 : v) : a.push([v / 1e4]), a), []), e: k.e.filter(Boolean).map(q => [m[q[0]], m[q[1]], q[2]]), dizi: k.dizi, karar: d.a[1] / 100, dugum: k.dugum, vakit: k.vakit, sark: k.sark, ton: d.a[5] / 100 }).E.filter(Boolean);
  if (DIZI[k.dizi].c) { const f = ip.flatMap((e, i) => Math.abs(1200 * Math.log2(e.f0 / y[i].f0)) > 3 ? [i, Math.round(e.f0 * 100)] : []); if (f.length) d.f = f; }
  if (d.b.length) d.q = hayat.boncuk.flatMap(b => [ip.indexOf(ag.E[b.e]), Math.round(b.u * 1000)]);
  if (bocek?.length) d.l = bocek.map(b => { let p = 0, x = 0, y = 0; return [Math.round(b.boy * 1000), Math.round(b.ofs * 1000), b.ol.flatMap(o => { const t = Math.round(o[0] * 1000), X = Math.round((o[2] ?? 0) * 500), Y = Math.round((o[3] ?? 0) * 500), r = [t - p, (o[1] === 1 ? 3 + T.indexOf(o[4]) : o[1]) + 8 * (o[6] | 0), ...(o[1] ? [X - x, Y - y] : [])]; p = t; if (o[1]) { x = X; y = Y; } return r; }), Math.round((b.ol.find(o => o[1] === 1)?.[5] || .05) * 1000)]; });
  return 'AG1.' + b64(await gec(new TextEncoder().encode(JSON.stringify(d)), new CompressionStream('deflate-raw')));
}
export async function coz(s) {
  const m = /AG1\.([\w-]+)/.exec(s || ''); if (!m || m[1].length > 900000) return null;
  try {
    const u = await gec(un(m[1]), new DecompressionStream('deflate-raw')); if (u.length > 4e6) return null; const d = JSON.parse(new TextDecoder().decode(u)), S = (v, a, b, y = a) => Number.isFinite(+v) ? Math.max(a, Math.min(b, +v)) : y;
    const n = [], e = []; for (let i = 0; i + 2 < d.n.length && n.length < 150; i += 3) n.push([S(d.n[i], -3e4, 3e4) / 1e4, S(d.n[i + 1], -3e4, 3e4) / 1e4, d.n[i + 2] ? 1 : 0]); for (let i = 0; i + 2 < d.e.length && e.length < 190; i += 3) { const a = d.e[i] | 0, b = d.e[i + 1] | 0; if (n[a] && n[b] && a !== b) e.push([a, b, S(d.e[i + 2], 0, 4) | 0]); } if (!e.length) return null;
    const a = d.a || [], r = { ag: { n, e, dizi: S(a[0], 0, DIZI.length - 1) | 0, karar: S(a[1], 5000, 50000, 14683) / 100, dugum: S(a[2], 6, 200, 60), vakit: S(a[3], 0, 4) | 0, sark: S(a[4], 0, 150) / 1000, ton: S(a[5], 50, 300, 100) / 100 }, b: [], o: S(d.o, 0, 4) | 0, g: S(d.g, 0, 3) | 0, l: [], f: [] }, ip = j => Number.isInteger(j) && j >= 0 && j < e.length;
    for (let i = 0; i + 2 < (d.b || []).length && r.b.length < 16; i += 3) r.b.push([S(d.b[i], -3000, 3000) / 1000, S(d.b[i + 1], -3000, 3000) / 1000, S(d.b[i + 2], 0, 5) | 0, ...(d.q && ip(d.q[i / 3 * 2]) ? [d.q[i / 3 * 2], S(d.q[i / 3 * 2 + 1], 0, 1000, 500) / 1000] : [])]);
    for (let i = 0; i + 1 < (d.f || []).length && i < 380; i += 2) if (ip(d.f[i])) r.f.push([d.f[i], S(d.f[i + 1], 0, 2e5) / 100]);
    for (const q of (d.l || []).slice(0, 6)) { const ol = []; let p = 0, x = 0, y = 0; const v = q[2] || []; for (let i = 0; i < v.length && ol.length < 90000;) { p += S(v[i++], 0, 960000); const z = v[i++] | 0, t = z & 7, L = z >> 3 & 3; if (t) { x += S(v[i++], -5000, 5000); y += S(v[i++], -5000, 5000); ol.push(t >= 3 ? [p / 1000, 1, x / 500, y / 500, T[Math.min(2, t - 3)], S(q[3], 5, 400, 50) / 1000, L] : [p / 1000, 2, x / 500, y / 500, 0, 0, L]); } else ol.push([p / 1000, 0, 0, 0, 0, 0, L]); } if (ol.length) r.l.push([S(q[0], 300, 960000) / 1000, S(q[1], 0, 960000) / 1000, ol]); }
    return r;
  } catch { return null; }
}
