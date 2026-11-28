/**
 * Quiet Literary Monograph — Sunbeam Dust Motes & Archival Study Motion Engine
 * Calm, sparse 60fps HiDPI HTML5 Canvas simulations:
 *  - heroBgCanvas: Sparse warm sunbeam dust motes drifting calmly on archival paper
 *  - heroFgCanvas: Whisper-thin dust motes & rare delicate pressed-ginkgo silhouettes
 *  - footerCanvas: Serene luminous ivory motes & rare hairline ginkgo on night footer
 *  - medallionCanvas: Slow rotary Ex-Libris & Abelson-Sussman circular motto ring
 *  - workspaceCanvas: Breathing warm study lamp pool, dust motes & quiet writing cursor
 */

const MEDALLION_MOTTO =
  'EX LIBRIS · CLAIRE LÃ UYỂN NHI · LEGERE · SCRIBERE · COGITARE  •  TO READ IS TO LISTEN; TO WRITE IS TO THINK  •  ';

function rand(min, max) {
  return min + Math.random() * (max - min);
}

/**
 * Draws a serene warm sunbeam dust mote with soft radial glow.
 */
function drawSunbeamMote(ctx, radius, colorRgb, alpha) {
  ctx.save();
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 2.4);
  grad.addColorStop(0, `rgba(${colorRgb}, ${alpha.toFixed(3)})`);
  grad.addColorStop(0.45, `rgba(${colorRgb}, ${(alpha * 0.52).toFixed(3)})`);
  grad.addColorStop(1, `rgba(${colorRgb}, 0)`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws an ultra-delicate hairline pressed Ginkgo biloba leaf silhouette.
 */
function drawGinkgoSilhouette(ctx, size, strokeColor, fillColor, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.42);
  ctx.lineTo(0, 0);
  ctx.bezierCurveTo(-size * 0.25, -size * 0.34, -size * 0.82, -size * 0.52, -size * 0.86, -size * 0.88);
  ctx.bezierCurveTo(-size * 0.62, -size * 1.08, -size * 0.22, -size * 1.08, -size * 0.08, -size * 0.88);
  ctx.lineTo(0, -size * 0.66);
  ctx.lineTo(size * 0.08, -size * 0.88);
  ctx.bezierCurveTo(size * 0.22, -size * 1.08, size * 0.62, -size * 1.08, size * 0.86, -size * 0.88);
  ctx.bezierCurveTo(size * 0.82, -size * 0.52, size * 0.25, -size * 0.34, 0, 0);
  ctx.closePath();

  if (fillColor) {
    ctx.fillStyle = fillColor;
    ctx.fill();
  }
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = Math.max(0.5, size * 0.045);
  ctx.stroke();

  // Two minimalist dichotomous center veins
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.06);
  ctx.quadraticCurveTo(-size * 0.22, -size * 0.45, -size * 0.42, -size * 0.82);
  ctx.moveTo(0, -size * 0.06);
  ctx.quadraticCurveTo(size * 0.22, -size * 0.45, size * 0.42, -size * 0.82);
  ctx.lineWidth = Math.max(0.32, size * 0.025);
  ctx.globalAlpha = alpha * 0.55;
  ctx.stroke();
  ctx.restore();
}

/**
 * Manages HiDPI sizing & IntersectionObserver visibility for a single canvas.
 */
function createCanvasController(canvas, onDraw) {
  if (!canvas || typeof canvas.getContext !== 'function') return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const state = {
    canvas,
    ctx,
    width: 0,
    height: 0,
    dpr: 1,
    visible: true,
    onDraw,
  };

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width || canvas.clientWidth || canvas.width || 300));
    const h = Math.max(1, Math.round(rect.height || canvas.clientHeight || canvas.height || 150));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (w !== state.width || h !== state.height || dpr !== state.dpr) {
      state.width = w;
      state.height = h;
      state.dpr = dpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  resize();

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
  }
  window.addEventListener('resize', resize, { passive: true });

  let intersectionObserver = null;
  if (typeof IntersectionObserver !== 'undefined') {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          state.visible = entry.isIntersecting;
        }
      },
      { rootMargin: '120px 0px' }
    );
    intersectionObserver.observe(canvas);
  }

  state.cleanup = () => {
    if (resizeObserver) resizeObserver.disconnect();
    if (intersectionObserver) intersectionObserver.disconnect();
    window.removeEventListener('resize', resize);
  };

  return state;
}

