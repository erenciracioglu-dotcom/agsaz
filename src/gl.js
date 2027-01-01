// Görüntü: çizgi (şerit) ve leke (damla, ışık, gövde) yığınları + bulanık manzara + ışık taşması
export const zayifMi = (() => { let ad = ''; try { const g = document.createElement('canvas').getContext('webgl2'), x = g.getExtension('WEBGL_debug_renderer_info'); ad = g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER) || ''; g.getExtension('WEBGL_lose_context')?.loseContext(); } catch { } return /Intel|UHD|Iris|Radeon(\(TM\))? (Graphics|Vega)|Mali|Adreno|PowerVR|SwiftShader/i.test(ad) && !/Arc\(TM\) [AB]\d/i.test(ad); })();
const V = `#version 300 es
precision highp float;`;
const MAN = `${V}
in vec2 u;out vec4 o;uniform vec2 R;uniform int K;uniform vec3 A,B,C,D,G,BK1,BK2;uniform vec2 S;uniform float tohum;
float h(vec2 p){highp uvec2 q=uvec2(ivec2(floor(p*64.+.5)));highp uint u=(q.x*1597334673u)^(q.y*3812015801u);u^=u>>15;u*=2654435769u;u^=u>>13;return float(u>>8)/16777216.;}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.28+n(p*4.3+3.)*.17;}
vec3 bok(vec2 p,float ol,float yog,float yum,vec2 sp){vec3 c=vec3(0);vec2 q=p*ol+tohum,i=floor(q);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=i+vec2(x,y);float r=h(g+.7);if(r>yog)continue;vec2 m=g+.5+(vec2(h(g),h(g+3.1))-.5)*.9;float rr=(.16+.36*h(g+9.))*(1.);vec2 d=q-m;float l;
  if(K==4){vec2 a=abs(d);l=max(a.y,a.x*.866+a.y*.5);}else l=length(d);
  float k=smoothstep(rr,rr*(1.-yum),l)*(.62+.38*smoothstep(rr*.45,rr*.97,l));vec2 w=m/ol;
  float yak=exp(-length((w-sp)*vec2(1.,1.3))*1.5);float br=pow(h(g+5.),2.2);c+=mix(BK1,BK2,h(g+2.))*k*br*(.25+1.6*yak);}
 return c;}
void main(){float as=R.x/R.y;vec2 p=vec2(u.x*as,u.y),sp=vec2(S.x*as,S.y);float y=u.y+.03*(fb(p*1.3)-.5);
 vec3 c=mix(C,B,smoothstep(.28,.62,y));c=mix(c,A,smoothstep(.55,1.05,y));c=mix(D,c,smoothstep(-.05,.4,y));
 float bu=fb(p*vec2(1.1,3.)+tohum);c=mix(c,mix(c*1.25,G,.35),smoothstep(.45,.85,bu)*.5*smoothstep(.3,.6,y));
 float ds=length((p-sp)*vec2(1.,1.1))*max(1.,.95/as);
 for(int i=0;i<3;i++){float f=float(i),hh=.40-.095*f+.10*(fb(vec2(p.x*(1.1+f*.7)+f*9.+tohum,f))-.5)*2.;float yu=.05+.03*f;float k=smoothstep(hh+yu,hh-yu,u.y);vec3 t=mix(mix(C,G,.25),D,.35+.3*f);t+=G*.35*exp(-ds*3.)*(1.-f*.25);c=mix(c,t,k*.8);}
 // odak dışı sazlar
 for(int i=0;i<9;i++){float f=float(i),x0=(h(vec2(f,tohum))*1.1-.05)*as,bo=.35+.5*h(vec2(f,2.)),x=x0+(u.y-.1)*(h(vec2(f,4.))-.5)*.5+.05*sin(u.y*3.+f);float w=.010+.018*h(vec2(f,8.));float k=smoothstep(w*2.4,0.,abs(p.x-x))*smoothstep(bo,bo-.25,u.y);c=mix(c,D*.75+G*.08,k*.42);}
 c=c*mix(.50,.86,exp(-ds*1.5));c+=G*(exp(-ds*2.3)*.30+exp(-ds*7.5)*.42);
 if(K==3){float a=length(p-sp)*max(1.,.8/as);c+=vec3(.95,1.,1.05)*smoothstep(.062,.05,a)*(.82+.3*fb(p*22.));}
 else c+=mix(G,vec3(1),.35)*smoothstep(.085,.03,ds)*.55;
 float yer=smoothstep(.95,.25,u.y);
 c+=bok(p+.3,3.1,.55,.12,sp+.3)*.34*yer;c+=bok(p+1.7,6.3,.5,.18,sp+1.7)*.5*yer;c+=bok(p+4.1,12.,.42,.3,sp+4.1)*.6*yer;
 if(K==3)c+=bok(p+2.,21.,.16,.5,p+2.)*.35*smoothstep(.45,.9,u.y);
 if(K==1)c*=.93+.1*fb(vec2(p.x*26.,u.y*1.6));
 c*=1.-.35*pow(length((u-.5)*vec2(1.1,1.)),2.2)*1.6;
 o=vec4(max(c,0.),1);}`;
