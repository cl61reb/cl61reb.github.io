/* Brickface helpers: draws made up portraits for the gift ideas, turns them into a 48 x 48 grid
   of the five brick colours, and paints real looking studs. The real mosaics are pictures in img/. */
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

  /* One plate with its stud, drawn the same way as the app's StudArt: light from the top left,
     a bevelled plate with a fine gap, a soft shadow under the stud, a lit and shaded rim and a plastic
     sheen. Each colour is drawn once per size and then copied, which keeps big mosaics quick. */
  const LIGHT = [.22, .22, .30, .42, 0], SHADE = [.55, .32, .26, .22, .17], GLOSS = [.42, .36, .46, .55, .9];
  const PLASTIC = [[5,19,29],[108,110,104],[160,165,169],[242,205,55],[248,247,244]];
  const studCache = {};
  const W = a => `rgba(255,255,255,${Math.max(0, Math.min(1, a))})`, K = a => `rgba(0,0,0,${Math.max(0, Math.min(1, a))})`;
  function lin(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, c]) => g.addColorStop(p, c)); return g; }
  function studImage(c, px) {
    const key = c + ':' + px; if (studCache[key]) return studCache[key];
    const cv = document.createElement('canvas'); cv.width = cv.height = px; const ctx = cv.getContext('2d'), s = px;
    const base = css(PLASTIC[c]), light = LIGHT[c], shd = SHADE[c], gloss = GLOSS[c];
    ctx.fillStyle = base; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = lin(ctx, 0, 0, s, s, [[0, W(light * .3)], [.5, W(0)], [1, K(shd * .3)]]); ctx.fillRect(0, 0, s, s);
    const b = Math.max(.6, s * .042);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s, 0); ctx.lineTo(s - b, b); ctx.lineTo(b, b); ctx.lineTo(b, s - b); ctx.lineTo(0, s); ctx.closePath();
    ctx.fillStyle = c === 4 ? W(.7) : W(light * .75 + .06); ctx.fill();
    ctx.beginPath(); ctx.moveTo(s, 0); ctx.lineTo(s, s); ctx.lineTo(0, s); ctx.lineTo(b, s - b); ctx.lineTo(s - b, s - b); ctx.lineTo(s - b, b); ctx.closePath();
    ctx.fillStyle = K(shd * .75 + .04); ctx.fill();
    const g = Math.max(.5, s * .02); ctx.fillStyle = K(.3 + shd * .35); ctx.fillRect(0, s - g, s, g); ctx.fillRect(s - g, 0, g, s);
    const cx = s / 2, cy = s / 2, R = s * .305;
    const circle = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); };
    ctx.save(); ctx.shadowColor = K(.3 + shd * .4); ctx.shadowBlur = Math.max(.8, s * .08); ctx.shadowOffsetX = s * .04; ctx.shadowOffsetY = s * .06;
    circle(cx, cy, R); ctx.fillStyle = base; ctx.fill(); ctx.restore();
    ctx.save(); circle(cx, cy, R); ctx.clip(); ctx.fillStyle = base; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    ctx.fillStyle = lin(ctx, cx - R, cy - R, cx + R, cy + R, [[0, W(light * .9 + .04)], [.42, W(0)], [1, K(shd * 1.15 + .05)]]); ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R); ctx.restore();
    const rt = R * .82, tx = cx - R * .07, ty = cy - R * .09;
    ctx.save(); circle(tx, ty, rt); ctx.clip(); ctx.fillStyle = base; ctx.fillRect(tx - rt, ty - rt, 2 * rt, 2 * rt);
    ctx.fillStyle = lin(ctx, tx - rt, ty - rt, tx + rt, ty + rt, [[0, W(light * .45)], [.6, W(0)], [1, K(shd * .35)]]); ctx.fillRect(tx - rt, ty - rt, 2 * rt, 2 * rt);
    const hx = tx - rt * .38, hy = ty - rt * .42, rg = ctx.createRadialGradient(hx, hy, 0, hx, hy, rt * .9);
    rg.addColorStop(0, W(gloss * .55)); rg.addColorStop(.45, W(gloss * .18)); rg.addColorStop(1, W(0)); ctx.fillStyle = rg; ctx.fillRect(tx - rt, ty - rt, 2 * rt, 2 * rt); ctx.restore();
    const lw = Math.max(.6, s * .024);
    ctx.save(); ctx.beginPath(); ctx.arc(tx, ty, rt + lw / 2, 0, Math.PI * 2); ctx.arc(tx, ty, Math.max(0, rt - lw / 2), 0, Math.PI * 2, true); ctx.clip();
    ctx.fillStyle = lin(ctx, tx - rt, ty - rt, tx + rt, ty + rt, [[0, W(Math.min(.9, light + .3))], [.5, W(0)], [1, K(.22 + shd * .5)]]); ctx.fillRect(tx - rt - lw, ty - rt - lw, 2 * rt + 2 * lw, 2 * rt + 2 * lw); ctx.restore();
    if (s >= 20) {
      const gx = tx - rt * .55 + rt * .126, gy = ty - rt * .55 + rt * .104;
      ctx.save(); ctx.translate(gx, gy); ctx.rotate(-Math.PI / 4); ctx.beginPath(); ctx.ellipse(0, 0, rt * .21, rt * .13, 0, 0, Math.PI * 2); ctx.clip();
      const gg = ctx.createRadialGradient(0, 0, 0, 0, 0, rt * .25); gg.addColorStop(0, W(gloss * .75)); gg.addColorStop(1, W(0)); ctx.fillStyle = gg; ctx.fillRect(-rt, -rt, 2 * rt, 2 * rt); ctx.restore();
    }
    return (studCache[key] = cv);
  }
  const SIZES = [12, 16, 24, 32, 48, 64, 96, 128];
  const studSize = px => SIZES.find(v => v >= px) || 128;
  function stud(ctx, x, y, w, c, flat) {
    if (flat) { ctx.fillStyle = css(PAL[c]); ctx.fillRect(x, y, w + .5, w + .5); return; }
    const dpr = Math.min(2, devicePixelRatio || 1);
    ctx.drawImage(studImage(c, studSize(w * dpr)), x, y, w, w);
  }
  /* Size a canvas to its CSS box at device resolution and return the context and CSS size. */
  function fit(cv) {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), w = Math.max(10, r.width), h = Math.max(10, r.height || r.width);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return { ctx, w, h };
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
      const c = [3, 4, 3, 2, 0][i % 5];
      s.style.cssText = `position:absolute;left:50%;top:40%;width:14px;height:14px;background:url(${studImage(c, 32).toDataURL()}) 0 0/100% 100%;pointer-events:none;z-index:5`;
      host.appendChild(s);
      const a = Math.random() * Math.PI * 2, d = 80 + Math.random() * 140;
      s.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 60}px) rotate(${Math.random() * 360}deg)`, opacity: 0 }], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => s.remove();
    }
  }
  return { PAL, NAMES, reduce, css, shade, paint, sample, grid, stud, studImage, fit, draw, section, runs, words, counts, commas, confetti };
})();

/* The page: paints the drawn portraits, the colour bars and the Row by Row strip. */
(() => {
  const $ = id => document.getElementById(id);

  /* Colour bars and piece counts under each gift idea. */
  document.querySelectorAll('[data-bar], [data-counts]').forEach(bar => {
    // Real mosaics carry their own counts; drawn ones are counted from their grid.
    const n = bar.dataset.counts ? bar.dataset.counts.split(',').map(Number) : BF.counts(BF.grid(bar.dataset.bar));
    bar.innerHTML = n.map((v, i) => `<i style="width:${v / 23.04}%;background:${BF.css(BF.PAL[i])}"></i>`).join('');
    const top = n.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0])[0];
    const meta = bar.nextElementSibling;
    if (meta) meta.textContent = `2,304 pieces. Mostly ${BF.NAMES[top[1]]} (${BF.commas(top[0])}).`;
  });

  /* Row by Row strip: section B2 of her phone made tabby cat mosaic (shown nowhere else on the page)
     filling up a row at a time. K black, D dark grey, L light grey, Y yellow, W white, from the read grid. */
  const strip = $('strip');
  const B2 = 'LLLDDDLLKDLLDDKKLLLLDLLLKDLLLDDDLLLDDDDLDDLLDLDDDKDDKKKDLLLDDDDDLKLDDKKKDYLLDLDDLDDDDKDDKYYLLDLDLLKKDDDKKLWLLLDDDLLKKKKKKDYYLLLDDKDLDDKDKDLYYLLLDDDKDDYYDDDLYLLLDDDDKDDLDDDYYLLLKDKDDDDDDDDLLLYYKKDDDDDLDDDLLYYLYLLDDLDLDDDDLLYLYYLLLLDLLYLDLLYLLLLLLDDDYYYLLLLL';
  const sec = [...B2].map(ch => 'KDLYW'.indexOf(ch));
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
          ctx.fillStyle = '#f1eee8'; ctx.fillRect(x * cell, y * cell, cell + .5, cell + .5);
          ctx.fillStyle = '#e3ddd3'; ctx.beginPath(); ctx.arc(x * cell + cell / 2, y * cell + cell / 2, cell * .3, 0, 7); ctx.fill();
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
    document.querySelectorAll('canvas[data-row]').forEach(c => { const { ctx, h } = BF.fit(c); c.dataset.row.split(',').forEach((v, i) => BF.stud(ctx, i * h, 0, h, +v)); });
    document.querySelectorAll('canvas[data-stud]').forEach(c => { const { ctx, w } = BF.fit(c); BF.stud(ctx, 0, 0, w, +c.dataset.stud); });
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
