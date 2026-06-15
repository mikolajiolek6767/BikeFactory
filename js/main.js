/* =============================================
   MAIN.JS – BikeFactory Kielce
   ============================================= */
(function () {
  'use strict';

  const qs  = (s, c = document) => c.querySelector(s);
  const qsa = (s, c = document) => [...c.querySelectorAll(s)];

  /* ── CURSOR ── */
  const cursor = qs('#cursor');
  const trail  = qs('#cursor-trail');
  let mx = 0, my = 0, tx = 0, ty = 0;

  if (cursor && trail) {
    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      cursor.style.left = mx + 'px'; cursor.style.top = my + 'px';
    }, { passive: true });

    (function loop() {
      tx += (mx - tx) * 0.11; ty += (my - ty) * 0.11;
      trail.style.left = tx + 'px'; trail.style.top = ty + 'px';
      requestAnimationFrame(loop);
    })();

    qsa('a, button, .svc-row, .gal-item, .q-btn, .cd-item').forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cx'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cx'));
    });
  }

  /* ── LOADER ── */
  const loader = qs('#loader');

  qsa('#loader .bike-path').forEach((path, i) => {
    const len = path.getTotalLength ? path.getTotalLength() : 280;
    path.style.strokeDasharray  = len;
    path.style.strokeDashoffset = len;
    path.style.transition = `stroke-dashoffset .7s cubic-bezier(0.23,1,0.32,1) ${i * 0.15}s`;
    setTimeout(() => { path.style.strokeDashoffset = '0'; }, 30);
  });

  function hideLoader() {
    if (!loader) return;
    loader.classList.add('hidden');
    document.dispatchEvent(new Event('loaderHidden'));
    window.dispatchEvent(new Event('loaderHidden'));
  }
  setTimeout(hideLoader, 2700);

  /* ── NAV ── */
  const nav    = qs('#nav');
  const navUl  = qs('#nav-links');
  const burger = qs('#nav-burger');

  window.addEventListener('scroll', () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  if (burger && navUl) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('open');
      navUl.classList.toggle('mobile-open');
    });
    qsa('a', navUl).forEach(a => {
      a.addEventListener('click', () => {
        burger.classList.remove('open');
        navUl.classList.remove('mobile-open');
      });
    });
  }

  /* Active nav link */
  const sections = qsa('section[id]');
  function updateNav() {
    const mid = window.scrollY + window.innerHeight * .4;
    sections.forEach(sec => {
      const link = qs(`#nav-links a[href="#${sec.id}"]`);
      if (!link) return;
      link.classList.toggle('active', mid >= sec.offsetTop && mid < sec.offsetTop + sec.offsetHeight);
    });
  }
  window.addEventListener('scroll', updateNav, { passive: true });

  /* ── SCROLL PROGRESS ── */
  const prog = qs('#scroll-progress');
  window.addEventListener('scroll', () => {
    if (!prog) return;
    const pct = window.scrollY / (document.body.scrollHeight - window.innerHeight);
    prog.style.width = (pct * 100) + '%';
  }, { passive: true });

  /* ── SMOOTH SCROLL ── */
  qsa('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const t = qs(a.getAttribute('href'));
      if (!t) return;
      e.preventDefault();
      window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 70, behavior: 'smooth' });
    });
  });

  /* ── INTERSECTION OBSERVER – reveals ── */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('visible');
      revealObs.unobserve(e.target);
    });
  }, { threshold: 0.12 });

  qsa('.reveal, .reveal-left, .reveal-right, .reveal-scale, .sec-rule').forEach(el => revealObs.observe(el));

  /* ── COUNTER ANIMATION ── */
  const counterObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      animCount(e.target);
      counterObs.unobserve(e.target);
    });
  }, { threshold: .5 });

  qsa('[data-target]').forEach(el => counterObs.observe(el));

  function animCount(el) {
    const target = parseFloat(el.dataset.target);
    const dec    = parseInt(el.dataset.decimal || 0);
    const suf    = el.dataset.suffix || '';
    const dur    = 1800;
    const start  = performance.now();
    (function step(now) {
      const t = Math.min((now - start) / dur, 1);
      const e = 1 - Math.pow(1 - t, 4);
      el.textContent = (target * e).toFixed(dec) + suf;
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(dec) + suf;
    })(start);
  }

  /* ── SERVICE ACCORDION ── */
  qsa('.svc-item').forEach(item => {
    const row = qs('.svc-row', item);
    row.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      qsa('.svc-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });

  /* ── REVIEW SLIDER ── */
  const slides = qsa('.q-slide');
  const dots   = qsa('.q-dot');
  let cur = 0;

  function goTo(i) {
    slides[cur].classList.remove('active');
    dots[cur].classList.remove('active');
    cur = (i + slides.length) % slides.length;
    slides[cur].classList.add('active');
    dots[cur].classList.add('active');
  }

  const prev = qs('.q-prev');
  const next = qs('.q-next');
  if (prev) prev.addEventListener('click', () => goTo(cur - 1));
  if (next) next.addEventListener('click', () => goTo(cur + 1));
  dots.forEach(d => d.addEventListener('click', () => goTo(+d.dataset.i)));

  /* Auto-advance every 6s */
  setInterval(() => goTo(cur + 1), 6000);

  /* ── MAGNETIC BUTTONS ── */
  qsa('.btn-primary, .btn-outline, .btn-hero, .nav-phone').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top  + r.height / 2);
      btn.style.transform = `translate(${dx * .18}px, ${dy * .18}px)`;
    });
    btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
  });

  /* ── BIKE CARDS – subtle mouse tilt ── */
  qsa('.bike-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width  - .5) * 2;
      const img = qs('.bike-png', card);
      if (img) img.style.transform = `translateY(-14px) scale(1.04) rotate(${x * 2.5}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      const img = qs('.bike-png', card);
      if (img) img.style.transform = '';
    });
  });

  /* ── STAGGER for bike cards ── */
  const bikeObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      qsa('.bike-card').forEach((card, i) => {
        setTimeout(() => card.classList.add('visible'), i * 120);
      });
      bikeObs.disconnect();
    });
  }, { threshold: .08 });
  const showcase = qs('.bikes-showcase');
  if (showcase) bikeObs.observe(showcase);

})();
