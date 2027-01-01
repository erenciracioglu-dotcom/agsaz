import { EM, SH, Motor } from './dsp.js';
// Ses düğümü. Kod dosyanın içinden data: adresiyle yüklenir (Chrome 159 file:// altında Blob'u reddediyor); olmazsa Blob, o da olmazsa ana iş parçacığı.
export const ses = { c: null, n: null, hazir: 0, bek: [], acik: 1, vu: 0, sek: Array(EM).fill(null), pk: new Float32Array(EM), yeni: 0, na: 0, hata: '',
  simdi() { return this.c ? this.c.currentTime : 0; },
  elle() { const M = this.M = new Motor(48000), L = new Float32Array(128), R = new Float32Array(128); this.hazir = 1; this.c = { get currentTime() { return M.n / 48000; }, resume() { }, suspend() { } }; this.n = { port: { postMessage: m => { for (const x of [].concat(m)) M.al(x); } } }; this.ilerle = dt => { for (let n = Math.round(dt * 375); n-- > 0;) { M.process(L, R, 128); this.cik?.push(L.slice(), R.slice()); } this.al(M.resim()); }; },
  async ac() {
    if (this.c) { if (this.c.state !== 'running') this.c.resume(); return; }
    try {
      this.c = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); this.c.resume();
      let u, ol = 0; for (const f of [() => 'data:text/javascript;charset=utf-8,' + encodeURIComponent(__WORKLET__), () => URL.createObjectURL(new Blob([__WORKLET__], { type: 'text/javascript' }))]) try { await this.c.audioWorklet.addModule(u = f()); ol = 1; break; } catch (e) { this.hata = String(e); }
      if (ol) { this.n = new AudioWorkletNode(this.c, 'ag', { numberOfInputs: 0, outputChannelCount: [2] }); this.yol = u.slice(0, 4); }
      else { const M = new Motor(this.c.sampleRate), q = this.n = this.c.createScriptProcessor(1024, 0, 2); this.yol = 'ana'; q.port = { postMessage: m => { for (const x of [].concat(m)) M.al(x); } }; q.onaudioprocess = e => { const o = e.outputBuffer, L = o.getChannelData(0), R = o.getChannelData(1); M.n = Math.round(e.playbackTime * this.c.sampleRate); for (let i = 0; i < 1024; i += 128) M.process(L.subarray(i, i + 128), R.subarray(i, i + 128), 128); q.port.onmessage({ data: { r: M.resim(), vu: M.vu, na: M.nAct } }); }; }
      this.n.connect(this.c.destination);
      this.n.port.onmessage = ({ data: d }) => { this.vu = d.vu; this.na = d.na; this.al(d.r); }; this.hazir = 1; this.n.port.postMessage(this.bek); this.bek = [];
    } catch (e) { this.hata = String(e); }
  },
  al(r) { this.pk.fill(0); for (let i = 0; i < r.length; i += SH + 2) { const e = r[i] | 0; this.pk[e] = r[i + 1]; this.sek[e] = r.subarray(i + 2, i + 2 + SH); } this.yeni++; },
  yolla(m) { if (this.hazir) this.n.port.postMessage(m); else if (m.k === 'ag' || m.k === 'ayar' || this.c) { if (m.k === 'ag') this.bek = this.bek.filter(q => q.k !== 'ag'); if (m.k !== 'f') this.bek.push(m); if (this.bek.length > 400) this.bek.splice(this.bek.findIndex(q => q.k === 'cek' || q.k === 'temas'), 1); } },
  // sekme gizlenince ses kısılıp saat durur, dönünce kaldığı yerden sürer
  uyu() { if (!this.hazir) return; this.yolla({ k: 'ayar', ses: 0 }); clearTimeout(this.zu); this.zu = setTimeout(() => document.hidden && this.c.suspend(), 260); },
  uyan() { clearTimeout(this.zu); if (!this.hazir) return; this.c.resume(); this.yolla({ k: 'ayar', ses: this.acik ? 1 : 0 }); },
  kisik(a) { this.acik = a; this.yolla({ k: 'ayar', ses: a ? 1 : 0 }); },
};