const ZEM = `${V}
in vec2 u;out vec4 o;uniform sampler2D a,b;uniform float g;uniform vec2 kay;void main(){vec2 v=(u-.5)*.96+.5+kay;o=vec4(mix(texture(a,v).rgb,texture(b,v).rgb,g),1);}`;
const KV = `${V}
layout(location=0)in vec4 p;layout(location=1)in vec4 c;layout(location=2)in vec2 k;uniform vec2 R;out vec4 vc;out vec4 vp;void main(){vc=c;vp=vec4(p.z,p.w,k);gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0,1);}`;
// vp: enine(-1..1), yarı en px, boyuna, tip(0 ip,1 titreşim zarfı,2 yumuşak dal,3 iz)
const KF = `${V}
in vec4 vc;in vec4 vp;out vec4 o;uniform float isk,yan;
float h(float x){return fract(sin(x*91.17)*4373.7);}
float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
void main(){float a=abs(vp.x);
 if(vp.w<.5){float w=vp.y,k=clamp((w+.5)-a*(w+1.),0.,1.)*min(1.,w*1.6);float s=vp.z;float g=n(s*.05+isk*3.)*n(s*.011-isk*2.+5.);vec3 ir=.55+.45*cos(6.283*(s*.006+isk+g*.6+vec3(0.,.33,.67)));
  vec3 c=vc.rgb*(.85+4.6*g*g)*mix(vec3(1.),ir*1.8,yan);o=vec4(c*k,k*vc.a);}
 else if(vp.w<1.5){float z=min(a,.985);float k=(.11+.10/sqrt(1.-z*z))*smoothstep(1.,.90,a);o=vec4(vc.rgb*k*vc.a,0.);}
 else if(vp.w<2.5){float k=smoothstep(1.,.45,a);float r=smoothstep(.1,.75,vp.x)*smoothstep(1.,.75,vp.x);o=vec4((vc.rgb*(.7+.5*n(vp.z*.06))+r*vec3(1.,.8,.55)*.22*yan*2.)*k*vc.a,k*vc.a);}
 else o=vec4(vc.rgb*vc.a*pow(1.-a,1.6),0.);}`;
