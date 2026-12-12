/* Shared by p1–p3 (Elisha Mayor packages): screening room (reel tabs + custom controls), lightbox, in-view flags,
   scroll drift ([data-drift] = px offset that eases to 0 as its [data-drift-host] scrolls through), html.at-end. */
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmt = t => (t = Math.max(0, Math.floor(t || 0)), Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'));
  const PLAY = '<svg viewBox="0 0 10 12" aria-hidden="true"><path d="M0 0L10 6L0 12Z" fill="currentColor"/></svg>';
  const PAUSE = '<svg viewBox="0 0 10 12" aria-hidden="true"><path d="M0 0h3.5v12H0zM6.5 0H10v12H6.5z" fill="currentColor"/></svg>';

  /* ---- Screening room: [data-screen] holds .screen-frame > video + .screen-go, and .tab buttons (data-src, data-poster) ---- */
  $$('[data-screen]').forEach(room => {
    const frame = room.querySelector('.screen-frame'), v = frame.querySelector('video');
    const big = frame.querySelector('.screen-go'), tabs = $$('.tab', room), label = room.querySelector('[data-now]');
    const ui = document.createElement('div'); ui.className = 'rc';
    ui.innerHTML = '<button class="rc-play" aria-label="Play">' + PLAY + '</button>'
      + '<div class="rc-bar" role="slider" aria-label="Seek" tabindex="0"><i></i></div><span class="rc-time">0:00</span>'
      + '<button class="rc-mute" aria-label="Mute">Sound on</button>';
    frame.append(ui);
    const bar = ui.querySelector('.rc-bar'), fill = bar.firstChild, time = ui.querySelector('.rc-time');
    const playBtn = ui.querySelector('.rc-play'), mute = ui.querySelector('.rc-mute');
    const set = () => { frame.classList.toggle('playing', !v.paused); playBtn.innerHTML = v.paused ? PLAY : PAUSE;
      playBtn.setAttribute('aria-label', v.paused ? 'Play' : 'Pause'); };
    const toggle = () => { if (v.paused) { $$('video').forEach(o => o !== v && o.pause()); v.play(); } else v.pause(); };
    big && big.addEventListener('click', toggle); playBtn.addEventListener('click', toggle); v.addEventListener('click', toggle);
    v.addEventListener('play', set); v.addEventListener('pause', set);
    v.addEventListener('timeupdate', () => { fill.style.width = (v.currentTime / v.duration * 100 || 0) + '%'; time.textContent = fmt(v.currentTime) + ' / ' + fmt(v.duration); });
    v.addEventListener('loadedmetadata', () => time.textContent = '0:00 / ' + fmt(v.duration));
    const seek = e => { const r = bar.getBoundingClientRect(); v.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * v.duration; };
    bar.addEventListener('click', seek);
    bar.addEventListener('keydown', e => { if (e.key === 'ArrowRight') v.currentTime += 5; if (e.key === 'ArrowLeft') v.currentTime -= 5; });
    mute.addEventListener('click', () => { v.muted = !v.muted; mute.textContent = v.muted ? 'Sound off' : 'Sound on'; });
    tabs.forEach(t => t.addEventListener('click', () => {
      tabs.forEach(o => { o.classList.toggle('on', o === t); o.setAttribute('aria-pressed', o === t); });
      if (v.getAttribute('src') !== t.dataset.src) { v.pause(); v.src = t.dataset.src; v.poster = t.dataset.poster; fill.style.width = '0'; if (t.dataset.ratio) { const [a, b] = t.dataset.ratio.split('/').map(Number); frame.style.setProperty('--ratio', t.dataset.ratio); frame.style.setProperty('--r', (a / b).toFixed(4)); room.dataset.shape = a > b ? 'wide' : 'tall'; } }
      if (label) label.textContent = t.dataset.title;
      room.dataset.playing = t.dataset.key || '';
      v.play();
    }));
    $$('a[href="#screen"]').forEach(a => a.addEventListener('click', () => setTimeout(() => v.paused && toggle(), 700)));
  });

  /* ---- Lightbox: every img inside [data-gallery]; opens the full-size file (drops -400/-800) ---- */
  const shots = $$('[data-gallery] img');
  if (shots.length) {
    const dlg = document.createElement('dialog'); dlg.className = 'lightbox';
    dlg.innerHTML = '<img alt=""><button class="lb-prev" aria-label="Previous">&#8249;</button><button class="lb-next" aria-label="Next">&#8250;</button><button class="lb-close" aria-label="Close">&times;</button>';
    document.body.append(dlg);
    /* list = the shots visible when it opens (P4 keeps two hidden looks in the page) */
    const big = dlg.querySelector('img'); let i = 0, list = shots;
    const show = n => { i = (n + list.length) % list.length; const s = list[i];
      big.src = s.dataset.full || (s.currentSrc || s.src).replace(/-(400|800)\.webp$/, '.webp'); big.alt = s.alt; };
    shots.forEach(s => { s.tabIndex = 0; s.style.cursor = 'zoom-in';
      const open = () => { list = shots.filter(o => o.getClientRects().length); show(list.indexOf(s)); dlg.showModal(); };
      s.addEventListener('click', open); s.addEventListener('keydown', e => e.key === 'Enter' && open()); });
    dlg.querySelector('.lb-prev').onclick = () => show(i - 1);
    dlg.querySelector('.lb-next').onclick = () => show(i + 1);
    dlg.querySelector('.lb-close').onclick = () => dlg.close();
    dlg.addEventListener('click', e => e.target === dlg && dlg.close());
    dlg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  }


  /* ---- Balanced columns: [data-cols] holds li rows in one list; split them into N columns of equal row count ---- */
  window.balanceCols = (host, rows, n) => {
    const per = Math.ceil(rows.length / n); host.innerHTML = '';
    for (let c = 0; c < n; c++) { const ul = document.createElement('ul'); ul.innerHTML = rows.slice(c * per, (c + 1) * per).join(''); host.append(ul); }
  };

  /* ---- In view: [data-in] gets .in once (one-shot; reduced motion = CSS shows the end state) ---- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -18% 0px' });
  $$('[data-in]').forEach(el => io.observe(el));


  /* ---- Drift: [data-drift="N"] starts N px down and settles to 0 by the time its [data-drift-host] has scrolled through,
     so offset columns line up at the bottom. One rAF; reduced motion = no drift. ---- */
  const drifts = $$('[data-drift]');
  if (drifts.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let tick = false;
    const run = () => { tick = false; const vh = document.documentElement.clientHeight;
      drifts.forEach(el => { const host = el.closest('[data-drift-host]') || el.parentNode, r = host.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh - r.top) / (r.height + vh * .2)));
        el.style.transform = `translate3d(0, ${(+el.dataset.drift * (1 - p)).toFixed(1)}px, 0)`; }); };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
    addEventListener('resize', run); run();
  }

  /* ---- Dark footer: colour the overscroll strip past halfway ---- */
  const end = () => document.documentElement.classList.toggle('at-end', scrollY > (document.documentElement.scrollHeight - innerHeight) / 2);
  addEventListener('scroll', end, { passive: true }); end();
})();