/**
 * Creates a calm, sparse literary sunbeam mote + rare pressed-ginkgo drift pool.
 */
function createMonographDriftPool({
  moteCount,
  ginkgoCount,
  moteColorRgb,
  strokeColor,
  fillColor,
  alphaMin,
  alphaMax,
  mouseInfluence = 0,
}) {
  const particles = [];

  function spawnMote(w, h, initial = false) {
    return {
      kind: 'mote',
      x: rand(0, w),
      y: initial ? rand(0, h) : rand(h * 0.25, h + 16),
      size: rand(1.1, 2.8),
      vx: rand(-0.08, 0.14),
      vy: rand(-0.22, -0.06),
      swayFreq: rand(0.00035, 0.0009),
      phase: rand(0, Math.PI * 2),
      alpha: rand(alphaMin, alphaMax),
      pulseFreq: rand(0.0006, 0.0014),
    };
  }

  function spawnGinkgo(w, h, initial = false) {
    return {
      kind: 'ginkgo',
      x: initial ? rand(w * 0.1, w * 0.92) : rand(w * 0.15, w + 40),
      y: initial ? rand(0, h) : rand(-60, -18),
      size: rand(9, 14),
      vx: rand(-0.24, -0.06),
      vy: rand(0.14, 0.34),
      rot: rand(-0.5, 0.5),
      vRot: rand(-0.004, 0.004),
      swayFreq: rand(0.0004, 0.0009),
      phase: rand(0, Math.PI * 2),
      alpha: rand(alphaMin * 0.95, alphaMax),
    };
  }

  return function draw(ctx, w, h, dt, now, pointer) {
    if (particles.length === 0) {
      for (let i = 0; i < moteCount; i++) particles.push(spawnMote(w, h, true));
      for (let i = 0; i < ginkgoCount; i++) particles.push(spawnGinkgo(w, h, true));
    }

    ctx.clearRect(0, 0, w, h);
    const step = Math.min(dt, 48) / 16.6667;
    const breeze = pointer.active ? (pointer.nx - 0.5) * mouseInfluence : 0;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      if (p.kind === 'mote') {
        p.x += (p.vx + Math.sin(now * p.swayFreq + p.phase) * 0.08 + breeze * 0.4) * step;
        p.y += p.vy * step;

        if (p.y < -16 || p.x < -20 || p.x > w + 20) {
          particles[i] = spawnMote(w, h, false);
          continue;
        }

        const shimmer = 0.65 + 0.35 * Math.sin(now * p.pulseFreq + p.phase);
        ctx.save();
        ctx.translate(p.x, p.y);
        drawSunbeamMote(ctx, p.size, moteColorRgb, p.alpha * shimmer);
        ctx.restore();
      } else {
        p.x += (p.vx + Math.sin(now * p.swayFreq + p.phase) * 0.18 + breeze) * step;
        p.y += p.vy * step;
        p.rot += p.vRot * step;

        if (p.y > h + 32 || p.x < -48 || p.x > w + 64) {
          particles[i] = spawnGinkgo(w, h, false);
          continue;
        }

        const glide = 0.78 + 0.22 * Math.cos(now * 0.0008 + p.phase);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, glide);
        drawGinkgoSilhouette(ctx, p.size, strokeColor, fillColor, p.alpha);
        ctx.restore();
      }
    }
  };
}

/**
 * Draws a calm, slow-rotating Ex-Libris literary quote halo & compass ticks on medallionCanvas.
 */
function createMedallionDrawer() {
  let angle = 0;

  return function draw(ctx, w, h, dt, now) {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(w, h) * 0.47;
    if (r < 12) return;

    angle += (Math.min(dt, 48) / 1000) * 0.075;

    ctx.save();
    ctx.strokeStyle = 'rgba(20, 19, 18, 0.22)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.99, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(20, 19, 18, 0.14)';
    ctx.setLineDash([2, 5]);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.81, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const textRadius = r * 0.90;
    const fontSize = Math.max(5.5, Math.min(8.8, r * 0.082));
    ctx.font = `400 ${fontSize}px "JetBrains Mono", "Cormorant Garamond", serif`;
    ctx.fillStyle = 'rgba(20, 19, 18, 0.62)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const chars = MEDALLION_MOTTO.split('');
    const stepAngle = (Math.PI * 2) / chars.length;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    for (let i = 0; i < chars.length; i++) {
      const charAngle = i * stepAngle - Math.PI / 2;
      ctx.save();
      ctx.rotate(charAngle + Math.PI / 2);
      ctx.translate(0, -textRadius);
      ctx.fillText(chars[i], 0, 0);
      ctx.restore();
    }
    ctx.restore();

    // Subtle counter-rotating 8-point archival compass dots
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-angle * 0.55);
    const orbitR = r * 0.73;
    const pulse = 0.35 + 0.18 * Math.sin(now * 0.0014);
    ctx.fillStyle = `rgba(125, 25, 25, ${pulse.toFixed(2)})`;
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * orbitR, Math.sin(a) * orbitR, Math.max(0.9, r * 0.015), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  };
}

