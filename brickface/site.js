/* Brickface helpers: draws made up portraits, turns them into a 48 x 48 grid
   of the five brick colours, and paints studs. No photos of real people are used. */
const BF = (() => {
  const PAL = [[5,19,29],[108,110,104],[160,165,169],[242,205,55],[255,255,255]];
  const NAMES = ['black','dark grey','light grey','yellow','white'];
  const TONES = [0, .36, .64, .82, 1];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shade = (c, f) => c.map(v => Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f)));
  const css = a => `rgb(${a[0]},${a[1]},${a[2]})`;

  function ell(ctx, x, y, rx, ry, fill, rot = 0) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
  }
  function skinFill(ctx, x, y, r, skin) {
    const g = ctx.createRadialGradient(x - r * .25, y - r * .2, r * .1, x, y, r * 1.1);
    g.addColorStop(0, css(skin)); g.addColorStop(.7, css(skin)); g.addColorStop(1, css(shade(skin, -.16)));
    return g;
  }
  /* One person, face centred on (0,0), face about 50 units across. */
  function person(ctx, o) {
    const skin = o.skin || [252,228,210], hair = o.hair || [245,195,50];
    if (o.style === 'long') ell(ctx, 0, 14, 33, 44, css(shade(hair, -.08)));
    ell(ctx, 0, 62, 44, 26, css(o.shirt || [70,70,82]));
    if (o.collar) ell(ctx, 0, 40, 13, 8, css(o.collar));
    ctx.fillStyle = css(shade(skin, -.12)); ctx.fillRect(-9, 22, 18, 16);
    if (o.style === 'curly') {
      for (let a = 0; a < 15; a++) { const t = Math.PI * (0.92 + a / 14 * 1.16); ell(ctx, Math.cos(t) * 25, -2 + Math.sin(t) * 27, 9, 9, css(a % 2 ? hair : shade(hair, -.12))); }
    } else ell(ctx, 0, -8, 30, 30, css(hair));
    ell(ctx, -25, 4, 4, 7, css(shade(skin, -.1))); ell(ctx, 25, 4, 4, 7, css(shade(skin, -.1)));
    ctx.beginPath(); ctx.ellipse(0, 3, 24, 28, 0, 0, Math.PI * 2); ctx.fillStyle = skinFill(ctx, 0, 3, 26, skin); ctx.fill();
    if (o.style !== 'curly' && o.style !== 'bald') {
      ell(ctx, -6, -21, 24, 10, css(hair), -.18);
      if (o.style === 'long') { ell(ctx, -24, 10, 6, 26, css(hair)); ell(ctx, 24, 10, 6, 26, css(hair)); }
    }
    const brow = o.brow || [120,85,45];
    ctx.strokeStyle = css(brow); ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-15, -8); ctx.quadraticCurveTo(-10, -11, -5, -8); ctx.moveTo(5, -8); ctx.quadraticCurveTo(10, -11, 15, -8); ctx.stroke();
    ell(ctx, -10, 2, 5, 6, '#1e1818'); ell(ctx, 10, 2, 5, 6, '#1e1818');
    ell(ctx, -8.6, .4, 1.5, 1.5, '#fff'); ell(ctx, 11.4, .4, 1.5, 1.5, '#fff');
    if (o.glasses) {
      ctx.strokeStyle = '#141418'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(-10, 2, 8.5, 0, 7); ctx.moveTo(18.5, 2); ctx.arc(10, 2, 8.5, 0, 7); ctx.moveTo(-1.5, 1); ctx.lineTo(1.5, 1); ctx.stroke();
    }
    ell(ctx, 0, 10, 3, 2.4, css(shade(skin, -.2)));
    ctx.beginPath(); ctx.moveTo(-13, 14); ctx.quadraticCurveTo(0, 32, 13, 14); ctx.quadraticCurveTo(0, 18, -13, 14); ctx.fillStyle = '#3c1418'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-8, 16.6); ctx.quadraticCurveTo(0, 19.6, 8, 16.6); ctx.lineTo(7, 18.6); ctx.quadraticCurveTo(0, 21, -7, 18.6); ctx.fillStyle = '#fff'; ctx.fill();
  }
  function bg(ctx, a, b) { const g = ctx.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, css(a)); g.addColorStop(1, css(b)); ctx.fillStyle = g; ctx.fillRect(0, 0, 100, 100); }

  const SUBJECTS = {
    kid(ctx) { bg(ctx, [140,180,228], [96,146,206]); ctx.translate(50, 56); ctx.scale(1.28, 1.28); person(ctx, { style: 'short' }); },
    gran(ctx) { bg(ctx, [70,88,118], [58,72,100]); ctx.translate(50, 48); ctx.scale(1.05, 1.05);
      person(ctx, { style: 'curly', hair: [196,196,200], brow: [140,140,140], glasses: true, shirt: [224,172,52], collar: [255,255,255] }); },
    couple(ctx) { bg(ctx, [236,238,242], [214,220,228]);
      ctx.save(); ctx.translate(28, 48); ctx.scale(.8, .8); person(ctx, { style: 'short', hair: [52,38,32], brow: [40,30,25], shirt: [60,64,74] }); ctx.restore();
      ctx.save(); ctx.translate(72, 52); ctx.scale(.8, .8); person(ctx, { style: 'long', hair: [240,192,64], shirt: [230,182,60] }); ctx.restore(); },
    dog(ctx) { bg(ctx, [150,172,196], [120,144,172]); ctx.translate(50, 52);
      const fur = [226,172,88], ear = [112,76,46];
      ell(ctx, 0, 50, 34, 22, css(fur));
      ell(ctx, -26, -2, 11, 25, css(ear), .35); ell(ctx, 26, -2, 11, 25, css(ear), -.35);
      ell(ctx, 0, 0, 26, 30, css(fur));
      ell(ctx, 0, -10, 4, 14, '#fff8ec');
      ell(ctx, 0, 16, 16, 13, '#fbf3e6');
      ell(ctx, -11, -4, 4, 4.5, '#161214'); ell(ctx, 11, -4, 4, 4.5, '#161214');
      ell(ctx, -9.8, -5.4, 1.4, 1.4, '#fff'); ell(ctx, 12.2, -5.4, 1.4, 1.4, '#fff');
      ell(ctx, 0, 9, 6.5, 4.6, '#121014');
      ctx.strokeStyle = '#121014'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, 18); ctx.moveTo(-8, 19); ctx.quadraticCurveTo(0, 25, 8, 19); ctx.stroke();
      ctx.fillStyle = '#2b2b33'; ctx.fillRect(-24, 33, 48, 6); ell(ctx, 0, 42, 4, 4, css([240,200,60])); },
    cat(ctx) { bg(ctx, [248,244,236], [236,230,220]); ctx.translate(50, 56);
      const fur = '#2a2a30';
      ell(ctx, 0, 46, 36, 26, fur);
      ctx.fillStyle = fur; ctx.beginPath(); ctx.moveTo(-28, -10); ctx.lineTo(-24, -40); ctx.lineTo(-6, -24); ctx.moveTo(28, -10); ctx.lineTo(24, -40); ctx.lineTo(6, -24); ctx.fill();
      ell(ctx, 0, -2, 29, 25, fur);
      ell(ctx, -11, -4, 6.5, 5.5, css([214,204,48])); ell(ctx, 11, -4, 6.5, 5.5, css([214,204,48]));
      ell(ctx, -11, -4, 1.8, 5, '#000'); ell(ctx, 11, -4, 1.8, 5, '#000');
      ell(ctx, 0, 6, 3, 2.2, '#c8a0a0');
      ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = 1.6; ctx.beginPath();
      [[-6, 9, -26, 6], [-6, 11, -25, 14], [6, 9, 26, 6], [6, 11, 25, 14]].forEach(l => { ctx.moveTo(l[0], l[1]); ctx.lineTo(l[2], l[3]); }); ctx.stroke(); }
  };

  /* Draw the made up picture, natural colours, into a square of side S. */
  function paint(ctx, S, kind) { ctx.save(); ctx.scale(S / 100, S / 100); SUBJECTS[kind](ctx); ctx.restore(); }

  function quant(r, g, b) {
    const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    if (r - b > 95 && g > 120 && l > .5) return 3;
    let best = 0, bd = 9; [0, 1, 2, 4].forEach(i => { const d = Math.abs(l - TONES[i]); if (d < bd) { bd = d; best = i; } });
    return best;
  }
  const cache = {};
  /* Average the picture down to n x n, optionally keeping natural colours. */
  function sample(kind, n = 48, natural = false) {
    const key = kind + n + natural; if (cache[key]) return cache[key];
    const k = 4, S = n * k, c = document.createElement('canvas'); c.width = c.height = S;
    const x = c.getContext('2d'); paint(x, S, kind);
    const d = x.getImageData(0, 0, S, S).data, out = [];
    for (let y = 0; y < n; y++) for (let X = 0; X < n; X++) {
      let r = 0, g = 0, b = 0;
      for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const p = ((y * k + j) * S + X * k + i) * 4; r += d[p]; g += d[p + 1]; b += d[p + 2]; }
      r /= k * k; g /= k * k; b /= k * k;
      out.push(natural ? [r, g, b] : quant(r, g, b));
    }
    return (cache[key] = out);
  }
  const grid = kind => sample(kind, 48, false);

  /* One plate with its stud, like the app's StudPainter. */
  function stud(ctx, x, y, w, c, flat) {
    const col = PAL[c]; ctx.fillStyle = css(col); ctx.fillRect(x, y, w + .5, w + .5);
    if (flat) return;
    if (w >= 6) {
      const e = Math.max(.5, w * .05);
      ctx.fillStyle = css(shade(col, -.28)); ctx.fillRect(x, y + w - e, w, e); ctx.fillRect(x + w - e, y, e, w);
      ctx.fillStyle = css(shade(col, .18)); ctx.fillRect(x, y, w, e); ctx.fillRect(x, y, e, w);
    }
    const r = w * .32, cx = x + w / 2, cy = y + w / 2;
    ell(ctx, cx + w * .05, cy + w * .07, r, r, css(shade(col, -.35)));
    if (w >= 10) {
      const g = ctx.createRadialGradient(cx - r * .4, cy - r * .4, r * .1, cx - r * .4, cy - r * .4, r * 1.2);
      g.addColorStop(0, css(shade(col, .3))); g.addColorStop(1, css(shade(col, -.06)));
      ell(ctx, cx, cy, r, r, g);
    } else ell(ctx, cx, cy, r, r, css(shade(col, .08)));
  }
  /* Size a canvas to its CSS box at device resolution and return the context and CSS size. */
  function fit(cv) {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), w = Math.max(10, r.width), h = Math.max(10, r.height || r.width);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return { ctx, w, h };
  }
  /* Paint a grid (array of colour numbers, n wide) to fill a canvas. */
  function draw(cv, g, n, opt = {}) {
    const { ctx, w } = fit(cv), cell = w / n;
    for (let y = 0; y < g.length / n; y++) for (let x = 0; x < n; x++) stud(ctx, x * cell, y * cell, cell, g[y * n + x], opt.flat);
    return { ctx, cell };
  }
  function section(g, sx, sy) { const out = []; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) out.push(g[(sy * 16 + y) * 48 + sx * 16 + x]); return out; }
  function runs(row) { const out = []; row.forEach(c => { const l = out[out.length - 1]; if (l && l.c === c) l.n++; else out.push({ c, n: 1 }); }); return out; }
  const words = row => runs(row).map(r => `${r.n} ${NAMES[r.c]}`).join(', ');
  function counts(g) { const n = [0, 0, 0, 0, 0]; g.forEach(c => n[c]++); return n; }
  const commas = v => v.toLocaleString('en-GB');
  /* Little burst of brick confetti over an element. */
  function confetti(host) {
    if (reduce) return;
    for (let i = 0; i < 28; i++) {
      const s = document.createElement('i'); s.className = 'bit';
      const c = PAL[[3, 4, 3, 2, 0][i % 5]];
      s.style.cssText = `position:absolute;left:50%;top:40%;width:12px;height:12px;border-radius:3px;background:${css(c)};box-shadow:inset 0 -2px 0 #0003;pointer-events:none;z-index:5`;
      host.appendChild(s);
      const a = Math.random() * Math.PI * 2, d = 80 + Math.random() * 140;
      s.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 60}px) rotate(${Math.random() * 360}deg)`, opacity: 0 }], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => s.remove();
    }
  }
  return { PAL, NAMES, reduce, css, shade, paint, sample, grid, stud, fit, draw, section, runs, words, counts, commas, confetti };
})();

/* The page: paints the drawn portraits, the colour bars and the Row by Row strip. */
(() => {
  const $ = id => document.getElementById(id);

  /* Colour bars and piece counts under each gift idea. */
  document.querySelectorAll('[data-bar]').forEach(bar => {
    const n = BF.counts(BF.grid(bar.dataset.bar));
    bar.innerHTML = n.map((v, i) => `<i style="width:${v / 23.04}%;background:${BF.css(BF.PAL[i])}"></i>`).join('');
    const top = n.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0])[0];
    const meta = bar.nextElementSibling;
    if (meta) meta.textContent = `2,304 pieces. Mostly ${BF.NAMES[top[1]]} (${BF.commas(top[0])}).`;
  });

  /* Row by Row strip: section B2 of the drawn gran filling up a row at a time. */
  const strip = $('strip');
  const sec = BF.section(BF.grid('gran'), 1, 1);
  if (strip) {
    strip.innerHTML = [3, 6, 9, 12, 16].map(r => r < 16
      ? `<li class="cell"><canvas data-upto="${r}" aria-hidden="true"></canvas><b>Row ${r}</b><span>${BF.words(sec.slice((r - 1) * 16, r * 16))}</span></li>`
      : `<li class="cell done"><canvas data-upto="16" aria-hidden="true"></canvas><b>Section done!</b><span>256 studs placed. Time to celebrate, then on to the next one.</span></li>`).join('');
  }
  function paintStrip() {
    if (!strip) return;
    strip.querySelectorAll('canvas').forEach(c => {
      const up = +c.dataset.upto, { ctx, w } = BF.fit(c), cell = w / 16;
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        if (y < up) BF.stud(ctx, x * cell, y * cell, cell, sec[y * 16 + x]);
        else {
          ctx.fillStyle = '#f1ece2'; ctx.fillRect(x * cell, y * cell, cell + .5, cell + .5);
          ctx.fillStyle = '#e2dacb'; ctx.beginPath(); ctx.arc(x * cell + cell / 2, y * cell + cell / 2, cell * .3, 0, 7); ctx.fill();
        }
      }
      if (up < 16) {
        ctx.fillStyle = '#ffffff70'; ctx.fillRect(0, 0, w, (up - 1) * cell);
        ctx.strokeStyle = '#f2cd37'; ctx.lineWidth = 3; ctx.strokeRect(1.5, (up - 1) * cell + 1, w - 3, cell - 2);
      }
    });
  }
  function paintAll() {
    document.querySelectorAll('canvas[data-kind]').forEach(c => BF.draw(c, BF.grid(c.dataset.kind), 48));
    paintStrip();
  }
  paintAll();

  /* Repaint only when the width really changes, so scrolling on a phone doesn't redraw. */
  let lastWidth = innerWidth, timer;
  addEventListener('resize', () => {
    if (innerWidth === lastWidth) return;
    lastWidth = innerWidth; clearTimeout(timer); timer = setTimeout(paintAll, 150);
  });

  /* A little burst of brick confetti when the finished section comes into view, as in the app. */
  const done = strip && strip.querySelector('.done');
  if (done && 'IntersectionObserver' in window && !BF.reduce) {
    const io = new IntersectionObserver(es => {
      if (es.some(e => e.isIntersecting)) { io.disconnect(); setTimeout(() => BF.confetti(done), 300); }
    }, { threshold: .8 });
    io.observe(done);
  }
})();
