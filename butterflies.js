/* Glowing butterflies for the dark page. One large one hovers near the title, small ones fly to the places marked [data-perch] and sit there. */
function butterflies(root, src, opt) {
  opt = opt || {}; var own = opt.own, gold = opt.gold, F = gold ? .5 : 1;   /* gold: tiny ones for the light pages, half-size picture */
  /* own: keep the butterflies inside root instead of the whole window */
  function rect(e) { var r = e.getBoundingClientRect(); if (!own) return r; var o = root.getBoundingClientRect(), k = o.width / root.offsetWidth || 1; return { left: (r.left - o.left) / k, right: (r.right - o.left) / k, top: (r.top - o.top) / k, bottom: (r.bottom - o.top) / k, width: r.width / k, height: r.height / k }; }
  function wide() { return own ? root.offsetWidth : window.innerWidth; }
  function tall() { return own ? root.offsetHeight : window.innerHeight; }
  var S = {"far": [0, 0, 144, 303, 501, 120], "fore": [0, 303, 228, 331, 569, 110], "hind": [0, 634, 367, 205, 591, 345], "body": [0, 839, 241, 224, 492, 333]};
  var H = { far: [580, 412], fore: [606, 422], hind: [610, 424], body: [606, 420] }, C = [640, 392], A = 41 * Math.PI / 180;
  var ax = Math.cos(A), ay = Math.sin(A), nx = ay, ny = -ax, TAU = Math.PI * 2;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.className = 'flight'; cv.setAttribute('aria-hidden', 'true'); root.appendChild(cv);
  var W = 0, Hh = 0, D = 1, im = new Image(), raf = 0, last = 0, list = [], motes = [], stopped = false;
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var halo = document.createElement('canvas'); halo.width = halo.height = 128;
  (function () { var h = halo.getContext('2d'), r = h.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,176,92,.34)'); r.addColorStop(.35, 'rgba(255,146,62,.13)'); r.addColorStop(1, 'rgba(255,130,40,0)'); h.fillStyle = r; h.fillRect(0, 0, 128, 128); })();
  function size() { D = Math.min(2, window.devicePixelRatio || 1); W = wide(); Hh = tall(); cv.width = Math.round(W * D); cv.height = Math.round(Hh * D); }
  function perch(n) {
    var e = root.querySelectorAll('[data-perch]')[n || 0]; if (!e) return null;
    var r = rect(e), p = e.dataset.perch.split(' ');
    return { x: r.left + r.width * p[0], y: r.top + r.height * p[1] };
  }
  function home() { return { x: W < 700 ? W * .7 : Math.min(W * .74, W - 260), y: (W < 700 ? 258 : Math.max(210, Math.min(300, W * .175))) - (own ? 0 : window.scrollY) }; }
  /* text and paper stay readable: wandering butterflies keep away from [data-quiet] */
  var quiet = [], quietAt = -1e9;
  function look(now) { if (now - quietAt < 250) return; quietAt = now; quiet = [].slice.call(root.querySelectorAll('[data-quiet]')).map(function (e) { var r = rect(e); return { l: r.left - 58, r: r.right + 58, t: r.top - 50, b: r.bottom + 50 }; }).filter(function (r) { return r.b > r.t + 101; }); }
  function inside(p) { return quiet.some(function (r) { return p.x > r.l && p.x < r.r && p.y > r.t && p.y < r.b; }); }
  function goal() { var p, i = 0, c = gold && Math.random() < .5 ? perch(0) : null; if (c && c.y > -80 && c.y < Hh + 80) return { x: c.x + rnd(-300, 380), y: c.y + rnd(-190, 130) }; do { p = { x: rnd(.03, .97) * W, y: rnd(.12, .94) * Hh }; } while (inside(p) && ++i < 24); return p; }
  function build() {
    var small = W < 700, n = gold ? (small ? 3 : 5) : small ? 1 : 2; list = [];
    if (!gold) list.push({ kind: 'hero', k: small ? .36 : .66, f: 0, w: .5, x: home().x, y: home().y, d: 1, r: 0, t: 0 });
    for (var i = 0; i < n; i++) { var p = goal(); list.push({ kind: 'free', k: gold ? rnd(.055, .085) : (small ? .75 : 1) * rnd(.12, .27), f: rnd(0, 6), w: rnd(1.15, 1.6), x: p.x, y: p.y, vx: 0, vy: 0, d: 1, r: 0, v: rnd(34, 58), go: goal(), sway: rnd(0, 6), t: 0 }); }
    root.querySelectorAll('[data-perch]').forEach(function (e, i) { list.push({ kind: 'keeper', n: i, k: gold ? (i ? .07 : .09) : (small ? .62 : 1) * [.17, .125, .15, .11, .18, .13, .145][i % 7], f: i, w: rnd(1.2, 1.6), late: gold ? 0 : 1 + i * 1.7, x: gold ? W * (.4 + .3 * i) : rnd(.1, .95) * W, y: gold ? -30 : rnd(.3, .95) * Hh, vx: 0, vy: 0, d: 1, r: 0, v: gold ? 90 : rnd(75, 110), sway: 1 + i, t: 0, rest: false }); });
    motes = []; if (gold) return; for (i = 0; i < (small ? 12 : 24); i++) motes.push({ x: Math.random(), y: Math.random(), r: rnd(.5, 1.5), p: rnd(0, 6), v: rnd(2, 6) });
  }
  function wing(n, s, sweep) {
    var i = S[n], h = H[n], a = ax * ax + s * nx * nx, b = ax * ay + s * nx * ny, d = ay * ay + s * ny * ny, q = sweep * (1 - s);
    g.save(); g.transform(a + q * nx * ax, b + q * nx * ay, b + q * ny * ax, d + q * ny * ay, h[0] - (a + q * nx * ax) * h[0] - (b + q * ny * ax) * h[1], h[1] - (b + q * nx * ay) * h[0] - (d + q * ny * ay) * h[1]);
    g.drawImage(im, i[0] * F, i[1] * F, i[2] * F, i[3] * F, i[4], i[5], i[2], i[3]); g.restore();
  }
  function draw(b) {
    var s = b.still ? .74 + .24 * Math.cos(b.f) : .25 + .75 * Math.cos(b.f), sh = b.still ? .8 + .18 * Math.cos(b.f - .3) : .44 + .56 * Math.cos(b.f - .4), sf = b.still ? s : .25 + .72 * Math.cos(b.f - .12);
    var R = 560 * b.k; if (!gold) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .75 + .25 * s; g.drawImage(halo, b.x - R / 2, b.y - R / 2, R, R); g.restore(); }
    g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.scale(b.d * b.k, b.k); g.translate(-C[0], -C[1]); g.globalAlpha = b.kind === 'free' ? .92 : 1;
    wing('far', sf, .15); wing('body', 1, 0); wing('hind', sh, .1); wing('fore', s, .22); g.restore();
  }
  function turn(b, want, dt) { if (b.d !== want && b.t > b.flipAt) { b.d = want; b.flipAt = b.t + 1.6; } if (b.flipAt === undefined) b.flipAt = 0; }
  function fly(b, to, dt) {
    var dx = to.x - b.x, dy = to.y - b.y, l = Math.hypot(dx, dy) || 1, v = b.v * Math.min(1, .25 + l / 130);
    var w = Math.sin(b.t * .9 + b.sway) * .75 + Math.sin(b.t * 2.1 + b.sway * 2) * .3; if (l < 90) w *= l / 90;
    var c = Math.cos(w), s = Math.sin(w), ux = (dx * c - dy * s) / l, uy = (dx * s + dy * c) / l;
    if (b.kind === 'free') quiet.forEach(function (r) {
      if (b.x < r.l || b.x > r.r || b.y < r.t || b.y > r.b) return;
      var o = [[b.x - r.l, -1, 0], [r.r - b.x, 1, 0], [b.y - r.t, 0, -1], [r.b - b.y, 0, 1]].filter(function (q) { return !(q[1] < 0 && r.l < 20) && !(q[1] > 0 && r.r > W - 20); }).sort(function (p, q) { return p[0] - q[0]; })[0];
      if (o) { var f = 1.1 + Math.min(1.4, o[0] / 60); ux += o[1] * f; uy += o[2] * f; b.push = 1; }
    });
    b.vx += (ux * v - b.vx) * Math.min(1, dt * 1.5); b.vy += (uy * v - b.vy) * Math.min(1, dt * 1.5);
    if (b.glide > 0) { b.glide -= dt; b.f += (Math.round(b.f / TAU) * TAU + .35 - b.f) * Math.min(1, dt * 5); b.vy += 7 * dt; }
    else { b.f += TAU * b.w * dt * (1 + .25 * Math.sin(b.t * .7 + b.sway)); if (l > 160 && Math.random() < dt * .16) b.glide = rnd(.5, 1.2); }
    b.x += b.vx * dt; b.y += b.vy * dt + (b.glide > 0 ? 0 : Math.sin(b.f) * 46 * b.k * dt * 3);
    if (Math.abs(b.vx) > 7) turn(b, b.vx > 0 ? -1 : 1, dt);
    b.r += (Math.max(-.5, Math.min(.5, b.vy / 95)) * -b.d * .8 - b.r) * Math.min(1, dt * 2); return l;
  }
  function step(b, dt) {
    b.t += dt;
    if (b.kind === 'hero') { var h = home(); b.f += TAU * b.w * dt * (1 + .35 * Math.sin(b.t * .31)); b.x = h.x + Math.sin(b.t * .23) * 34; b.y = h.y + Math.sin(b.t * .37) * 16 - Math.sin(b.f - .6) * 7; b.r = Math.sin(b.t * .29) * .07; return; }
    if (b.kind === 'free') { if (fly(b, b.go, dt) < 40 || b.t > (b.until || 0)) { b.go = goal(); b.until = b.t + rnd(12, 22); } return; }
    var p = perch(b.n), away = root.classList.contains('away');
    if (!p) { b.kind = 'free'; b.go = goal(); return; }
    /* now and then one leaves for a short flight, then comes back to its place */
    if (b.rest && b.t > b.leave) { b.rest = false; b.late = b.t + rnd(4, 9); b.go = null; }
    if (away || b.t < b.late) { b.still = false; b.rest = false; if (!b.go || fly(b, b.go, dt) < 40) b.go = goal(); return; }
    b.go = null; var at = { x: p.x, y: p.y - (gold ? 26 : 74) * b.k };
    if (b.rest) { b.x = at.x; b.y = at.y; b.still = true; b.f += dt * (.7 + .12 * (b.n % 4)); b.r += (.04 - b.r) * dt * 3; }
    else { b.still = false; if (fly(b, at, dt) < 4) { b.rest = true; b.f = 0; b.leave = b.t + rnd(14, 46); } }
  }
  function frame(now) {
    if (stopped) return; if (!cv.isConnected) { stopped = true; return; }
    raf = requestAnimationFrame(frame); var dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    if (calm.matches && now > 4000 && last - (frame.done || 0) < 400) return; frame.done = now;
    if (W !== wide() || Hh !== tall()) size();
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, Hh);
    look(now);
    motes.forEach(function (m) { if (!calm.matches) m.y -= m.v * dt / Hh; if (m.y < -.02) { m.y = 1.02; m.x = Math.random(); } g.globalAlpha = .1 + .22 * (1 + Math.sin(now / 1400 + m.p)) / 2; g.fillStyle = '#FFC98A'; g.beginPath(); g.arc((m.x + Math.sin(now / 5200 + m.p) * .008) * W, m.y * Hh, m.r, 0, TAU); g.fill(); }); g.globalAlpha = 1;
    list.forEach(function (b) { if (calm.matches) { if (b.kind === 'keeper') { var p = perch(b.n); if (p) { b.x = p.x; b.y = p.y; b.still = true; } } if (b.kind === 'hero') { b.x = home().x; b.y = home().y; } } else step(b, dt); draw(b); });
  }
  im.onload = function () { size(); look(0); build(); raf = requestAnimationFrame(frame); };
  im.src = src; return { list: function () { return list; } };
}

(function () { var p = document.querySelector('.page'), light = p.classList.contains('gold'); butterflies(p, '' + (light ? 'butterfly-gold.webp' : 'butterfly.webp'), { gold: light }); })();