const LV = `${V}
layout(location=0)in vec2 q;layout(location=1)in vec4 a;layout(location=2)in vec4 b;layout(location=3)in vec4 c;uniform vec2 R;out vec2 v;out vec4 vb,vc;out vec2 mr;
void main(){v=q;vb=b;vc=c;float s=sin(b.x),k=cos(b.x);vec2 e=q*a.zw;vec2 p=a.xy+vec2(e.x*k-e.y*s,e.x*s+e.y*k);mr=vec2(a.x/R.x,1.-a.y/R.y);gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0,1);}`;
// b: açı, tip, parametre, yarıçap px
const LF = `${V}
in vec2 v;in vec4 vb,vc;in vec2 mr;out vec4 o;uniform sampler2D a,b;uniform float g,isk;uniform vec2 gun;
vec3 man(vec2 u){return mix(textureLod(a,u,2.).rgb,textureLod(b,u,2.).rgb,g);}
void main(){int t=int(vb.y+.5);float r=length(v);float px=vb.w;
 if(t==0||t==4){float k=clamp((1.-r)*px+.5,0.,1.);if(k<=0.)discard;vec2 n=vec2(v.x,-v.y);float z=sqrt(max(0.,1.-r*r));
  vec2 u=vec2(.5)+(mr-.5)*.35-n*(.30+.34*r*r);vec3 c=vec3(man(u-n*.035).r,man(u).g,man(u+n*.035).b)*1.35;
  vec2 L=normalize(gun-mr+1e-4);float ka=dot(n,L);
  c*=.50+.72*smoothstep(-.7,.9,-ka*.9+.25)+.25*z;c*=mix(1.,.42,smoothstep(.76,1.,r)*(.5+.5*ka));
  c+=vc.rgb*pow(max(0.,1.-length(n+L*.52)*1.5),2.)*1.5;
  float sp=smoothstep(.30,.10,length(n-L*.50));c+=vec3(1.,.97,.9)*sp*2.2;
  c+=vc.rgb*smoothstep(.16,.0,abs(r-.86))*max(0.,-ka)*.9;
  if(t==4){vec3 q=vc.rgb;c=c*mix(vec3(1),q*1.7,.8)+q*.16;float del=smoothstep(.2,.12,abs(v.y))*.18;c*=1.-del;c+=.35*q*pow(max(0.,1.-abs(r-.55)*5.),2.)*max(0.,-ka);}
  c*=1.+vb.z*2.2;o=vec4(c*k,k);}
 else if(t==1){float k=clamp((1.-r)*px*.8,0.,1.)*vc.a;vec2 L=normalize(gun-mr+1e-4);float ka=dot(vec2(v.x,-v.y),L);o=vec4((vc.rgb+vec3(1.,.8,.55)*vb.z*smoothstep(.55,.95,r))*k,k);}
 else if(t==2){float k=pow(max(0.,1.-r),2.)*vc.a;o=vec4(vc.rgb*k,0.);}
 else if(t==3){float x=abs(v.x),y=abs(v.y);float k=exp(-x*5.)*exp(-y*60.)+exp(-y*5.)*exp(-x*60.)+.6*exp(-r*16.);vec2 w=vec2(x+y,abs(x-y))*.707;k+=.3*exp(-w.x*9.)*exp(-w.y*60.);vec3 ir=.6+.5*cos(6.283*(r*1.3+isk+vb.z+vec3(0.,.33,.67)));o=vec4(vc.rgb*ir*k*vc.a*(1.-smoothstep(.8,1.,max(x,y))),0.);}
 else if(t==5){float an=atan(v.y,v.x);float k6=abs(mod(an+.5236,1.0472)-.5236);float d=r*sin(k6),l=r*cos(k6);float e=1.6/px;float k=smoothstep(e*1.3,0.,d)*smoothstep(1.,.3,l);for(int i=1;i<4;i++){float li=float(i)*.24;float dl=(l-li)*.5-d*.866;k=max(k,smoothstep(e*1.2,0.,abs(dl))*step(d,.24-.05*float(i))*step(0.,l-li+.02)*.8);}vec3 ir=.75+.3*cos(6.283*(r+isk+vb.z+vec3(0.,.33,.67)));o=vec4(vc.rgb*ir*k*vc.a,k*vc.a*.4);}
 else {float k=smoothstep(1.,.2,r)*vc.a;o=vec4(vc.rgb*k,k);}}`;
const PAR = `${V}
in vec2 u;out vec4 o;uniform sampler2D a;uniform vec2 d;uniform float es;void main(){vec3 c=vec3(0);if(es>=0.){for(int y=-1;y<=1;y+=2)for(int x=-1;x<=1;x+=2){vec3 q=min(texture(a,u+vec2(x,y)*d).rgb,vec3(6.));float l=max(q.r,max(q.g,q.b));c+=q*smoothstep(es,es+1.1,l);}c*=.25;}
 else{c=texture(a,u).rgb*.227;c+=(texture(a,u+d*1.385).rgb+texture(a,u-d*1.385).rgb)*.316;c+=(texture(a,u+d*3.231).rgb+texture(a,u-d*3.231).rgb)*.0703;}o=vec4(c,1);}`;
