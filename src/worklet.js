import { Motor } from './dsp.js';
registerProcessor('ag', class extends AudioWorkletProcessor {
  constructor() { super(); this.m = new Motor(sampleRate); this.k = 0; this.m.n = Math.round(currentTime * sampleRate); this.port.onmessage = e => { const d = e.data; if (Array.isArray(d)) for (const x of d) this.m.al(x); else this.m.al(d); }; }
  process(_, o) { const c = o[0]; this.m.process(c[0], c[1] || c[0], c[0].length); if (++this.k >= 6) { this.k = 0; const r = this.m.resim(); this.port.postMessage({ r, vu: this.m.vu, na: this.m.nAct }, [r.buffer]); } return true; }
});