/**
 * Draws serene breathing study-lamp glow, slow dust motes & quiet writing cursor on workspaceCanvas.
 */
function createWorkspaceDrawer(isPausedFn) {
  const motes = Array.from({ length: 14 }, () => ({
    x: rand(0.14, 0.72),
    y: rand(0.22, 0.84),
    r: rand(0.8, 1.7),
    vx: rand(-0.000012, 0.000018),
    vy: rand(-0.00002, -0.000006),
    phase: rand(0, Math.PI * 2),
  }));

  const manuscriptRows = Array.from({ length: 6 }, (_, i) => ({
    yFrac: 0.43 + i * 0.03,
    wFrac: rand(0.06, 0.12),
    indent: i % 3 === 1 ? 0.012 : 0,
    speed: rand(0.0006, 0.0012),
    phase: rand(0, Math.PI * 2),
  }));

  let simTime = 0;

  return function draw(ctx, w, h, dt) {
    const paused = isPausedFn();
    if (!paused) {
      simTime += Math.min(dt, 48);
    }

    ctx.clearRect(0, 0, w, h);

    // 1. Warm amber-ivory study lamp breathing glow
    const lampX = w * 0.25;
    const lampY = h * 0.36;
    const breathe = 0.94 + 0.06 * Math.sin(simTime * 0.0011);
    const glowR = Math.max(w, h) * 0.54 * breathe;

    const grad = ctx.createRadialGradient(lampX, lampY, 2, lampX, lampY, glowR);
    grad.addColorStop(0, `rgba(247, 240, 223, ${(0.21 * breathe).toFixed(3)})`);
    grad.addColorStop(0.42, `rgba(222, 212, 194, ${(0.07 * breathe).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 2. Calm laptop writing lines & gentle blinking editorial cursor
    const screenX = w * 0.565;
    for (let i = 0; i < manuscriptRows.length; i++) {
      const row = manuscriptRows[i];
      const shimmer = 0.22 + 0.28 * (0.5 + 0.5 * Math.sin(simTime * row.speed + row.phase));
      const rx = screenX + w * row.indent;
      const ry = h * row.yFrac;
      const rw = w * row.wFrac;

      ctx.fillStyle = `rgba(247, 244, 238, ${shimmer.toFixed(3)})`;
      ctx.fillRect(rx, ry, rw, Math.max(1.4, h * 0.0045));

      if (i === 3) {
        const cursorOn = Math.floor(simTime / 620) % 2 === 0;
        if (cursorOn) {
          ctx.fillStyle = 'rgba(247, 244, 238, 0.82)';
          ctx.fillRect(rx + rw + 3, ry - 1, 1.8, Math.max(5, h * 0.013));
        }
      }
    }

    // 3. Sparse dust motes drifting upward through lamp light
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      if (!paused) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < 0.16) {
          m.y = 0.86;
          m.x = rand(0.14, 0.68);
        }
        if (m.x < 0.08) m.x = 0.72;
        if (m.x > 0.76) m.x = 0.12;
      }
      const alpha = 0.10 + 0.16 * (0.5 + 0.5 * Math.sin(simTime * 0.0014 + m.phase));
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(247, 244, 238, ${alpha.toFixed(3)})`;
      ctx.fill();
    }
  };
}

