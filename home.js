/* The landing page: leaves that regroup into research areas, and a small bird. */
(function () {
var root = document.querySelector('.home'); if (!root) return;
var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
var home = {
  SL: [[33.6,92.0,107,0.74,1],[28.4,91.0,169,0.86,-1],[22.6,84.33,75,0.74,1],[16.6,82.0,193,0.64,1],[12.2,73.67,128,0.64,1],[56.2,84.0,122,1,-1],[50.58,82.68,174,0.74,-1],[45.23,76.73,90,0.95,-1],[40.14,73.06,163,1,1],[35.16,69.28,77,1,-1],[32.0,63.0,197,0.86,-1],[69.4,71.33,143,1,1],[65.17,65.31,184,1,-1],[60.16,63.1,81,0.74,1],[55.65,57.65,186,0.64,1],[51.44,51.36,95,0.86,1],[88.4,60.67,141,0.64,-1],[83.59,54.53,167,0.64,-1],[77.88,50.49,103,0.86,-1],[73.7,43.48,176,0.64,1],[42.4,9.0,68,0.86,-1],[39.89,15.45,128,0.64,-1],[35.59,19.75,45,1,-1],[32.92,26.46,102,0.64,1],[26.4,36.9,-84,0.95,1],[67.4,2.0,65,1,-1],[62.0,11.56,138,0.64,-1],[57.47,24.02,55,0.74,-1],[96.0,20.0,116,0.86,-1],[86.91,24.27,154,0.95,1]],
  TWIGS: [[56.6,33.49,-10],[64.4,32.49,6],[76.33,26.13,-2],[63.7,10.11,-14],[75.48,44.49,16],[81.79,54.04,5],[38.22,72.06,10],[47.35,79.53,18],[56.58,59.16,20],[33.86,21.48,-18]],
  BIRD: 0.36,    /* size of the bird */
  found: false,
  fly(wasFound) {
    if (calm.matches) return;
    this.leaves.forEach((el, i) => {
      if (!el.animate) return;
      const a = this.SL[+el.dataset[wasFound ? 'f' : 's']], b = this.SL[+el.dataset[wasFound ? 's' : 'f']];
      const dx = a[0] - b[0], dy = (a[1] - b[1]) * 0.6;
      const rnd = (k) => { const v = Math.sin((i + 1) * 12.9898 * k) * 43758.5453; return v - Math.floor(v); };
      const lift = 2.4 + rnd(1) * 2.6, carry = 1.4 + rnd(2) * 1.6, rock = 12, wob = 0.9, cyc = 2, flip = 0.3;
      const dr = ((b[2] - a[2] + 540) % 360) - 180;
      const N = 16, frames = [];
      for (let k = 0; k <= N; k++) {
        const u = k / N, e = u * u * u * (u * (6 * u - 15) + 10);
        const arc = Math.sin(Math.PI * u), w = Math.sin(2 * Math.PI * cyc * u) * arc;
        const x = dx * (1 - e) + carry * arc + wob * w;
        const y = dy * (1 - e) - lift * Math.pow(arc, 1.3) + wob * 0.5 * Math.cos(2 * Math.PI * cyc * u) * arc;
        const rot = a[2] + dr * e + rock * w;
        const sx = 1 - flip * Math.pow(Math.sin(Math.PI * (cyc + 0.5) * u), 2) * arc;
        frames.push({ transform: 'translate(calc(-50% + ' + x.toFixed(2) + 'cqw), calc(-100% + ' + y.toFixed(2) + 'cqw)) rotate(' + rot.toFixed(1) + 'deg) scaleX(' + sx.toFixed(3) + ')' });
      }
      el.animate(frames, { duration: 8600 + rnd(4) * 1800, delay: a[0] * 34 + rnd(5) * 700, easing: 'linear', fill: 'backwards' });
    });
  },
  place() {
    this.leaves.forEach((el) => {
      const s = this.SL[+el.dataset[this.found ? 'f' : 's']];
      el.style.left = s[0] + '%'; el.style.top = s[1] + '%';
      el.style.transform = 'translate(-50%, -100%) rotate(' + s[2] + 'deg)';
      el.querySelector('.fl').style.transform = 'scale(' + s[4] + ', ' + s[3] + ')';
      el.querySelector('.tip').style.transform = 'translate(-50%, -50%) rotate(' + (-s[2]) + 'deg)';
    });
  },
  toggle() {
    const was = this.found; this.found = !was; this.shoo();
    root.classList.toggle('found', this.found); root.classList.toggle('plain', !this.found);
    this.btn.setAttribute('aria-pressed', this.found ? 'true' : 'false');
    root.querySelectorAll('[data-when]').forEach((el) => { el.hidden = (el.dataset.when === 'found') !== this.found; });
    this.place(); this.fly(was);
  },
  spot(id) {
    const art = this.bArt, w = art.clientWidth;
    if (typeof id === 'number') { const t = this.TWIGS[id]; return { x: t[0] / 100 * w, y: t[1] / 100 * w * 0.6, a: t[2], twig: true }; }
    const h = this.bName, n = h.firstChild, i = n.textContent.toLowerCase().indexOf(id), r = document.createRange();
    r.setStart(n, i); r.setEnd(n, i + 1);
    const q = r.getBoundingClientRect(), o = art.getBoundingClientRect(), fs = parseFloat(getComputedStyle(h).fontSize);
    return { x: q.left + q.width / 2 - o.left, y: q.top + (q.height - 1.17 * fs) / 2 + 0.22 * fs - o.top, a: 0, twig: false };
  },
  nextStop() {
    const k = this.bStep++;
    const twig = () => { let j; do { j = Math.floor(Math.random() * this.TWIGS.length); } while (j === this.bAt); return j; };
    return [['z', 14], ['e', 9], [twig(), 7], [twig(), 6]][k % 4];
  },
  flyTo(id, stay, now) {
    const b = this.bird, to = this.spot(id), up = 46 * b.k;
    if (b.mode === 'perch') this.rustle(b);
    const from = { x: b.x, y: b.mode === 'perch' ? b.y - up : b.y }, end = { x: to.x, y: to.y - up };
    const dx = end.x - from.x, dy = end.y - from.y, d = Math.hypot(dx, dy), lift = 16 + Math.min(70, d * 0.13);
    b.path = [from, { x: from.x + dx * 0.22, y: from.y + dy * 0.1 - lift }, { x: end.x - dx * 0.24, y: end.y - dy * 0.12 - lift * 0.75 }, end];
    b.mode = 'fly'; b.t0 = now; b.dur = Math.max(1, d / 215 + 0.45); b.to = to; b.stay = stay; b.dir = Math.abs(dx) > 6 ? Math.sign(dx) : b.dir; this.bAt = id;
  },
  rustle(p) {
    if (typeof this.bAt !== 'number' || performance.now() < (this.leavesBusy || 0)) return;
    const w = this.bArt.clientWidth;
    this.bArt.querySelectorAll('.leaf').forEach((el) => {
      const d = Math.hypot(parseFloat(el.style.left) / 100 * w - p.x, parseFloat(el.style.top) / 100 * w * 0.6 - p.y);
      if (d > w * 0.11 || !el.animate) return;
      const g = 9 * (1 - d / (w * 0.13));
      el.animate([0, g, -g * 0.7, g * 0.4, -g * 0.2, 0].map((v) => ({ transform: 'rotate(' + v.toFixed(1) + 'deg)' })), { duration: 2100, easing: 'ease-in-out', composite: 'add' });
    });
  },
  shoo() { const b = this.bird; this.leavesBusy = performance.now() + 13000; if (b && !(b.mode === 'perch' && typeof this.bAt !== 'number') && !(b.mode === 'fly' && typeof this.bAt !== 'number')) { this.bStep = 1; this.flyTo('z', 15, performance.now()); } },
  startBird(root) {
    const el = root.querySelector('.bird'); this.bArt = root.querySelector('.art'); this.bName = root.querySelector('h1');
    if (!el) return;
    const b = this.bird = { mode: 'wait', x: 0, y: 0, dir: 1, k: 0.36, f: 0, nf: 0 }; this.bStep = 0; this.bAt = null;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)'), t0 = performance.now(); let clock = 0, last = t0;
    const draw = (x, y, rot, f, sy) => {
      el.style.backgroundPosition = (-(f % 4) * 225) + 'px ' + (-Math.floor(f / 4) * 210) + 'px';
      el.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) scale(' + (b.dir * b.k).toFixed(3) + ',' + (b.k * sy).toFixed(3) + ') rotate(' + rot.toFixed(1) + 'deg)';
      el.style.visibility = 'visible';
    };
    const tick = (now) => {
      this.braf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      b.k = this.BIRD * (this.bArt.clientWidth < 520 ? 0.85 : 1);
      if (still.matches) { const s = this.spot('z'); b.dir = -1; draw(s.x, s.y, 0, 0, 1); return; }
      if (b.mode === 'wait') {
        if (now - t0 < 900) return;
        b.x = this.bArt.clientWidth * 0.2; b.y = this.bArt.getBoundingClientRect().top * -1 - 40; const n = this.nextStop(); this.flyTo(n[0], n[1], now);
      }
      if (b.mode === 'fly') {
        const u = Math.min(1, (now - b.t0) / 1000 / b.dur), e = u * u * (3 - 2 * u), v = 1 - e, p = b.path;
        const to = this.spot(this.bAt), sx = to.x - p[3].x, sy = to.y - 46 * b.k - p[3].y; p[3].x += sx; p[3].y += sy; p[2].x += sx; p[2].y += sy; b.to = to;
        const q = (c) => v * v * v * p[0][c] + 3 * v * v * e * p[1][c] + 3 * v * e * e * p[2][c] + e * e * e * p[3][c];
        const nx = q('x'), beat = ((now - b.t0) / 1000) % 1.3, mid = u > 0.16 && u < 0.8, rest = mid && b.dur > 1.8 && beat > 0.92;
        const ny = q('y') - (mid ? Math.sin(beat / 1.3 * 2 * Math.PI) * 5 * Math.sin(Math.PI * u) : 0);
        const ang = Math.atan2(ny - b.y, Math.abs(nx - b.x) + 0.6) * 57.3; b.rot = (b.rot || 0) + (Math.max(-26, Math.min(20, ang * 0.7)) - (u > 0.84 ? 22 : 0) - (b.rot || 0)) * Math.min(1, dt * 9);
        b.x = nx; b.y = ny; clock += dt * (u < 0.2 || u > 0.8 ? 5.6 : 4.4);
        const f = u > 0.84 ? 12 + (Math.floor(clock * 3) % 2) : rest ? 9 : 4 + (Math.floor(clock * 8) % 8);
        draw(b.x, b.y, b.rot, f, 1);
        if (u >= 1) { b.mode = 'perch'; b.t0 = now; b.rot = 0; b.f = 0; b.nf = now + 900; b.x = b.to.x; b.y = b.to.y; this.rustle(b); }
        return;
      }
      const s = this.spot(this.bAt), t = (now - b.t0) / 1000; b.x = s.x; b.y = s.y;
      if (now > b.nf) {
        const r = Math.random();
        if (b.f !== 0 && b.f !== 1 && b.f !== 14) { b.f = 0; b.nf = now + 1200 + r * 1800; }
        else if (r < 0.34) { b.f = b.f === 0 ? 1 : 0; b.nf = now + 1100 + Math.random() * 2400; }
        else if (r < 0.52) { b.f = 14; b.nf = now + 1400 + Math.random() * 1500; }
        else if (r < 0.68) { b.f = 3; b.nf = now + 190; }
        else if (r < 0.84) { b.f = 2; b.nf = now + 620; }
        else { b.dir = -b.dir; b.hop = now; b.f = 0; b.nf = now + 1600; }
      }
      const h = b.hop ? Math.min(1, (now - b.hop) / 230) : 1, bob = Math.exp(-5 * t) * Math.cos(t * 17) * 2.6;
      draw(b.x, b.y + bob - Math.sin(Math.PI * h) * 6, s.a * b.dir * 0.6, b.f, 1 + 0.007 * Math.sin(now / 420));
      if (t > b.stay) { const n = this.nextStop(); this.flyTo(n[0], n[1], now); }
    };
    this.braf = requestAnimationFrame(tick);
  },
  start() {
    this.leaves = [].slice.call(root.querySelectorAll('.leaf')); this.btn = root.querySelector('.find');
    this.btn.addEventListener('click', () => this.toggle());
    /* on a touch screen the first touch shows the keyword, the second opens its papers */
    let near = null;
    const forget = () => { if (near) near.classList.remove('near'); near = null; };
    root.addEventListener('click', (e) => {
      const l = e.target.closest ? e.target.closest('.leaf') : null;
      if (!window.matchMedia('(hover: none)').matches || (l && l === near)) return;
      forget(); if (l) { e.preventDefault(); near = l; l.classList.add('near'); }
    });
    const go = () => this.startBird(root);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
  }
};
home.start();
})();
