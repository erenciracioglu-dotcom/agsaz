import { build } from 'esbuild'; import fs from 'fs';
const S = { bundle: true, minify: !process.env.DEV, format: 'iife', write: false, target: 'es2022' };
const w = (await build({ ...S, entryPoints: ['src/worklet.js'] })).outputFiles[0].text;
const b = await build({ ...S, entryPoints: ['src/main.js'], define: { __WORKLET__: JSON.stringify(w) } });
const g = 'node_modules/@fontsource/ysabeau/files/ysabeau-', F = (k, a, r) => `@font-face{font-family:Ysabeau;font-weight:${a};src:url(data:font/woff2;base64,${fs.readFileSync(`${g}${k}-${a}-normal.woff2`).toString('base64')}) format("woff2");unicode-range:${r}}`;
const L = 'U+0000-00FF,U+0131,U+2000-206F,U+20AC,U+2122', E = 'U+0100-0130,U+0132-02BA,U+20A0-20C0', fonts = [300, 500, 600].flatMap(a => [F('latin', a, L), F('latin-ext', a, E)]).join('');
let h = fs.readFileSync('src/index.html', 'utf8').replace('/*FONTS*/', () => fonts).replace('/*JS*/', () => b.outputFiles[0].text.replace(/<\/script/g, '<\\/script'));
fs.writeFileSync('index.html', h); console.log((h.length / 1024 | 0) + ' KB');
