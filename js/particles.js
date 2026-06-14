/* =============================================
   PARTICLES.JS – BikeFactory Kielce
   Canvas: falling forest leaves + light motes
   ============================================= */

(function () {
  'use strict';

  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H;
  let leaves  = [];
  let motes   = [];
  let rafId;

  /* ── RESIZE ── */
  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  /* ── COLOUR PALETTE ── */
  const LEAF_COLORS = [
    'rgba(200,154,48,',  /* złoto antyczne */
    'rgba(168,128,30,',  /* mosiądz */
    'rgba(232,200,120,', /* szampan złoty */
    'rgba(74,98,48,',    /* mech leśny */
    'rgba(140,76,40,',   /* cedr */
    'rgba(100,60,24,',   /* orzech */
  ];

  /* ── LEAF FACTORY ── */
  function randRange(a, b) { return a + Math.random() * (b - a); }

  function createLeaf() {
    const colorBase = LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)];
    return {
      x:       randRange(0, W),
      y:       randRange(-60, -10),
      size:    randRange(5, 14),
      speedY:  randRange(0.6, 1.8),
      speedX:  randRange(-0.6, 0.6),
      rot:     randRange(0, Math.PI * 2),
      rotSpeed:randRange(-0.02, 0.02),
      opacity: randRange(0.35, 0.75),
      sway:    randRange(0.01, 0.03),
      swayOffset: randRange(0, Math.PI * 2),
      color:   colorBase,
      type:    Math.random() > 0.5 ? 'ellipse' : 'maple',
    };
  }

  function createMote() {
    return {
      x:       randRange(0, W),
      y:       randRange(0, H),
      r:       randRange(0.8, 2.5),
      speedY:  -randRange(0.05, 0.3),
      speedX:  randRange(-0.08, 0.08),
      opacity: randRange(0.1, 0.4),
      fadeDir: Math.random() > 0.5 ? 1 : -1,
      fadeSpeed: randRange(0.002, 0.006),
    };
  }

  /* Init */
  const LEAF_COUNT = Math.min(22, Math.floor(W / 70));
  const MOTE_COUNT = 40;

  for (let i = 0; i < LEAF_COUNT; i++) {
    const l = createLeaf();
    l.y = randRange(-H, H); // scatter vertically on init
    leaves.push(l);
  }
  for (let i = 0; i < MOTE_COUNT; i++) motes.push(createMote());

  /* ── DRAW LEAF SHAPE ── */
  function drawLeaf(leaf) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(leaf.rot);
    ctx.globalAlpha = leaf.opacity;
    ctx.fillStyle   = leaf.color + leaf.opacity + ')';

    if (leaf.type === 'ellipse') {
      ctx.beginPath();
      ctx.ellipse(0, 0, leaf.size, leaf.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      /* vein */
      ctx.strokeStyle = leaf.color + (leaf.opacity * 0.5) + ')';
      ctx.lineWidth   = 0.6;
      ctx.beginPath();
      ctx.moveTo(-leaf.size, 0);
      ctx.lineTo(leaf.size, 0);
      ctx.stroke();
    } else {
      /* simple maple-like 3-lobe */
      const s = leaf.size;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.6, -s * 0.5,  s * 1.1,  s * 0.1,  s * 0.4, s * 0.6);
      ctx.bezierCurveTo(s * 0.1,  s * 0.9,  -s * 0.1, s * 0.9, -s * 0.4, s * 0.6);
      ctx.bezierCurveTo(-s * 1.1, s * 0.1,  -s * 0.6, -s * 0.5, 0, -s);
      ctx.fill();
    }
    ctx.restore();
  }

  /* ── DRAW LIGHT MOTE ── */
  function drawMote(mote) {
    ctx.save();
    ctx.globalAlpha = mote.opacity;
    const g = ctx.createRadialGradient(mote.x, mote.y, 0, mote.x, mote.y, mote.r * 2.5);
    g.addColorStop(0, 'rgba(247,201,72,0.9)');
    g.addColorStop(1, 'rgba(247,201,72,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(mote.x, mote.y, mote.r * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* ── UPDATE ── */
  let tick = 0;
  function update() {
    tick++;

    /* Leaves */
    leaves.forEach(leaf => {
      leaf.y   += leaf.speedY;
      leaf.x   += leaf.speedX + Math.sin(leaf.swayOffset + tick * leaf.sway) * 0.5;
      leaf.rot += leaf.rotSpeed;

      if (leaf.y > H + 30) {
        Object.assign(leaf, createLeaf());
      }
      if (leaf.x < -30 || leaf.x > W + 30) {
        leaf.x = randRange(0, W);
        leaf.y = -20;
      }
    });

    /* Motes */
    motes.forEach(mote => {
      mote.y += mote.speedY;
      mote.x += mote.speedX;
      mote.opacity += mote.fadeSpeed * mote.fadeDir;
      if (mote.opacity >= 0.4 || mote.opacity <= 0.05) mote.fadeDir *= -1;
      if (mote.y < -10) { mote.y = H + 10; mote.x = randRange(0, W); }
    });
  }

  /* ── RENDER LOOP ── */
  function draw() {
    ctx.clearRect(0, 0, W, H);
    motes.forEach(drawMote);
    leaves.forEach(drawLeaf);
  }

  function loop() {
    update();
    draw();
    rafId = requestAnimationFrame(loop);
  }

  /* Start after loader hides */
  window.addEventListener('loaderHidden', () => {
    if (!rafId) loop();
  });
  /* Fallback */
  setTimeout(() => { if (!rafId) loop(); }, 3500);

})();