/**
 * Initializes all portfolio HTML5 canvas calm sunbeam & study motion layers.
 * Preserves exact Phase 1/2 export signature.
 *
 * @param {Object} options
 * @param {HTMLCanvasElement|null} [options.heroBgCanvas]
 * @param {HTMLCanvasElement|null} [options.heroFgCanvas]
 * @param {HTMLCanvasElement|null} [options.footerCanvas]
 * @param {HTMLCanvasElement|null} [options.medallionCanvas]
 * @param {HTMLCanvasElement|null} [options.workspaceCanvas]
 * @returns {{ destroy: () => void, setWorkspacePlaying: (playing: boolean) => void }}
 */
export function initSakuraCanvases({
  heroBgCanvas = null,
  heroFgCanvas = null,
  footerCanvas = null,
  medallionCanvas = null,
  workspaceCanvas = null,
} = {}) {
  const controllers = [];
  let workspaceManualPaused = false;

  const pointer = {
    nx: 0.5,
    ny: 0.5,
    active: false,
  };

  function handlePointerMove(e) {
    pointer.nx = e.clientX / Math.max(1, window.innerWidth);
    pointer.ny = e.clientY / Math.max(1, window.innerHeight);
    pointer.active = true;
  }

  window.addEventListener('pointermove', handlePointerMove, { passive: true });

  // Hero BG: 8 sparse warm archival sunbeam motes (opacity 0.07–0.14)
  if (heroBgCanvas) {
    const ctrl = createCanvasController(
      heroBgCanvas,
      createMonographDriftPool({
        moteCount: 8,
        ginkgoCount: 0,
        moteColorRgb: '140, 122, 98',
        strokeColor: '#141312',
        fillColor: 'rgba(250, 248, 245, 0.5)',
        alphaMin: 0.07,
        alphaMax: 0.14,
        mouseInfluence: 0.12,
      })
    );
    if (ctrl) controllers.push(ctrl);
  }

  // Hero FG: 5 soft dust motes + 3 rare delicate pressed-ginkgo silhouettes (total Hero = 16)
  if (heroFgCanvas) {
    const ctrl = createCanvasController(
      heroFgCanvas,
      createMonographDriftPool({
        moteCount: 5,
        ginkgoCount: 3,
        moteColorRgb: '92, 82, 70',
        strokeColor: '#141312',
        fillColor: 'rgba(250, 248, 245, 0.72)',
        alphaMin: 0.08,
        alphaMax: 0.17,
        mouseInfluence: 0.22,
      })
    );
    if (ctrl) controllers.push(ctrl);
  }

  // Footer: 12 serene warm ivory motes + 3 delicate hairline ginkgo silhouettes (total = 15)
  if (footerCanvas) {
    const ctrl = createCanvasController(
      footerCanvas,
      createMonographDriftPool({
        moteCount: 12,
        ginkgoCount: 3,
        moteColorRgb: '247, 244, 238',
        strokeColor: '#F7F4EE',
        fillColor: 'rgba(247, 244, 238, 0.04)',
        alphaMin: 0.08,
        alphaMax: 0.18,
        mouseInfluence: 0.16,
      })
    );
    if (ctrl) controllers.push(ctrl);
  }

  if (medallionCanvas) {
    const ctrl = createCanvasController(medallionCanvas, createMedallionDrawer());
    if (ctrl) controllers.push(ctrl);
  }

  if (workspaceCanvas) {
    const isPaused = () =>
      workspaceManualPaused ||
      workspaceCanvas.dataset.paused === 'true' ||
      Boolean(workspaceCanvas.closest('[data-paused="true"]'));

    const ctrl = createCanvasController(workspaceCanvas, createWorkspaceDrawer(isPaused));
    if (ctrl) controllers.push(ctrl);
  }

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let rafId = null;
  let lastTime = performance.now();
  let destroyed = false;

  function tick(now) {
    if (destroyed) return;
    const dt = Math.max(0, now - lastTime);
    lastTime = now;

    for (let i = 0; i < controllers.length; i++) {
      const c = controllers[i];
      if (!c.visible) continue;
      c.onDraw(c.ctx, c.width, c.height, dt, now, pointer);
    }

    if (!prefersReducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  if (controllers.length > 0) {
    rafId = window.requestAnimationFrame(tick);
  }

  return {
    setWorkspacePlaying(playing) {
      workspaceManualPaused = !playing;
    },
    destroy() {
      destroyed = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      window.removeEventListener('pointermove', handlePointerMove);
      for (let i = 0; i < controllers.length; i++) {
        controllers[i].cleanup();
      }
      controllers.length = 0;
    },
  };
}