const SON = `${V}
in vec2 u;out vec4 o;uniform sampler2D a,b,c;uniform float t,ac;uniform vec2 R;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
void main(){vec3 x=texture(a,u).rgb+texture(b,u).rgb*.75+texture(c,u).rgb*.85;x*=ac;x=x*(1.+x*.06)/(1.+x*.42)*1.18;vec2 q=u-.5;x*=1.-dot(q,q)*.42;x=mix(vec3(dot(x,vec3(.3,.55,.15))),x,1.1);x+=(h(u*R+fract(t)*91.)-.5)*.022;o=vec4(pow(max(x,0.),vec3(.93)),1);}`;
const TV = `${V}
out vec2 u;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);u=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const r = (...x) => x.map(h => { const v = parseInt(h, 16); return [(v >> 16) / 255, (v >> 8 & 255) / 255, (v & 255) / 255].map(c => c ** 1.6); });
// gök, orta, ufuk, yer, güneş ışığı, iki ışık lekesi rengi
export const VAKIT = [
  { ad: 'Şafak', K: 0, r: r('7FA0AE', 'D9C6A6', 'F3BE8A', '23301F', 'FFC77A', 'FFD79A', 'B9D08A'), g: [.80, .66], ip: [1, .93, .80], yan: .55, ciy: 1, ac: 1.0, tohum: 3.3, oda: .3, rt: 2.6 },
  { ad: 'Yağmur', K: 1, r: r('5F7B80', '8FA9A4', 'B4C4B0', '16261F', 'CFE0CC', 'D8EBD2', '7FB59A'), g: [.16, .80], ip: [.86, .97, .95], yan: .4, ciy: 1.25, ac: .98, tohum: 8.1, oda: .24, rt: 1.9 },
  { ad: 'Akşam', K: 2, r: r('27415A', '8A6A62', 'E0763C', '1B1210', 'FF8A3C', 'FF9A4A', 'E8C07A'), g: [.20, .40], ip: [1, .80, .58], yan: .45, ciy: .45, ac: 1.05, tohum: 5.7, oda: .32, rt: 3 },
  { ad: 'Gece', K: 3, r: r('0B1A2B', '16324A', '2A5560', '060C0D', '9CC6D8', 'F2C66B', '6FC2B4'), g: [.84, .80], ip: [.78, .92, 1], yan: .5, ciy: .5, ac: 1.12, tohum: 1.9, oda: .42, rt: 4.2 },
  { ad: 'Kırağı', K: 4, r: r('8FB6CC', 'CFE2E8', 'F4EBDD', '5C7C8C', 'FFF0D8', 'FFFFFF', 'A9DCEB'), g: [.80, .62], ip: [.93, .98, 1], yan: .6, ciy: 1, ac: .86, tohum: 6.4, oda: .36, rt: 3.6 },
];
export class Cizer {
  constructor(tuval, q = 0) {
    const g = this.g = tuval.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); this.t = tuval; if (!g) throw Error('WebGL2 yok');
    this.hf = !!g.getExtension('EXT_color_buffer_float') || !!g.getExtension('EXT_color_buffer_half_float'); this.q = q; this.olcek = 1;
    const P = (v, f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(x)); g.attachShader(p, x); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p)); const u = {}; const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i); u[a.name] = g.getUniformLocation(p, a.name); } return { p, u }; };
    this.man = P(TV, MAN); this.zem = P(TV, ZEM); this.ip = P(KV, KF); this.lek = P(LV, LF); this.par = P(TV, PAR); this.son = P(TV, SON); this.bos = g.createVertexArray();
    this.MI = 26000; this.iv = new Float32Array(this.MI * 10); this.in = 0; const ix = new Uint16Array(this.MI / 2 * 3); for (let i = 0, v = 0; i < ix.length; i += 6, v += 4) ix.set([v, v + 1, v + 2, v + 2, v + 1, v + 3], i);
    this.ia = g.createVertexArray(); g.bindVertexArray(this.ia); this.ib = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.ib); g.bufferData(g.ARRAY_BUFFER, this.iv.byteLength, g.DYNAMIC_DRAW);[[0, 4, 0], [1, 4, 16], [2, 2, 32]].forEach(([l, n, o]) => { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, 40, o); }); const e = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, e); g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW);
    this.ML = 5200; this.lv = new Float32Array(this.ML * 12); this.ln = 0; this.la = g.createVertexArray(); g.bindVertexArray(this.la); const qb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, qb); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); this.lb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.lb); g.bufferData(g.ARRAY_BUFFER, this.lv.byteLength, g.DYNAMIC_DRAW); for (let i = 0; i < 3; i++) { g.enableVertexAttribArray(1 + i); g.vertexAttribPointer(1 + i, 4, g.FLOAT, false, 48, i * 16); g.vertexAttribDivisor(1 + i, 1); } g.bindVertexArray(null);
    this.va = this.vb = 0; this.gec = 1; this.boyut();
  }
  hedef(w, h, mip) { const g = this.g, t = g.createTexture(), f = g.createFramebuffer(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, this.hf ? g.RGBA16F : g.RGBA8, w, h, 0, g.RGBA, this.hf ? g.HALF_FLOAT : g.UNSIGNED_BYTE, null); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return { t, f, w, h, mip }; }
  sil(h) { if (h) { this.g.deleteTexture(h.t); this.g.deleteFramebuffer(h.f); } }
  boyut() {
    const w = innerWidth, h = innerHeight, d = this.q || Math.min(2, devicePixelRatio || 1, zayifMi ? Math.max(.75, Math.sqrt(1.9e6 / (w * h))) : 2, Math.sqrt(4.2e6 / (w * h))) * this.olcek; this.dpr = d; const W = Math.max(2, Math.round(w * d)), H = Math.max(2, Math.round(h * d)); this.t.width = W; this.t.height = H; this.W = W; this.H = H;
    for (const k of ['tam', 'c1', 'c2', 'd1', 'd2']) this.sil(this[k]); this.tam = this.hedef(W, H); const c = k => this.hedef(Math.max(2, W / k | 0), Math.max(2, H / k | 0)); this.c1 = c(4); this.c2 = c(4); this.d1 = c(16); this.d2 = c(16);
    const as = w / h; if (!this.ma || Math.abs(this.mas - as) > .01) { this.mas = as; this.sil(this.ma); this.sil(this.mb); const mw = as > 1 ? 1024 : Math.round(1024 * as), mh = Math.round(mw / as); this.ma = this.hedef(mw, mh, 1); this.mb = this.hedef(mw, mh, 1); this.manzara(this.ma, this.va); this.manzara(this.mb, this.vb); }
  }
  tamE(p, h) { const g = this.g; g.bindFramebuffer(g.FRAMEBUFFER, h ? h.f : null); g.viewport(0, 0, h ? h.w : this.W, h ? h.h : this.H); g.useProgram(p.p); g.bindVertexArray(this.bos); }
  dok(i, t, u) { const g = this.g; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t.t); g.uniform1i(u, i); }
  manzara(h, v) { const g = this.g, V = VAKIT[v], p = this.man; g.disable(g.BLEND); this.tamE(p, h); g.uniform2f(p.u.R, h.w, h.h); g.uniform1i(p.u.K, V.K); ['A', 'B', 'C', 'D', 'G', 'BK1', 'BK2'].forEach((k, i) => g.uniform3fv(p.u[k], V.r[i])); g.uniform2fv(p.u.S, V.g); g.uniform1f(p.u.tohum, V.tohum); g.drawArrays(g.TRIANGLES, 0, 3); g.bindTexture(g.TEXTURE_2D, h.t); g.generateMipmap(g.TEXTURE_2D); }
  vakit(v) { if (v === this.vb) return; const t = this.ma; this.ma = this.mb; this.mb = t; this.va = this.vb; this.vb = v; this.manzara(this.mb, v); this.gec = 0; }
  basla() { this.in = 0; this.ln = 0; this.ara = null; }
  // dörtgen şerit parçası: iki kenar noktası, öncekiyle birleşir
  serit(pts, n, hw, r, g, b, a, tip, s0 = 0, b1 = null) { // pts: x,y çiftleri; hw: sabit ya da dizi; b1: nokta başına parlaklık
    if (this.in + n * 4 > this.MI) return; const v = this.iv; let px, py, pnx, pny, ps = s0, pw, pb;
    for (let i = 0; i < n; i++) {
      const x = pts[i * 2], y = pts[i * 2 + 1], j = i < n - 1 ? i : i - 1, k = i ? i - 1 : 0, dx = pts[j * 2 + 2] - pts[k * 2], dy = pts[j * 2 + 3] - pts[k * 2 + 1], l = Math.hypot(dx, dy) || 1, w0 = hw.length ? hw[i] : hw, w = tip === 0 ? w0 + 1 : w0, nx = -dy / l * w, ny = dx / l * w, bb = b1 ? b1[i] : 1;
      if (i) { const s = ps + Math.hypot(x - px, y - py); let o = this.in * 10; const K = (X, Y, e, w, s, q) => { v[o++] = X; v[o++] = Y; v[o++] = e; v[o++] = w; v[o++] = r * q; v[o++] = g * q; v[o++] = b * q; v[o++] = a * (b1 && tip ? q : 1); v[o++] = s; v[o++] = tip; }; K(px - pnx, py - pny, -1, pw, ps, pb); K(px + pnx, py + pny, 1, pw, ps, pb); K(x - nx, y - ny, -1, w0, s, bb); K(x + nx, y + ny, 1, w0, s, bb); this.in += 4; ps = s; }
      px = x; py = y; pnx = nx; pny = ny; pw = w0; pb = bb;
    }
  }
  leke(x, y, w, h, aci, tip, p, r, g, b, a) { if (this.ln >= this.ML) return; const v = this.lv, o = this.ln++ * 12; v[o] = x; v[o + 1] = y; v[o + 2] = w; v[o + 3] = h; v[o + 4] = aci; v[o + 5] = tip; v[o + 6] = p; v[o + 7] = Math.min(w, h); v[o + 8] = r; v[o + 9] = g; v[o + 10] = b; v[o + 11] = a; }
  katman() { (this.ara ??= []).push([this.in, this.ln]); } // arka katmanı ayır
  bitir(t, dt, isk, kx, ky) {
    const g = this.g, V = VAKIT[this.vb], U = VAKIT[this.va]; this.gec = Math.min(1, this.gec + dt / 2.2); const e = this.gec * this.gec * (3 - 2 * this.gec), k = (a, b) => a + (b - a) * e, gun = [k(U.g[0], V.g[0]), k(U.g[1], V.g[1])];
    g.disable(g.BLEND); this.tamE(this.zem, this.tam); this.dok(0, this.ma, this.zem.u.a); this.dok(1, this.mb, this.zem.u.b); g.uniform1f(this.zem.u.g, e); g.uniform2f(this.zem.u.kay, kx, ky); g.drawArrays(g.TRIANGLES, 0, 3);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    g.bindBuffer(g.ARRAY_BUFFER, this.ib); g.bufferSubData(g.ARRAY_BUFFER, 0, this.iv, 0, this.in * 10); g.bindBuffer(g.ARRAY_BUFFER, this.lb); g.bufferSubData(g.ARRAY_BUFFER, 0, this.lv, 0, this.ln * 12);
    const par = [...(this.ara || []), [this.in, this.ln]]; let i0 = 0, l0 = 0;
    for (const [i1, l1] of par) {
      if (i1 > i0) { g.useProgram(this.ip.p); g.uniform2f(this.ip.u.R, this.W, this.H); g.uniform1f(this.ip.u.isk, isk); g.uniform1f(this.ip.u.yan, k(U.yan, V.yan)); g.bindVertexArray(this.ia); g.drawElements(g.TRIANGLES, (i1 - i0) / 4 * 6, g.UNSIGNED_SHORT, i0 / 4 * 12); }
      if (l1 > l0) { g.useProgram(this.lek.p); g.uniform2f(this.lek.u.R, this.W, this.H); this.dok(0, this.ma, this.lek.u.a); this.dok(1, this.mb, this.lek.u.b); g.uniform1f(this.lek.u.g, e); g.uniform1f(this.lek.u.isk, isk); g.uniform2fv(this.lek.u.gun, gun); g.bindVertexArray(this.la); g.bindBuffer(g.ARRAY_BUFFER, this.lb); for (let i = 0; i < 3; i++) g.vertexAttribPointer(1 + i, 4, g.FLOAT, false, 48, l0 * 48 + i * 16); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, l1 - l0); }
      i0 = i1; l0 = l1;
    }
    g.disable(g.BLEND); const P = this.par, B = (s, h, dx, dy, es) => { this.tamE(P, h); this.dok(0, s, P.u.a); g.uniform2f(P.u.d, dx, dy); g.uniform1f(P.u.es, es); g.drawArrays(g.TRIANGLES, 0, 3); };
    const { tam, c1, c2, d1, d2 } = this; B(tam, c1, 1 / tam.w, 1 / tam.h, this.hf ? 1.0 : .8); B(c1, c2, 1 / c1.w, 0, -1); B(c2, c1, 0, 1 / c1.h, -1); B(c1, d1, 1 / c1.w, 1 / c1.h, 0); B(d1, d2, 1 / d1.w, 0, -1); B(d2, d1, 0, 1 / d1.h, -1); B(d1, d2, 2 / d1.w, 0, -1); B(d2, d1, 0, 2 / d1.h, -1);
    this.tamE(this.son, null); this.dok(0, tam, this.son.u.a); this.dok(1, c1, this.son.u.b); this.dok(2, d1, this.son.u.c); g.uniform1f(this.son.u.t, t % 10); g.uniform1f(this.son.u.ac, k(U.ac, V.ac)); g.uniform2f(this.son.u.R, this.W, this.H); g.drawArrays(g.TRIANGLES, 0, 3); this.gun = gun;
  }
}
