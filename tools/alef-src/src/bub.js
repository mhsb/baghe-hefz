/* ============ حباب‌های سه‌بعدی (WebGL) ============
   هر حباب یک کرهٔ شفاف است: شکست نور، رنگین‌کمان لایهٔ نازک صابون، بازتاب پنجره، پیچ‌وتاب نرم،
   عمق و پارالاکس، و ترکیدن با حلقهٔ موج و قطره‌های پاشیده. برچسب کلمه‌ها دکمه‌های HTML روی بوم‌اند. */
const BUB = { ok: null, cv: null, gl: null, raf: 0, t0: 0, list: [], px: 0, py: 0, tx: 0, ty: 0, W: 0, H: 0, st: null };
const BUB_VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const BUB_FS = `precision highp float;
uniform vec2 R;uniform float T;uniform vec2 P;uniform float PX;uniform float VX;
uniform vec4 B[8];   // x,y,r,popAge(<0 = سالم)
uniform vec4 C[8];   // wobblePhase, depth, hue, tint
float h1(float n){return fract(sin(n*91.345)*47453.5453);}
vec3 bgAt(vec2 q){
  vec2 uv=q/R;uv.y=1.-uv.y;
  if(VX>.5){
    vec3 c=mix(vec3(.05,.14,.46),vec3(.22,.50,.86),smoothstep(0.,1.,uv.y));
    float x=uv.x*R.x/R.y;
    float ray=sin(x*5.+uv.y*2.2+T*.25)*sin(x*9.-uv.y*3.+T*.17);
    c+=vec3(.05,.09,.12)*smoothstep(.2,.9,ray)*uv.y;
    float ca=sin(x*18.+T*.6+sin(uv.y*14.+T*.5)*1.4)*sin(uv.y*16.-T*.4+sin(x*12.)*1.2);
    c+=vec3(.05,.09,.1)*smoothstep(.6,1.,ca)*(.4+uv.y*.6);
    return c;
  }
  vec3 top=vec3(.86,.96,.98),bot=vec3(.58,.84,.86);
  vec3 c=mix(bot,top,smoothstep(0.,1.,uv.y));
  float x=uv.x*R.x/R.y;
  float ray=sin(x*5.+uv.y*2.2+T*.25)*sin(x*9.-uv.y*3.+T*.17);
  c+=vec3(.05,.07,.05)*smoothstep(.1,.9,ray)*uv.y;
  float ca=sin(x*18.+T*.6+sin(uv.y*14.+T*.5)*1.4)*sin(uv.y*16.-T*.4+sin(x*12.)*1.2);
  c+=vec3(.05,.06,.04)*smoothstep(.55,1.,ca)*(.4+uv.y*.6);
  c*=1.-.22*smoothstep(.55,1.15,length((uv-.5)*vec2(1.,1.2)));
  return c;
}
vec3 film(float h){return .5+.5*cos(6.2831*(h+vec3(0.,.33,.67)));}
void main(){
  vec2 f=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
  if(PX>0.)f=(floor(f/PX)+.5)*PX;
  vec3 col=bgAt(f);
  for(int i=0;i<8;i++){
    vec4 b=B[i],c=C[i];
    if(b.z<=0.)continue;
    vec2 ctr=b.xy+P*(c.y*14.);
    float age=b.w;
    if(age<0.){
      float wb=.045*sin(T*2.1+c.x)+.02*sin(T*3.3+c.x*2.);
      vec2 d=(f-ctr);
      d.x/=1.+wb;d.y/=1.-wb;
      vec2 p=d/b.z;
      float r2=dot(p,p);
      if(r2<1.08){
        float z=sqrt(max(0.,1.-r2));
        vec3 n=normalize(vec3(p.x,-p.y,z));
        float fr=pow(1.-z,2.4);
        vec3 refr=bgAt(f-n.xy*vec2(1.,-1.)*b.z*.28);
        refr=mix(refr,refr*vec3(.93,1.,1.),.5);
        float fh=fract(c.z+n.y*.35+z*1.6+T*.04+.25*sin(p.x*2.+T*.6));
        vec3 irid=film(fh)*(.1+fr*.75);
        vec3 L=normalize(vec3(-.45,.7,.55));
        float sp=pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),70.)*1.3;
        vec2 wq=p*mat2(.94,.34,-.34,.94)-vec2(-.38,-.42);
        float win=smoothstep(.0,.06,.2-abs(wq.x))*smoothstep(0.,.06,.13-abs(wq.y))*.55;
        win*=smoothstep(1.,.7,r2);
        float rim=pow(max(dot(n,normalize(vec3(.5,-.65,.45))),0.),16.)*.28;
        vec3 body=refr*.97+irid+vec3(.5,.72,.86)*fr*.30+sp+win+rim*vec3(.8,.95,1.);
        if(VX>.5){body=mix(body*.6,body,smoothstep(.55,.95,sqrt(r2)));body+=win*.5;}
        body=mix(body,vec3(1.,.45,.42),c.w*.35*(.4+fr));
        float edge=smoothstep(1.06,.97,sqrt(r2));
        col=mix(col,body,edge);
        col=mix(col,col-.08,smoothstep(.94,1.,sqrt(r2))*(1.-smoothstep(1.,1.06,sqrt(r2)))*.8);
      }
    }else if(age<.85){
      vec2 d=f-ctr;float L=length(d);
      float e=1.-exp(-age*7.);
      float R2=b.z*(1.+1.5*e);
      float ring=smoothstep(b.z*.07,0.,abs(L-R2))*(1.-age/.5);
      ring=max(ring,0.)*.7;
      col+=vec3(.9,.98,1.)*ring;
      float sh=smoothstep(b.z*.16,0.,abs(L-R2*.78))*max(0.,1.-age/.3)*.35;
      col+=vec3(.7,.9,1.)*sh;
      for(int k=0;k<14;k++){
        float fk=float(k);
        float an=fk*.4488+h1(fk+c.x)*.5;
        float sp=1.4+h1(fk*3.1+c.x)*1.1;
        vec2 dir=vec2(cos(an),sin(an));
        vec2 q=ctr+dir*b.z*(1.+sp*e)+vec2(0.,age*age*b.z*2.6);
        float rr=b.z*(.075+.05*h1(fk*7.7))*max(0.,1.-age/.8);
        float m=smoothstep(rr,rr*.55,length(f-q));
        vec2 u=(f-q)/max(rr,.001);
        float hl=smoothstep(.5,0.,length(u-vec2(-.35,-.35)));
        col=mix(col,vec3(.8,.93,.98)+hl*.4,m*.85);
      }
    }
  }
  if(VX>.5)col=floor(col*9.+.5)/9.;
  gl_FragColor=vec4(col,1.);
}`;
function bubSupported() {
  if (BUB.ok != null) return BUB.ok;
  try { const c = document.createElement('canvas'); BUB.ok = !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { BUB.ok = false; }
  return BUB.ok;
}
function bubSetup(cv, st) {
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: false }) || cv.getContext('experimental-webgl');
  if (!gl) return false;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, BUB_VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, BUB_FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  BUB.vx = document.body.classList.contains('vx');
  if (BUB.st !== st) BUB.list = [];
  BUB.gl = gl; BUB.pr = pr; BUB.cv = cv; BUB.st = st;
  BUB.u = { R: gl.getUniformLocation(pr, 'R'), T: gl.getUniformLocation(pr, 'T'), P: gl.getUniformLocation(pr, 'P'), PX: gl.getUniformLocation(pr, 'PX'), VX: gl.getUniformLocation(pr, 'VX'), B: gl.getUniformLocation(pr, 'B'), C: gl.getUniformLocation(pr, 'C') };
  bubLayout();
  return true;
}
function bubLayout() {                                              // اندازه و جای هر حباب از روی بوم
  const cv = BUB.cv, box = cv.parentElement, st = BUB.st, r = box.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  BUB.W = r.width; BUB.H = r.height; cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); BUB.dpr = dpr;
  const n = st.u.length, cols = n <= 4 ? 2 : 3, rows = Math.ceil(n / cols), cell = Math.min(BUB.W / cols, BUB.H / rows);
  BUB.list = st.u.map((t, i) => {
    const old = BUB.list[i], len = [...t].length, depth = .15 + .85 * ((i * 0.618 + .13) % 1);
    const rad = Math.max(cell * .36, Math.min(cell * .5, cell * (.33 + .014 * len))) * (.9 + .16 * depth);
    return Object.assign({ i, t, len, depth, r: rad, x0: +st.pos[i].x / 100 * BUB.W, y0: +st.pos[i].y / 100 * BUB.H, ph: Math.random() * 6.28, ph2: Math.random() * 6.28, hue: Math.random(), pop: -1, shake: 0, sh0: 0, gone: !!st.got.includes(i) }, old && { ph: old.ph, ph2: old.ph2, hue: old.hue, pop: old.pop, shake: old.shake, sh0: old.sh0, gone: old.gone });
  });
  BUB.list.forEach(b => { b.x0 = Math.min(BUB.W - b.r - 4, Math.max(b.r + 4, b.x0)); b.y0 = Math.min(BUB.H - b.r - (BUB.vx ? 36 : 4), Math.max(b.r + 4, b.y0)); });
}
function bubFrame(now) {
  const cv = document.getElementById('b3c');
  if (!cv || !sess || !sess.cur || !sess.cur.st || !sess.cur.st.u) { BUB.raf = 0; BUB.cv = null; return; }
  if (cv !== BUB.cv) { try { if (!bubSetup(cv, sess.cur.st)) { BUB.raf = 0; return; } } catch (e) { BUB.ok = false; BUB.raf = 0; return; } BUB.t0 = BUB.t0 || now; }
  const gl = BUB.gl, T = (now - BUB.t0) / 1000, calm = matchMedia('(prefers-reduced-motion:reduce)').matches ? .25 : 1;
  BUB.px += (BUB.tx - BUB.px) * .08; BUB.py += (BUB.ty - BUB.py) * .08;
  const live = BUB.list.filter(b => !b.gone || (b.pop >= 0 && T - b.pop < .85)).sort((a, b) => a.depth - b.depth).slice(0, 8);
  const Bv = new Float32Array(32), Cv = new Float32Array(32);
  live.forEach((b, k) => {
    const t = T * calm, bx = b.x0 + Math.sin(t * .55 + b.ph) * 9 + Math.sin(t * 1.3 + b.ph2) * 3, by = b.y0 + Math.cos(t * .42 + b.ph2) * 10 - Math.sin(t * .9 + b.ph) * 3;
    const sh = b.shake ? Math.sin((T - b.sh0) * 48) * 7 * Math.max(0, 1 - (T - b.sh0) / .4) : 0;
    b.cx = bx + sh + BUB.px * b.depth * 14; b.cy = by + BUB.py * b.depth * 10;
    Bv.set([bx + sh, by, b.r, b.pop >= 0 ? T - b.pop : -1], k * 4);
    Cv.set([b.ph, b.depth, b.hue, b.shake && T - b.sh0 < .4 ? 1 - (T - b.sh0) / .4 : 0], k * 4);
  });
  gl.viewport(0, 0, cv.width, cv.height);
  gl.uniform2f(BUB.u.R, BUB.W, BUB.H); gl.uniform1f(BUB.u.T, T); gl.uniform2f(BUB.u.P, BUB.px, BUB.py);
  const sc = BUB.dpr; gl.uniform2f(BUB.u.R, cv.width, cv.height); gl.uniform1f(BUB.u.PX, BUB.vx ? Math.max(3, Math.round(4 * sc)) : 0); gl.uniform1f(BUB.u.VX, BUB.vx ? 1 : 0);
  const sB = Bv.map((v, i) => i % 4 === 3 ? v : v * sc);              // مختصات بر حسب پیکسل بوم
  gl.uniform2f(BUB.u.P, BUB.px * sc, BUB.py * sc);
  const C2 = Cv.slice(); gl.uniform4fv(BUB.u.B, sB); gl.uniform4fv(BUB.u.C, C2);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  BUB.list.forEach(b => {                                           // برچسب‌ها همراه حباب‌ها
    const el = b.el || (b.el = cv.parentElement.querySelector('[data-i="' + b.i + '"]')); if (!el) return;
    if (b.gone) { el.style.display = 'none'; return; }
    const bx = b.x0 + Math.sin(T * calm * .55 + b.ph) * 9 + Math.sin(T * calm * 1.3 + b.ph2) * 3 + (b.shake ? Math.sin((T - b.sh0) * 48) * 7 * Math.max(0, 1 - (T - b.sh0) / .4) : 0) + BUB.px * b.depth * 14;
    const by = b.y0 + Math.cos(T * calm * .42 + b.ph2) * 10 - Math.sin(T * calm * .9 + b.ph) * 3 + BUB.py * b.depth * 10;
    el.style.width = Math.round(b.r * 1.62) + 'px';
    el.style.fontSize = Math.max(13, Math.min(26, 3.1 * b.r / Math.min(Math.max(b.len, 3), 9))) + 'px';
    el.style.transform = 'translate(' + (bx - b.r * .81).toFixed(1) + 'px,' + (by).toFixed(1) + 'px) translateY(-50%)';
  });
  BUB.raf = requestAnimationFrame(bubFrame);
}
function bubStart() { if (!BUB.raf) BUB.raf = requestAnimationFrame(bubFrame); }
function bubNow() { return (performance.now() - BUB.t0) / 1000; }
function bubPop(i) { const b = BUB.list[i]; if (!b) return; b.pop = bubNow(); b.gone = true; popSnd(); }
function bubWrong(i) { const b = BUB.list[i]; if (!b) return; b.shake = 1; b.sh0 = bubNow(); }
function popSnd() {
  if (!S.set.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = actx.currentTime, len = Math.floor(actx.sampleRate * .09), buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
    for (let k = 0; k < len; k++) d[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / len, 3);
    const s = actx.createBufferSource(); s.buffer = buf; const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1900 + Math.random() * 700; f.Q.value = 1.1;
    const g = actx.createGain(); g.gain.value = .5; s.connect(f); f.connect(g); g.connect(actx.destination); s.start(t0);
    const o = actx.createOscillator(), g2 = actx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(620 + Math.random() * 120, t0); o.frequency.exponentialRampToValueAtTime(160, t0 + .09);
    g2.gain.setValueAtTime(.22, t0); g2.gain.exponentialRampToValueAtTime(.001, t0 + .11); o.connect(g2); g2.connect(actx.destination); o.start(t0); o.stop(t0 + .12);
  } catch (e) { }
}
document.addEventListener('pointermove', e => {
  const c = BUB.cv; if (!c || !c.isConnected) return; const r = c.getBoundingClientRect();
  BUB.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - .5) * 2)); BUB.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - .5) * 2));
});
window.addEventListener('deviceorientation', e => { if (!BUB.cv || e.gamma == null) return; BUB.tx = Math.max(-1, Math.min(1, e.gamma / 25)); BUB.ty = Math.max(-1, Math.min(1, ((e.beta || 0) - 40) / 30)); });
window.addEventListener('resize', () => { if (BUB.cv && BUB.cv.isConnected) bubLayout(); });
