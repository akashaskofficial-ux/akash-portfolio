/* site.js: scripts shared by more than one page. The case-study block runs only on pages marked data-page~="case". */
if (document.documentElement.matches('[data-page~="case"]')) {
  (() => {
    const lb = document.getElementById('lb'), inner = document.getElementById('lbin');
    const small = matchMedia('(max-width:899px)');
    document.querySelectorAll('.zoom').forEach(b => b.addEventListener('click', () => {
      if (!small.matches || !lb.showModal || b.querySelector('.shot')) return;
      const m = b.querySelector('.fig-media, svg').cloneNode(true); m.querySelectorAll('img').forEach(i => i.loading = 'eager'); inner.replaceChildren(m);
      lb.showModal(); inner.scrollLeft = 0;
    }));
    document.getElementById('lbx').addEventListener('click', () => lb.close());
    lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  })();

  (() => {
    // reveal screens once, as they scroll into view
    const rv = document.querySelectorAll('.shot.rv');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin: '0px 0px -12% 0px', threshold: 0.15});
      rv.forEach(el => io.observe(el));
    } else rv.forEach(el => el.classList.add('in'));

    // Decision 1: three levels stepped by scroll
    const rm = document.getElementById('levels'); if (!rm) return;
    const slide = rm.querySelector('.rm-slide');
    const parts = sel => [...rm.querySelectorAll(sel)];
    const heads = parts('.rm-h'), steps = parts('.rm-step'), shots = parts('.rm-shot'), count = rm.querySelector('.rm-count b');
    shots.forEach(s => { const im = s.querySelector('img'); if (im) im.loading = 'eager'; });
    let cur = -1, raf = 0;
    const render = () => {
      raf = 0;
      const top = parseFloat(getComputedStyle(slide).top) || 0;
      const total = rm.offsetHeight - slide.offsetHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, (top - rm.getBoundingClientRect().top) / total)) : 0;
      const x = p * 3, i = Math.min(2, Math.floor(x));
      steps.forEach((s, k) => s.querySelector('i').style.setProperty('--f', (k < i ? 100 : k > i ? 0 : Math.max(8, (x - i) * 100)) + '%'));
      if (i === cur) return; cur = i;
      [heads, steps, shots].forEach(list => list.forEach((el, k) => el.classList.toggle('on', k === i)));
      count.textContent = '0' + (i + 1);
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(render); };
    addEventListener('scroll', ask, {passive: true}); addEventListener('resize', ask); render();
  })();

  (() => {
    const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
    const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // footer keys: M copies the email; L, R, D and B open the links. The letters also work from the keyboard
    // while the sheet is on screen.
    {
      const panel = $('#kpanel'), keyEls = $$('.key', panel), hints = $$('.khint kbd', panel), toast = $('#ktoast'); let tt = 0, inView = false;
      $$('.kcol', panel).forEach((c, i) => c.style.setProperty('--i', i));
      const say = msg => { toast.textContent = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 2400); };
      // okMsg/failMsg let the dock's "Email me" key reuse this with its own wording
      const copyMail = async (okMsg, failMsg) => {
        const el = $('#email');
        const ok = typeof okMsg === 'string' ? okMsg : 'Email copied. Talk soon.';
        try { await navigator.clipboard.writeText(el.textContent); say(ok); }
        catch { if (typeof failMsg === 'string') { say(failMsg); return; } const r = document.createRange(); r.selectNodeContents(el); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); say('Selected. Press Ctrl/⌘ C'); }
      };
      $('#kMail').addEventListener('click', copyMail); $('#copy').addEventListener('click', copyMail);
      // Dock "Email me": the mailto still opens (no preventDefault); the address is copied as a fallback
      $('#dockMail')?.addEventListener('click', () => copyMail('Opening your mail app. Email copied too, in case it doesn\'t open.', 'Opening your mail app.'));
      new IntersectionObserver(([en]) => { inView = en.isIntersecting; if (inView && !RM) panel.classList.add('in'); }, { threshold: .3 }).observe(panel);
      addEventListener('keydown', e => {
        if (!inView || e.repeat || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
        const i = keyEls.findIndex(k => k.dataset.key === e.key.toLowerCase()); if (i < 0) return;
        const k = keyEls[i]; k.classList.add('down'); hints[i].classList.add('down');
        setTimeout(() => { k.classList.remove('down'); hints[i].classList.remove('down'); }, 180);
        k.click();
      });
    }

    // typing code tag


    // pixel field behind the footer
    const N7 = '#2A9B5C', N9 = '#154D32';
    const cv = $('canvas[data-viz="contact"]');
    const setup = () => { const r = cv.getBoundingClientRect(); const dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.max(1, r.width * dpr); cv.height = Math.max(1, r.height * dpr); const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return { ctx, w: r.width, h: r.height }; };
    const draw = { contact(c, t) { const { ctx, w, h } = c; ctx.fillStyle = '#061217'; ctx.fillRect(0, 0, w, h); const px = 14; for (let y = 0; y < h; y += px) for (let x = 0; x < w; x += px) { const d = Math.hypot(x - w / 2, y - h / 2) / Math.max(w, h); const v = Math.sin(d * 30 - t * .0015); if (v > .92 && d > .18) { ctx.fillStyle = d > .4 ? N9 : N7; ctx.fillRect(x, y, px - 2, px - 2); } } } };
    let c = setup(), vis = false; draw.contact(c, 1200);
    // the field ripples on its own, so it draws only while the footer is on screen
    let fRaf = 0; const loop = t => { fRaf = 0; if (!vis) return; draw.contact(c, t); fRaf = requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !RM && !fRaf) fRaf = requestAnimationFrame(loop); }).observe(cv);
    addEventListener('resize', () => { c = setup(); draw.contact(c, performance.now()); });
  })();

  (() => {
    // phones: screens are shown tall and pan sideways as you scroll past them, so the UI is readable without zooming
    const small = matchMedia('(max-width:899px)');
    const items = [...document.querySelectorAll('.shot.rv')].map(box => {
      const pan = box.querySelector('.pan'); const m = document.createElement('span'); m.className = 'pan-meter'; m.setAttribute('aria-hidden', 'true'); m.innerHTML = '<i></i>'; box.appendChild(m);
      return { box, pan, bar: m.firstChild };
    });
    const rm = document.getElementById('levels');
    const rmShots = rm ? [...rm.querySelectorAll('.rm-shot')] : [];
    let raf = 0;
    const run = () => {
      raf = 0;
      if (!small.matches) { items.forEach(o => o.pan.style.transform = ''); rmShots.forEach(s => { const pn = s.querySelector('.pan'); if (pn) pn.style.transform = ''; }); return; }
      const vh = innerHeight;
      items.forEach(o => {
        const r = o.box.getBoundingClientRect(); const over = o.pan.offsetWidth - o.box.clientWidth; if (over <= 0) return;
        const p = Math.min(1, Math.max(0, (vh * .75 - r.top) / (vh * .5 + r.height)));
        o.pan.style.transform = `translate3d(${-over * p}px,0,0)`;
        const w = o.box.clientWidth / o.pan.offsetWidth; o.bar.style.setProperty('--w', w * 100 + '%'); o.bar.style.setProperty('--x', p * (1 / w - 1) * 100 + '%');
      });
      if (rm) {
        const slide = rm.querySelector('.rm-slide'); const top = parseFloat(getComputedStyle(slide).top) || 0;
        const total = rm.offsetHeight - slide.offsetHeight; const p = Math.min(1, Math.max(0, (top - rm.getBoundingClientRect().top) / total));
        const x = p * 3, i = Math.min(2, Math.floor(x)), f = Math.min(1, Math.max(0, (x - i) * 1.15 - .05));
        rmShots.forEach((s, k) => { const pan = s.querySelector('.pan'); if (!pan) return; const over = pan.offsetWidth - s.clientWidth; const q = k < i ? 1 : k > i ? 0 : f; pan.style.transform = over > 0 ? `translate3d(${-over * q}px,0,0)` : ''; });
      }
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(run); };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask); run();
  })();

  (() => {
    const nav = document.querySelector('header.nav'), tog = document.getElementById('mtog'), menu = document.getElementById('mmenu');
    const setMenu = open => {
      nav.classList.toggle('menu-open', open);
      tog.setAttribute('aria-expanded', open); tog.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (open) setTimeout(() => menu.focus({ preventScroll: true }), 300);
    };
    tog.addEventListener('click', () => setMenu(!nav.classList.contains('menu-open')));
    menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); }, true);
    addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('menu-open')) { setMenu(false); tog.focus(); } });
    matchMedia('(min-width:900px)').addEventListener('change', m => { if (m.matches) setMenu(false); });
  })();

  (() => {
    document.querySelectorAll('.vid').forEach(box => {
      const v = box.querySelector('video'), pp = box.querySelector('.vid-pp');
      const fig = box.closest('figure'), items = [...fig.querySelectorAll('.vid-steps li')];
      if (!items.length) { v.addEventListener('play', () => box.classList.remove('paused')); }
      const ts = items.map(li => +li.dataset.t), now = fig.querySelector('.vid-now');
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      let userPaused = reduce, inView = false;
      const sync = () => { box.classList.toggle('paused', v.paused); pp.setAttribute('aria-label', v.paused ? 'Play video' : 'Pause video'); };
      const play = () => { if (!userPaused && inView) v.play().catch(() => {}); };
      new IntersectionObserver(es => es.forEach(e => { inView = e.isIntersecting; if (inView) { v.preload = 'auto'; play(); } else v.pause(); }), {threshold: .35}).observe(box);
      v.addEventListener('play', sync); v.addEventListener('pause', sync); sync();
      pp.addEventListener('click', () => { if (v.paused) { userPaused = false; inView = true; v.play(); } else { userPaused = true; v.pause(); } });
      // chapter progress: a frame loop runs only while the video plays; a seek or new metadata repaints once
      let tr = 0;
      const paint = () => {
        const t = v.currentTime, d = v.duration || 20;
        items.forEach((li, k) => { const a = ts[k], b = ts[k + 1] ?? d; const f = Math.min(1, Math.max(0, (t - a) / (b - a)));
          li.style.setProperty('--f', f.toFixed(3)); const on = t >= a && t < b; li.classList.toggle('on', on); if (on && now) now.textContent = li.querySelector('.vid-l').textContent; });
      };
      const tick = () => { paint(); tr = v.paused || v.ended ? 0 : requestAnimationFrame(tick); };
      v.addEventListener('play', () => { if (!tr) tr = requestAnimationFrame(tick); });
      ['pause', 'ended', 'seeked', 'loadedmetadata'].forEach(ev => v.addEventListener(ev, () => requestAnimationFrame(paint)));
      paint();
      items.forEach((li, k) => li.querySelector('button').addEventListener('click', () => { v.currentTime = ts[k] + .01; userPaused = false; inView = true; v.play().catch(() => {}); }));
    });
  })();

  (() => {
    const top = document.getElementById('top');
    document.querySelectorAll('a.totop, a.totop-f').forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(0, { immediate: !smooth });
      else window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
      const f = top && top.querySelector('a, button');
      if (f) setTimeout(() => f.focus({ preventScroll: true }), smooth ? 700 : 0);
    }));
  })();

  (() => {
    const mq = matchMedia('(hover: hover) and (pointer: fine)'), cur = document.querySelector('.vw-cur');
    if (!cur) return;
    let x = -200, y = -200, raf = 0;
    const check = () => {
      raf = 0;
      if (!mq.matches) { cur.classList.remove('on'); return; }
      const el = document.elementFromPoint(x, y);
      cur.style.setProperty('--cx', x + 'px'); cur.style.setProperty('--cy', y + 'px');
      cur.classList.toggle('on', !!(el && el.closest('.nx-card')));
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(check); };
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; queue(); }, { passive: true });
    addEventListener('scroll', queue, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => cur.classList.remove('on'));
    addEventListener('pageshow', () => cur.classList.remove('on'));
  })();

  /* cursor sparkle (same effect as the home page) */
  (() => {
    const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, FINE = matchMedia('(pointer: fine)').matches;
    // cursor sparkle: wakes only while the mouse moves. A short light trail follows the pointer, sparks flick off
    // behind it and slow down, and now and then a pixel bit or a four-point twinkle pops, snapped to a 4px grid like
    // the rest of the pixel motifs. Greens throughout: bright and additive on dark bands, deeper ink on mint ones.
    if (!RM && FINE) {
      const cv = document.createElement('canvas'); cv.className = 'spark'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
      const ctx = cv.getContext('2d'); let dpr = 1;
      const fit = () => { dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); };
      fit(); addEventListener('resize', fit);
      const PAL = {                                   // [trail outer, trail core, spark, hot spark, glow]
        dark: ['94,255,136', '231,255,237', '152,254,184', '231,255,237', '94,255,136'],
        mint: ['42,155,92', '17,37,41', '42,155,92', '21,77,50', '94,255,136']
      };
      const NS = 90, NB = 26;
      const sparks = Array.from({ length: NS }, () => ({ life: 0 })), bits = Array.from({ length: NB }, () => ({ life: 0 }));
      let si = 0, bi = 0, trail = [], px = -1e4, py = -1e4, x = 0, y = 0, energy = 0, glow = 0, raf = 0, running = false, last = 0, tone = 'dark';
      // tone from the real background under the pointer: dark surfaces get the bright additive look, light ones the deeper ink
      const bgCache = new WeakMap();
      const lumOf = el => {
        for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
          if (bgCache.has(e)) return bgCache.get(e);
          const m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g);
          if (m && (m[3] === undefined || +m[3] > .5)) { const l = (.2126 * m[0] + .7152 * m[1] + .0722 * m[2]) / 255; bgCache.set(e, l); return l; }
        }
        return 1;
      };
      const toneAt = (yy, xx) => lumOf(document.elementFromPoint(xx, yy)) < .45 ? 'dark' : 'mint';
      const spawnSpark = (sx, sy, dx, dy, e) => {
        const o = sparks[si]; si = (si + 1) % NS;
        const a = Math.atan2(dy, dx) + Math.PI + (Math.random() - .5) * 2.4, v = .03 + Math.random() * .1 * (.5 + e);
        o.x = sx; o.y = sy; o.vx = Math.cos(a) * v + dx * .004; o.vy = Math.sin(a) * v + dy * .004 - .01;
        o.max = o.life = 220 + Math.random() * 300; o.w = .8 + Math.random() * 1.2; o.hot = Math.random() < .16; o.tone = tone;
      };
      const spawnBit = (sx, sy, e) => {
        const o = bits[bi]; bi = (bi + 1) % NB; const r = 10 + Math.random() * 26 * (.6 + e);
        const a = Math.random() * Math.PI * 2;
        o.x = Math.round((sx + Math.cos(a) * r) / 4) * 4; o.y = Math.round((sy + Math.sin(a) * r) / 4) * 4;
        o.star = Math.random() < .35; o.s = o.star ? 5 + Math.random() * 5 : 4 * (1 + (Math.random() < .3));
        o.max = o.life = o.star ? 420 + Math.random() * 260 : 300 + Math.random() * 300; o.tone = tone;
      };
      const star = (cx, cy, r) => {   // four-point twinkle: two thin diamonds
        ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * .16, cy - r * .16); ctx.lineTo(cx + r, cy); ctx.lineTo(cx + r * .16, cy + r * .16);
        ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r * .16, cy + r * .16); ctx.lineTo(cx - r, cy); ctx.lineTo(cx - r * .16, cy - r * .16); ctx.closePath(); ctx.fill();
      };
      addEventListener('pointermove', ev => {
        if (ev.pointerType !== 'mouse') return;
        x = ev.clientX; y = ev.clientY; if (px < -9e3) { px = x; py = y; }
        const dx = x - px, dy = y - py, d = Math.hypot(dx, dy), now = performance.now();
        tone = toneAt(y, x); energy = Math.min(1, energy * .6 + d / 60);
        trail.push({ x, y, t: now, tone }); if (trail.length > 24) trail.shift();
        const n = Math.min(4, Math.floor(d / 12) + (Math.random() < .3 ? 1 : 0));
        for (let k = 0; k < n; k++) { const f = Math.random(); spawnSpark(px + dx * f, py + dy * f, dx, dy, energy); }
        if (Math.random() < .06 + energy * .2) spawnBit(x, y, energy);
        glow = Math.min(1, glow + d / 140); px = x; py = y;
        if (!running) { running = true; last = now; raf = requestAnimationFrame(draw); }
      }, { passive: true });
      document.addEventListener('pointerleave', () => { px = -1e4; });
      const mode = t => { ctx.globalCompositeOperation = t === 'mint' ? 'source-over' : 'lighter'; };
      const draw = () => {
        const now = performance.now(), dt = Math.max(0, Math.min(48, now - last)); last = now; let alive = false;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, innerWidth, innerHeight);
        // soft light under the cursor
        glow *= Math.pow(.992, dt);
        if (glow > .02) {
          alive = true; mode('dark');
          const g = ctx.createRadialGradient(x, y, 0, x, y, 64), a = (tone === 'mint' ? .1 : .12) * glow;
          g.addColorStop(0, `rgba(${PAL[tone][4]},${a.toFixed(3)})`); g.addColorStop(1, `rgba(${PAL[tone][4]},0)`);
          ctx.fillStyle = g; ctx.fillRect(x - 64, y - 64, 128, 128);
        }
        // trail: the last ~200ms of the pointer path, tapering
        while (trail.length && now - trail[0].t > 200) trail.shift();
        if (trail.length > 1) {
          alive = true; ctx.lineCap = 'round';
          for (let k = 1; k < trail.length; k++) {
            const q = trail[k], f = Math.min(1, Math.max(0, 1 - (now - q.t) / 200)), P = PAL[q.tone]; mode(q.tone);
            ctx.beginPath(); ctx.moveTo(trail[k - 1].x, trail[k - 1].y); ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${P[0]},${(f * (q.tone === 'mint' ? .4 : .55)).toFixed(3)})`; ctx.lineWidth = 2.4 * f; ctx.stroke();
            ctx.strokeStyle = `rgba(${P[1]},${(f * (q.tone === 'mint' ? .5 : .6)).toFixed(3)})`; ctx.lineWidth = .9 * f; ctx.stroke();
          }
        }
        // sparks: short streaks that drift back and slow down
        for (const o of sparks) {
          if (o.life <= 0) continue; o.life -= dt; alive = true;
          const f = Math.max(0, o.life / o.max), ox = o.x, oy = o.y, P = PAL[o.tone];
          o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= .985; o.vy = o.vy * .985 + .0004 * dt;
          mode(o.tone); ctx.strokeStyle = `rgba(${o.hot ? P[3] : P[2]},${(f * .9).toFixed(3)})`; ctx.lineWidth = o.w * f;
          ctx.beginPath(); ctx.moveTo(ox - o.vx * 10, oy - o.vy * 10); ctx.lineTo(o.x, o.y); ctx.stroke();
        }
        // pixel bits and twinkles: pop in, hold, fade; twinkles spin a little
        for (const o of bits) {
          if (o.life <= 0) continue; o.life -= dt; alive = true;
          const u = 1 - o.life / o.max, a = u < .15 ? u / .15 : 1 - (u - .15) / .85, P = PAL[o.tone]; mode(o.tone);
          ctx.fillStyle = `rgba(${o.star ? P[o.tone === 'mint' ? 3 : 1] : P[2]},${(Math.max(0, a) * (o.star ? .9 : .7)).toFixed(3)})`;
          if (o.star) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(u * .9); star(0, 0, o.s * (.6 + .4 * Math.sin(Math.PI * Math.min(1, u * 1.4)))); ctx.restore(); }
          else ctx.fillRect(o.x - o.s / 2, o.y - o.s / 2, o.s, o.s);
        }
        energy *= Math.pow(.95, dt / 16);
        if (alive) raf = requestAnimationFrame(draw); else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
      };
    }
  })();
}

/* Back to top: show after the first screen, fill the ring with scroll progress */
(() => {
  const b = document.querySelector('.totop-f'); if (!b) return;
  const ring = b.querySelector('.tt-prog'); let tk = 0;
  const up = () => { tk = 0; const h = document.documentElement.scrollHeight - innerHeight, y = scrollY;
    ring.style.strokeDashoffset = 100 - (h > 0 ? Math.min(1, y / h) : 0) * 100; b.classList.toggle('on', y > innerHeight * .8); };
  addEventListener('scroll', () => { if (!tk) tk = requestAnimationFrame(up); }, { passive: true });
  addEventListener('resize', up); up();
})();
