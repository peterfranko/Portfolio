/* The city behind a job. Ink leaves the end of a bar and runs through the real streets: avenues
   first, side streets after, then the shore and the engraver's lines in the water. Wet ink is
   strong, and it dries faint. The lines come from Scripts/portfolio_cities.py. */

const city = (() => {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'low-power' });
  if (!gl) return { ready() {}, show() {}, hide() {} };
  canvas.className = 'city';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  const SPREAD = 3.1;       // seconds for the ink to reach the edge
  const DRY = .6;          // seconds for most of its wetness to go
  const QUIET = .38;        // how much ink is left once the map has settled; the finer the line, the less it keeps
  const REACH = 7600;       // metres from the pin to the edge

  /* For each kind of line: width in pixels, strength once dry, and how far out it goes. */
  const LOOK = [
    [.7, .28, 5900],                                    // side street
    [1.0, .42, REACH],                                  // avenue
    [1.1, .50, REACH],                                  // highway
    [1.25, .67, REACH],                                 // shore
    [.9, .39, REACH], [.85, .30, REACH], [.8, .23, REACH], [.75, .16, REACH], [.7, .10, REACH],   // ripples
  ];

  const SHADERS = [[gl.VERTEX_SHADER, `#version 300 es
    precision highp float;
    layout(location = 0) in vec3 a;
    layout(location = 1) in vec3 b;
    layout(location = 2) in float kind;
    uniform vec2 size, pin;
    uniform float scale, dpr, last, sweep;
    uniform vec3 look[9];
    out float off, arrives, far;
    flat out vec2 pen;
    void main() {
      vec3 mine = look[int(kind)];
      vec2 p = pin + a.xy * vec2(scale, -scale), q = pin + b.xy * vec2(scale, -scale);
      vec2 along = (q - p) / max(length(q - p), .001);
      float end = float(gl_VertexID >> 1), side = float(gl_VertexID & 1) * 2. - 1.;
      float half_ = mine.x * dpr * .9 + 1.;
      vec2 at = mix(p, q, end) + vec2(-along.y, along.x) * side * half_ + along * (end - .5) * .7;
      off = side * half_;
      arrives = sweep * (1. - pow(1. - min(mix(a.z, b.z, end) / last, 1.), .4));
      far = distance(at, pin) / (mine.z * .5 * scale);
      pen = vec2(mine.x * dpr, mine.y);
      gl_Position = vec4((at / size * 2. - 1.) * vec2(1, -1), 0, 1);
    }`], [gl.FRAGMENT_SHADER, `#version 300 es
    precision highp float;
    in float off, arrives, far;
    flat in vec2 pen;
    uniform float now, ink;
    uniform vec3 dry, wet, hush;
    out vec4 colour;
    void main() {
      float age = now - arrives;
      if (age < 0.) discard;
      float wetness = exp(-age / ${DRY.toFixed(2)});
      float width = pen.x * (1. + wetness * .8);
      float cover = clamp(max(width, 1.) * .5 + .5 - abs(off), 0., 1.) * min(width, 1.);
      float edge = (1. - smoothstep(.3, 1., far)) * mix(hush.z, 1., smoothstep(hush.x, hush.y, gl_FragCoord.x));
      float rest = pen.y * mix(1., pen.y * ${QUIET.toFixed(2)}, smoothstep(.9, 2.6, age));      // the pulse goes by, then the map steps back
      float strength = mix(rest, .88, wetness * wetness) * edge * cover * ink * smoothstep(0., .03, age);
      colour = vec4(mix(dry, wet, wetness) * strength, strength);
    }`]];

  /* A phone can take the graphics away from a page it has put to sleep, so this can run again. */
  let u;
  function build() {
    const program = gl.createProgram();
    for (const [type, source] of SHADERS) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.MAX);         // where lines cross, the ink is no darker
    u = Object.fromEntries(['size', 'pin', 'scale', 'dpr', 'last', 'sweep', 'now', 'ink', 'dry', 'wet', 'hush', 'look']
      .map(name => [name, gl.getUniformLocation(program, name)]));
    gl.uniform3fv(u.look, LOOK.flat());
    for (const c of Object.values(cities)) c.vao = null;
  }

  const cities = {};
  build();
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { build(); wake(); });

  const calm = matchMedia('(prefers-reduced-motion: reduce)'), desk = matchMedia('(min-width: 45em)');
  let running = false, before = 0;

  /* Unpack a .bin: signed varints, each point a step from the one before. */
  function unpack(buffer) {
    const bytes = new Uint8Array(buffer);
    let i = 0;
    const next = () => {
      let v = 0, shift = 0, b;
      do { b = bytes[i++]; v |= (b & 127) << shift; shift += 7; } while (b & 128);
      return (v >>> 1) ^ -(v & 1);
    };
    const unit = next(), out = [];
    next();                         // metres a tick: only the order matters here
    let x = 0, y = 0, t = 0, last = 0;
    while (i < bytes.length) {
      const kind = next();
      for (let n = next(), k = 0; k < n; k++) {
        const px = x, py = y, pt = t;
        x += next(); y += next(); t += next();
        if (t > last) last = t;
        if (k) out.push(px, py, pt, x, y, t, kind, 0);
      }
    }
    return { unit, last, lines: new Int16Array(out) };
  }

  function ready(name) {
    return cities[name] ??= { time: 0, ink: 0, on: false, loaded: fetch(`cities/${name}.bin`)
      .then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))
      .then(buffer => Object.assign(cities[name], unpack(buffer)))
      .catch(() => { delete cities[name]; }) };     // so choosing it again tries again
  }

  function upload(c) {
    c.vao = gl.createVertexArray();
    gl.bindVertexArray(c.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, c.lines, gl.STATIC_DRAW);
    for (const [slot, n, offset] of [[0, 3, 0], [1, 3, 6], [2, 1, 12]]) {
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot, n, gl.SHORT, false, 16, offset);
      gl.vertexAttribDivisor(slot, 1);
    }
  }

  const rgb = (el, name) => getComputedStyle(el).getPropertyValue(name).trim().match(/\w\w/g).map(h => parseInt(h, 16) / 255);

  function frame(stamp) {
    const dt = Math.min(stamp - before, 48) / 1000;
    before = stamp;
    const dpr = Math.min(devicePixelRatio, 3), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);
    let busy = false;
    const sweep = calm.matches ? 0 : SPREAD;
    for (const c of Object.values(cities)) {
      if (!c.on && c.ink < .005) { c.ink = c.time = 0; continue; }
      if (!c.lines) continue;
      /* With Reduce Motion on, nothing sweeps: the whole map fades up, nearly dry, then steps back at half the pace. */
      c.time = calm.matches ? Math.max(c.time, DRY) + dt / 2 : c.time + dt;
      c.ink += ((c.on ? 1 : 0) - c.ink) * (1 - Math.exp(-dt * (!c.on ? 8 : calm.matches ? 5 : 14)));
      busy ||= !c.on || c.ink < .995 || c.time < sweep + DRY * 5;
      if (c.time <= 0) continue;
      const box = c.row.getBoundingClientRect(), wide = canvas.clientWidth;
      gl.uniform2f(u.size, w, h);
      gl.uniform2f(u.pin, (box.right - (desk.matches ? 0 : box.width * .3)) * dpr, (box.top + box.height / 2) * dpr);
      gl.uniform1f(u.scale, c.unit / REACH * Math.max(wide * .56, canvas.clientHeight * (desk.matches ? .8 : .62)) * dpr);
      gl.uniform1f(u.dpr, dpr);
      gl.uniform3f(u.hush, (box.left + box.width * .5) * dpr, box.right * dpr, desk.matches ? .4 : 1);    // quieter under the words
      gl.uniform1f(u.last, c.last);
      gl.uniform1f(u.sweep, sweep);
      gl.uniform1f(u.now, c.time);
      gl.uniform1f(u.ink, c.ink * (desk.matches ? 1 : .65));    // on a phone the words are on top of it
      gl.uniform3fv(u.dry, rgb(c.row, '--dry'));
      gl.uniform3fv(u.wet, rgb(c.row, '--wet'));
      if (c.vao) gl.bindVertexArray(c.vao);
      else upload(c);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, c.lines.length / 8);
    }
    if (busy) requestAnimationFrame(frame);
    else running = false;
  }

  function wake() {
    if (running) return;
    running = true;
    requestAnimationFrame(stamp => { before = stamp - 16; frame(stamp); });
  }

  /* Ink starts after `wait` seconds, when the highlighter gets to the end of the bar. */
  function show(row, wait) {
    for (const c of Object.values(cities)) c.on = false;
    const c = ready(row.dataset.city);
    c.on = true;
    c.row = row;
    if (!c.time) c.time = -wait;
    c.loaded.then(wake);
    wake();
  }

  function hide() {
    for (const c of Object.values(cities)) c.on = false;
    wake();
  }

  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', wake);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', wake);
  return { ready, show, hide };
})();
