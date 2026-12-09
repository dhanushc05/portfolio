/* 3D effects: star field, rotating bar chart, card tilt. No libraries needed. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const color = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

  // Size a canvas sharply for the screen; returns its drawing context and size
  function fit(cv) {
    const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) {
      cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    }
    const g = cv.getContext('2d');
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, w, h);
    return [g, w, h];
  }

  /* ---------- 1) 3D particle field behind the page ---------- */
  const sky = document.createElement('canvas');
  sky.className = 'sky';
  sky.setAttribute('aria-hidden', 'true');
  document.body.prepend(sky);
  const dots = Array.from({ length: innerWidth < 700 ? 70 : 160 }, () => ({
    x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random(), c: Math.random() * 3 | 0
  }));
  let mx = 0, my = 0;
  addEventListener('pointermove', e => {
    mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5;
  }, { passive: true });

  function drawSky(dt) {
    const [g, w, h] = fit(sky);
    const cols = [color('--accent'), color('--accent2'), color('--accent3')];
    const pts = dots.map(p => {
      p.z -= dt * .04; if (p.z <= 0) p.z += 1;      // fly towards the viewer
      const s = 1 / (p.z + .35);
      return { x: w / 2 + (p.x - mx * .3) * w * .45 * s, y: h / 2 + (p.y - my * .3) * h * .45 * s,
               s, a: Math.min(1, (1 - p.z) * 3) * .65, c: cols[p.c] };
    });
    g.lineWidth = 1;
    pts.forEach((a, i) => {
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 110) {
          g.globalAlpha = (1 - d / 110) * Math.min(a.a, b.a) * .4;
          g.strokeStyle = a.c;
          g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
        }
      }
      g.globalAlpha = a.a; g.fillStyle = a.c;
      g.beginPath(); g.arc(a.x, a.y, a.s * 1.1, 0, 7); g.fill();
    });
    g.globalAlpha = 1;
  }

  /* ---------- 2) Rotating 3D bar chart in the hero ---------- */
  const old = document.querySelector('.dash .bars');
  let chart = null, angle = -.6, drag = null, t = 0;
  if (old) {
    chart = document.createElement('canvas');
    chart.className = 'chart3d';
    old.replaceWith(chart);
    chart.addEventListener('pointerdown', e => { drag = e.clientX; chart.setPointerCapture(e.pointerId); });
    chart.addEventListener('pointermove', e => {
      if (drag === null) return;
      angle += (e.clientX - drag) * .01; drag = e.clientX;
      if (still) drawChart();
    });
    ['pointerup', 'pointercancel'].forEach(n => chart.addEventListener(n, () => { drag = null; }));
  }
  const heights = [[.4, .65, .5, .85, .7, .95], [.3, .45, .6, .5, .75, .6], [.2, .35, .3, .55, .45, .7]];
  const born = performance.now();

  function drawChart() {
    if (!chart) return;
    const [g, w, h] = fit(chart);
    const cols = [color('--accent3'), color('--accent'), color('--accent2')];
    const a = angle + (still ? 0 : Math.sin(t * .5) * .35), tilt = .5;
    const scale = Math.min(w / 7.6, h / 5.2);
    const project = (x, y, z) => {
      const rx = x * Math.cos(a) - z * Math.sin(a), rz = x * Math.sin(a) + z * Math.cos(a);
      const up = y * Math.cos(tilt) + rz * Math.sin(tilt), depth = rz * Math.cos(tilt) - y * Math.sin(tilt);
      const p = 12 / (12 + depth);
      return [w / 2 + rx * scale * p, h * .68 - up * scale * p, depth];
    };
    const face = (pts, fill, shade) => {
      g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
      g.fillStyle = fill; g.fill();
      if (shade) { g.fillStyle = `rgba(0,0,0,${shade})`; g.fill(); }
    };
    // floor grid
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1;
    const line = (p, q) => { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); };
    for (let i = -3; i <= 3; i++) line(project(i, 0, -1.7), project(i, 0, 1.7));
    for (let i = -1.5; i <= 1.5; i++) line(project(-3.1, 0, i), project(3.1, 0, i));

    const grow = still ? 1 : Math.min(1, (performance.now() - born) / 1400);
    const bars = [];
    heights.forEach((row, r) => row.forEach((v, c) => {
      const x = c - 2.5, z = (r - 1) * .95;
      const wave = still ? 0 : Math.sin(t * 1.6 + c * .8 + r) * .07;
      bars.push({ x, z, y: (v + wave) * 2.6 * (1 - Math.pow(1 - grow, 3)), c: cols[r], d: project(x, 0, z)[2] });
    }));
    bars.sort((p, q) => q.d - p.d).forEach(b => {   // far bars first
      const s = .28, base = [[-s, -s], [s, -s], [s, s], [-s, s]];
      const lo = base.map(([dx, dz]) => project(b.x + dx, 0, b.z + dz));
      const hi = base.map(([dx, dz]) => project(b.x + dx, b.y, b.z + dz));
      const sides = [0, 1, 2, 3].map(i => {
        const j = (i + 1) % 4;
        return { q: [lo[i], lo[j], hi[j], hi[i]], d: lo[i][2] + lo[j][2], i };
      }).sort((p, q) => q.d - p.d);
      sides.forEach(f => face(f.q, b.c, f.i % 2 ? .45 : .22));
      face(hi, b.c, 0);
    });
  }

  /* ---------- 3) 3D tilt on cards (project cards are handled in script.js) ---------- */
  if (matchMedia('(hover: hover)').matches && !still) {
    document.querySelectorAll('.card:not(.project), .dash').forEach(el => {
      el.addEventListener('pointermove', e => {
        if (drag !== null) return;
        const b = el.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
        el.style.transform = `perspective(800px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- Animation loop ---------- */
  if (still) {
    const once = () => { drawSky(0); drawChart(); };
    once();
    addEventListener('resize', once);
    addEventListener('click', () => requestAnimationFrame(once));   // redraw after theme change
    return;
  }
  let last = performance.now();
  requestAnimationFrame(function loop(now) {
    const dt = Math.min((now - last) / 1000, .05); last = now; t += dt;
    drawSky(dt);
    if (chart && chart.getBoundingClientRect().bottom > 0) drawChart();
    requestAnimationFrame(loop);
  });
})();
