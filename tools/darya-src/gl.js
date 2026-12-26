/* ============ موتور کوچک مکعبی (WebGL خام، با جایگزین دوبعدی) ============ */
const GX = (() => {
  const cv = document.getElementById('cv');
  let gl = null, prog, U, A, ctx = null, W = 1, H = 1, cam = [0, 0, 0];
  const TAN = Math.tan(.5);                                   // نیمهٔ زاویهٔ دید
  function init() {
    try { gl = cv.getContext('webgl', { antialias: false }); } catch (e) { gl = null; }
    if (!gl) { ctx = cv.getContext('2d'); return; }
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec3 p,c;uniform vec3 cam;uniform vec2 k;varying vec3 v;void main(){vec3 q=p-cam;float d=-q.z;float f=clamp(-p.z/28.,0.,.85);vec3 water=mix(vec3(.02,.13,.28),vec3(.16,.62,.76),clamp(1.+p.y/34.,0.,1.));float deep=clamp(1.+p.y/70.,.55,1.);v=mix(c*deep,water,f);gl_Position=vec4(q.x*k.x,q.y*k.y,d*1.004-2.,d);}'));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec3 v;void main(){gl_FragColor=vec4(v,1.);}'));
    gl.linkProgram(prog); gl.useProgram(prog);
    U = { cam: gl.getUniformLocation(prog, 'cam'), k: gl.getUniformLocation(prog, 'k') };
    A = { p: gl.getAttribLocation(prog, 'p'), c: gl.getAttribLocation(prog, 'c') };
    gl.enableVertexAttribArray(A.p); gl.enableVertexAttribArray(A.c); gl.enable(gl.DEPTH_TEST);
  }
  /* هر مکعب: مرکز، اندازه، رنگ. فقط وجه‌های رو به دوربین (بالا، جلو، چپ، راست، پایین) */
  function box(a, x, y, z, sx, sy, sz, col) {
    const x0 = x - sx / 2, x1 = x + sx / 2, y0 = y - sy / 2, y1 = y + sy / 2, z0 = z - sz / 2, z1 = z + sz / 2;
    const face = (l, pts) => { for (const i of [0, 1, 2, 0, 2, 3]) a.push(...pts[i], col[0] * l, col[1] * l, col[2] * l); };
    face(.92, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]);
    face(1.12, [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]);
    face(.7, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]);
    face(.7, [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]);
    face(.55, [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]);
  }
  function mesh(a) {
    if (!gl) return { a };
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW);
    return { b, n: a.length / 6 };
  }
  function size() {
    const r = Math.min(window.devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight; cv.width = Math.round(W * r); cv.height = Math.round(H * r);
  }
  const focal = () => H / 2 / TAN;
  function project(x, y, z) { const d = cam[2] - z, f = focal() / d; return [W / 2 + (x - cam[0]) * f, H / 2 - (y - cam[1]) * f, d]; }
  let dyn = null;
  function draw(c, stat, moving) {
    cam = c;
    if (gl) {
      gl.viewport(0, 0, cv.width, cv.height);
      const t = Math.max(0, Math.min(1, 1 + c[1] / 30));
      gl.clearColor(.02 + .14 * t, .13 + .49 * t, .28 + .48 * t, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3fv(U.cam, c); gl.uniform2f(U.k, H / W / TAN, 1 / TAN);
      dyn = dyn || gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, dyn); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(moving), gl.DYNAMIC_DRAW);
      for (const m of [stat, { b: dyn, n: moving.length / 6 }]) {
        gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.vertexAttribPointer(A.p, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(A.c, 3, gl.FLOAT, false, 24, 12); gl.drawArrays(gl.TRIANGLES, 0, m.n);
      }
      return;
    }
    ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.fillStyle = '#1478a0'; ctx.fillRect(0, 0, W, H);
    for (const a of [stat.a, moving]) for (let i = 0; i < a.length; i += 180) {   // فقط وجه جلو
      const p = project(a[i], a[i + 1], a[i + 2]), q = project(a[i + 12], a[i + 13], a[i + 14]);
      if (p[2] < 1) continue;
      ctx.fillStyle = `rgb(${a[i + 3] * 255 | 0},${a[i + 4] * 255 | 0},${a[i + 5] * 255 | 0})`; ctx.fillRect(p[0], q[1], q[0] - p[0], p[1] - q[1]);
    }
  }
  return { init, box, mesh, size, draw, project };
})();
