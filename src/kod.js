import { Ag, DIZI, HAZIR } from './web.js';
// Ağ kodu: kısa JSON, sıkıştırılmış, adres çubuğuna da sığar.
const b64 = u => { let s = ''; for (const b of u) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, un = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const gec = async (u, S) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
const T = ['cal', 'yay', 'esinti'];
export async function paketle(ag, hayat, bocek) {
  const k = ag.kopya(), m = {}; let j = 0; const n = []; k.n.forEach((q, i) => { if (q) { m[i] = j++; n.push(Math.round(q[0] * 1e4), Math.round(q[1] * 1e4), q[2]); } });
  const e = []; for (const q of k.e) if (q) e.push(m[q[0]], m[q[1]], q[2]);
  const d = { n, e, a: [k.dizi, Math.round(k.karar * 100), k.dugum, k.vakit, Math.round(k.sark * 1000), Math.round(k.ton * 100)], b: hayat.boncuk.flatMap(b => [Math.round(b.x * 1000), Math.round(b.y * 1000), b.c]), o: hayat.orumcek.length, g: hayat.guve.length };
  if (bocek?.length) d.l = bocek.map(b => { let p = 0, x = 0, y = 0; return [Math.round(b.boy * 1000), Math.round(b.ofs * 1000), b.ol.flatMap(o => { const t = Math.round(o[0] * 1000), X = Math.round((o[2] ?? 0) * 500), Y = Math.round((o[3] ?? 0) * 500), r = [t - p, o[1] === 1 ? 3 + T.indexOf(o[4]) : o[1], ...(o[1] ? [X - x, Y - y] : [])]; p = t; if (o[1]) { x = X; y = Y; } return r; })]; });
  return 'AG1.' + b64(await gec(new TextEncoder().encode(JSON.stringify(d)), new CompressionStream('deflate-raw')));
}
export async function coz(s) {
  const m = /AG1\.([\w-]+)/.exec(s || ''); if (!m || m[1].length > 60000) return null;
  try {
    const u = await gec(un(m[1]), new DecompressionStream('deflate-raw')); if (u.length > 600000) return null; const d = JSON.parse(new TextDecoder().decode(u)), S = (v, a, b, y = a) => Number.isFinite(+v) ? Math.max(a, Math.min(b, +v)) : y;
    const n = [], e = []; for (let i = 0; i + 2 < d.n.length && n.length < 150; i += 3) n.push([S(d.n[i], -3e4, 3e4) / 1e4, S(d.n[i + 1], -3e4, 3e4) / 1e4, d.n[i + 2] ? 1 : 0]); for (let i = 0; i + 2 < d.e.length && e.length < 190; i += 3) { const a = d.e[i] | 0, b = d.e[i + 1] | 0; if (n[a] && n[b] && a !== b) e.push([a, b, S(d.e[i + 2], 0, 4) | 0]); } if (!e.length) return null;
    const a = d.a || [], r = { ag: { n, e, dizi: S(a[0], 0, DIZI.length - 1) | 0, karar: S(a[1], 5000, 50000, 14683) / 100, dugum: S(a[2], 6, 200, 60), vakit: S(a[3], 0, 4) | 0, sark: S(a[4], 0, 150) / 1000, ton: S(a[5], 50, 300, 100) / 100 }, b: [], o: S(d.o, 0, 4) | 0, g: S(d.g, 0, 3) | 0, l: [] };
    for (let i = 0; i + 2 < (d.b || []).length && r.b.length < 16; i += 3) r.b.push([S(d.b[i], -3000, 3000) / 1000, S(d.b[i + 1], -3000, 3000) / 1000, S(d.b[i + 2], 0, 5) | 0]);
    for (const q of (d.l || []).slice(0, 6)) { const ol = []; let p = 0, x = 0, y = 0; const v = q[2] || []; for (let i = 0; i < v.length && ol.length < 20000;) { p += S(v[i++], 0, 60000); const t = v[i++] | 0; if (t) { x += S(v[i++], -5000, 5000); y += S(v[i++], -5000, 5000); ol.push(t >= 3 ? [p / 1000, 1, x / 500, y / 500, T[Math.min(2, t - 3)], .05] : [p / 1000, 2, x / 500, y / 500]); } else ol.push([p / 1000, 0]); } if (ol.length) r.l.push([S(q[0], 300, 240000) / 1000, S(q[1], 0, 240000) / 1000, ol]); }
    return r;
  } catch { return null; }
}
