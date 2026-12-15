// Ejims TV · homepage "signal" background
// One small WebGL shader: slow neon light that drifts like a TV signal and
// leans towards your finger or mouse. No library, about 3 KB.
// It never runs when motion is reduced, data saver is on, WebGL is missing,
// the hero is off screen or the tab is hidden. The CSS poster behind it is
// the fallback, so the page looks finished either way.
(() => {
  const canvas = document.querySelector(".hero-gl");
  if (!canvas) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = navigator.connection && navigator.connection.saveData;
  if (reduced || saveData) return;

  const gl = canvas.getContext("webgl", { antialias: false, alpha: true, premultipliedAlpha: false, powerPreference: "low-power" });
  if (!gl) return;

  const vert = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
  const frag = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/r;vec2 p=uv;p.x*=r.x/r.y;
  float T=t*.045;
  vec2 q=vec2(fbm(p*1.4+T),fbm(p*1.4-T+3.1));
  float f=fbm(p*1.7+q*1.6+vec2(T*1.3,-T));
  // soft bands, like light leaking through a screen
  float band=smoothstep(.35,.95,f)*(.55+.45*sin(p.y*3.+f*5.+t*.25));
  vec2 mp=m;mp.x*=r.x/r.y;
  float glow=.6*exp(-3.2*distance(p,mp));
  vec3 black=vec3(.024,.008,.032);
  vec3 violet=vec3(.38,.12,.66);
  vec3 purple=vec3(.61,.25,.84);
  vec3 pink=vec3(.92,.65,.98);
  vec3 c=mix(black,violet*.55,smoothstep(.35,.95,f));
  c=mix(c,purple*.8,band*.55);
  c+=pink*pow(band,4.)*.45;
  c+=mix(purple,pink,.35)*glow*.3;
  // darker on the left where the words sit, light gathers behind the logo
  c*=mix(.45,1.,smoothstep(.0,.75,uv.x));
  c*=smoothstep(1.3,.3,length(uv-vec2(.68,.5)));
  gl_FragColor=vec4(c,1.);
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
  const vs = sh(gl.VERTEX_SHADER, vert), fs = sh(gl.FRAGMENT_SHADER, frag);
  if (!vs || !fs) return;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(prog, "r"), uT = gl.getUniformLocation(prog, "t"), uM = gl.getUniformLocation(prog, "m");

  // Soft light, so half resolution looks the same and costs a quarter
  const scale = Math.min(devicePixelRatio || 1, 1) * (innerWidth < 760 ? .4 : .5);
  const resize = () => {
    const w = Math.max(1, Math.round(canvas.clientWidth * scale));
    const h = Math.max(1, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(uR, w, h);
  };
  resize();
  addEventListener("resize", resize, { passive: true });

  // Pointer, smoothed; resting point sits behind the logo
  const target = { x: .72, y: .55 }, mouse = { x: .72, y: .55 };
  const hero = canvas.parentElement;
  hero.addEventListener("pointermove", (e) => {
    const b = hero.getBoundingClientRect();
    target.x = (e.clientX - b.left) / b.width;
    target.y = 1 - (e.clientY - b.top) / b.height;
  }, { passive: true });
  hero.addEventListener("pointerleave", () => { target.x = .72; target.y = .55; });

  let visible = true, raf = 0, last = 0;
  const start = performance.now();
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (now - last < 32) return; // ~30 fps is plenty for slow light
    last = now;
    mouse.x += (target.x - mouse.x) * .08;
    mouse.y += (target.y - mouse.y) * .08;
    gl.uniform1f(uT, (now - start) / 1000);
    gl.uniform2f(uM, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const run = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? run() : stop(); }).observe(hero);
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : run()));
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); stop(); canvas.classList.remove("on"); });

  run();
  requestAnimationFrame(() => canvas.classList.add("on"));
})();
