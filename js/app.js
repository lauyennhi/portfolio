import { CV_DATA } from "./cv-data.js";
import { ENGRAVINGS } from "../assets/engravings.js";
import { initSakuraCanvases } from "./sakura-canvas.js";

/* ==========================================================================
   Phase 2 Literary Monograph Engine — Claire (Lã Uyển Nhi)
   ========================================================================== */

const state = {
  preloaderDone: false,
  menuOpen: false,
  workspacePaused: false,
  activeExpIndex: 0,
  activeResearchIndex: 0,
  researchPaused: false,
  researchElapsedMs: 0,
  researchDurationMs: 6000,
  resumeLang: "en",
  lastFrameTs: performance.now(),
  sakuraController: null,
};

const qs = (sel, root = document) => root.querySelector(sel);
const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* --------------------------------------------------------------------------
   1. Smooth In-Page Anchor Scrolling
   -------------------------------------------------------------------------- */
function smoothScrollToY(targetY, duration = 740) {
  const startY = window.scrollY;
  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  );
  const clampedTarget = Math.max(0, Math.min(targetY, maxScroll));
  const delta = clampedTarget - startY;
  if (Math.abs(delta) < 2) return;

  const startTs = performance.now();
  const easeOutQuint = (t) => 1 - Math.pow(1 - t, 5);

  function step(now) {
    const t = Math.min(1, (now - startTs) / duration);
    window.scrollTo(0, startY + delta * easeOutQuint(t));
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function extractLocalHash(href) {
  if (!href) return null;
  if (href.startsWith("#")) return href;
  if (href.startsWith("index.html#")) return href.slice("index.html".length);
  return null;
}

function scrollToHash(hash) {
  if (!hash) return;
  if (hash === "#home" || hash === "#top") {
    smoothScrollToY(0);
    return;
  }
  const el = qs(hash);
  if (!el) return;
  const rect = el.getBoundingClientRect();
  smoothScrollToY(window.scrollY + rect.top);
}

/* --------------------------------------------------------------------------
   2. Mount Botanical / Literary Engravings & Calm Sunbeam Canvases
   -------------------------------------------------------------------------- */
function mountEngravingsAndCanvases() {
  const slots = [
    ["#preloader-branch-left", ENGRAVINGS.branchLeft],
    ["#preloader-branch-right", ENGRAVINGS.branchRight],
    ["#preloader-clouds", ENGRAVINGS.clouds],
    ["#hero-branch-left", ENGRAVINGS.branchLeft],
    ["#hero-branch-right", ENGRAVINGS.branchRight],
    ["#hero-clouds", ENGRAVINGS.clouds],
    ["#hero-medallion-svg", ENGRAVINGS.medallionSeal],
    ["#manifesto-clouds", ENGRAVINGS.clouds],
    ["#hill-transition", ENGRAVINGS.hillHorizon],
    ["#about-workspace-svg", ENGRAVINGS.workspaceScene],
    ["#about-silk-frame", ENGRAVINGS.abstractSilk1],
    ["#experience-branch", ENGRAVINGS.branchRight],
    ["#projects-card-workspace", ENGRAVINGS.workspaceScene],
    ["#projects-card-silk", ENGRAVINGS.abstractSilk2],
    ["#research-branch", ENGRAVINGS.branchRight],
    ["#contact-clouds", ENGRAVINGS.clouds],
    ["#contact-branch", ENGRAVINGS.branchStage3],
    ["#footer-branch", ENGRAVINGS.branchNight],
  ];

  for (const [selector, svgMarkup] of slots) {
    const node = qs(selector);
    if (node && typeof svgMarkup === "string") {
      node.innerHTML = svgMarkup;
    }
  }

  state.sakuraController = initSakuraCanvases({
    heroBgCanvas: qs("#hero-bg-canvas"),
    heroFgCanvas: qs("#hero-fg-canvas"),
    footerCanvas: qs("#footer-canvas"),
    medallionCanvas: qs("#medallion-canvas"),
    workspaceCanvas: qs("#workspace-canvas"),
  });
}

/* --------------------------------------------------------------------------
   3. Literary Preloader Gate (0% -> 100% + VISIT / Click / Enter / Escape)
   -------------------------------------------------------------------------- */
function initPreloader() {
  const preloader = qs("#preloader");
  const fillEl = qs("#preloader-bar-fill");
  const percentEl = qs("#preloader-percent");
  const meterEl = qs("#preloader-meter");
  const visitBtn = qs("#preloader-visit");
  if (!preloader || !visitBtn) return;

  // Auto-skip preloader when arriving at a hash section from projects.html / blog.html
  if (window.location.hash && window.location.hash !== "#home") {
    state.preloaderDone = true;
    document.body.classList.remove("is-locked");
    preloader.classList.add("is-dismissed");
    preloader.setAttribute("aria-hidden", "true");
    setTimeout(() => scrollToHash(window.location.hash), 80);
    return;
  }

  const durationMs = 680;
  const startTs = performance.now();

  function revealVisitButton() {
    if (fillEl) fillEl.style.width = "100%";
    if (percentEl) percentEl.textContent = "100%";
    if (meterEl) meterEl.classList.add("is-hidden");
    visitBtn.classList.add("is-ready");
  }

  function unlockSite() {
    if (state.preloaderDone) return;
    state.preloaderDone = true;
    revealVisitButton();
    document.body.classList.remove("is-locked");
    preloader.classList.add("is-dismissed");
    preloader.setAttribute("aria-hidden", "true");
    onScrollUpdate();
  }

  function tickCounter(now) {
    if (state.preloaderDone) return;
    const progress = Math.min(1, (now - startTs) / durationMs);
    const pct = Math.round(progress * 100);
    if (fillEl) fillEl.style.width = `${pct}%`;
    if (percentEl) percentEl.textContent = `${pct}%`;

    if (progress < 1) {
      requestAnimationFrame(tickCounter);
    } else {
      revealVisitButton();
    }
  }

  requestAnimationFrame(tickCounter);

  visitBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    unlockSite();
  });

  preloader.addEventListener("click", unlockSite);

  window.addEventListener("keydown", (e) => {
    if (
      !state.preloaderDone &&
      (e.key === "Enter" || e.key === "Escape" || e.key === " ")
    ) {
      e.preventDefault();
      unlockSite();
    }
  });
}

/* --------------------------------------------------------------------------
   4. Hero Typewriter
   -------------------------------------------------------------------------- */
function initHeroTypewriter() {
  const roleEl = qs("#hero-typewriter");
  const articleEl = qs("#hero-article");
  if (!roleEl) return;

  const roles = CV_DATA.hero.roles;
  let roleIndex = 0;
  let charIndex = roles[0].label.length;
  let deleting = false;

  function stepTypewriter() {
    const current = roles[roleIndex];
    if (articleEl) articleEl.textContent = current.article;

    if (!deleting) {
      charIndex = Math.min(current.label.length, charIndex + 1);
      roleEl.textContent = current.label.slice(0, charIndex);
      if (charIndex >= current.label.length) {
        deleting = true;
        setTimeout(stepTypewriter, 2000);
        return;
      }
      setTimeout(stepTypewriter, 60);
    } else {
      charIndex = Math.max(0, charIndex - 1);
      roleEl.textContent = current.label.slice(0, charIndex);
      if (charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        if (articleEl) articleEl.textContent = roles[roleIndex].article;
        setTimeout(stepTypewriter, 220);
        return;
      }
      setTimeout(stepTypewriter, 30);
    }
  }

  setTimeout(() => {
    deleting = true;
    stepTypewriter();
  }, 2100);
}

/* --------------------------------------------------------------------------
   5. Short Single-Screen Poetic Dark Manifesto
   -------------------------------------------------------------------------- */
let manifestoWordNodes = [];

function initManifesto() {
  const copyEl = qs("#manifesto-copy");
  if (!copyEl) return;

  const frag = document.createDocumentFragment();
  manifestoWordNodes = [];

  CV_DATA.manifesto.segments.forEach((seg, segIdx) => {
    const words = seg.text.split(/\s+/).filter(Boolean);
    words.forEach((word, wIdx) => {
      const span = document.createElement("span");
      span.className = seg.italic
        ? "manifesto-word manifesto-word--italic font-ivy-italic"
        : "manifesto-word";
      span.textContent = word;
      frag.appendChild(span);
      const isVeryLast =
        segIdx === CV_DATA.manifesto.segments.length - 1 &&
        wIdx === words.length - 1;
      if (!isVeryLast) {
        frag.appendChild(document.createTextNode(" "));
      }
      manifestoWordNodes.push(span);
    });
  });

  copyEl.innerHTML = "";
  copyEl.appendChild(frag);
}

function updateManifestoIllumination() {
  const section = qs("#manifesto");
  if (!section || !manifestoWordNodes.length) return;

  const rect = section.getBoundingClientRect();
  const vh = window.innerHeight || 900;
  const totalSpan = rect.height * 0.88 + vh * 0.35;
  const scrolled = vh * 0.82 - rect.top;
  const progress = Math.max(0, Math.min(1, scrolled / totalSpan));
  const litCount = Math.round(progress * manifestoWordNodes.length);

  for (let i = 0; i < manifestoWordNodes.length; i++) {
    manifestoWordNodes[i].classList.toggle("is-lit", i < litCount);
  }
}

/* --------------------------------------------------------------------------
   6. 4-Discipline 3D Wheel + 4 Distinct Per-Skill Interactive Scroll Effects
   -------------------------------------------------------------------------- */
let wheelFaceNodes = [];
let wheelPillNodes = [];
let skillPanelNodes = [];
let wheelRadiusPx = 155;

function buildSkillStageMarkup(disciplines) {
  return disciplines
    .map((d, idx) => {
      const chips = d.skills
        .map((s) => `<span class="skill-chip">${s}</span>`)
        .join("");

      if (d.effectType === "blueprint") {
        const nodesHtml = d.pipeline
          .map(
            (n) => `
            <div class="blueprint-node">
              <span class="blueprint-node__step">STEP ${n.step}</span>
              <span class="blueprint-node__title">${n.title}</span>
              <span class="blueprint-node__sub">${n.sub}</span>
            </div>`
          )
          .join("");
        return `
          <article class="skill-panel ${idx === 0 ? "is-active" : ""}" data-skill-panel="${d.id}">
            <div>
              <svg class="blueprint-svg-line" viewBox="0 0 900 18" preserveAspectRatio="none" aria-hidden="true">
                <path class="blueprint-connector" d="M 12 9 L 888 9" />
                <circle cx="110" cy="9" r="3.5" fill="#141312" />
                <circle cx="335" cy="9" r="3.5" fill="#141312" />
                <circle cx="565" cy="9" r="3.5" fill="#141312" />
                <circle cx="790" cy="9" r="3.5" fill="#141312" />
              </svg>
              <div class="blueprint-flow">${nodesHtml}</div>
            </div>
            <div class="skill-tags-row">${chips}</div>
          </article>`;
      }

      if (d.effectType === "telemetry") {
        const barsHtml = d.dimensions
          .map(
            (dim) => `
            <div class="telemetry-row">
              <span>${dim.name}</span>
              <span class="telemetry-track"><span class="telemetry-fill" style="--bar-pct:${dim.pct}%"></span></span>
              <span>${dim.pct}%</span>
            </div>`
          )
          .join("");
        return `
          <article class="skill-panel skill-panel--dark ${idx === 0 ? "is-active" : ""}" data-skill-panel="${d.id}">
            <div class="telemetry-layout">
              <div class="telemetry-bars">${barsHtml}</div>
              <div class="telemetry-stream">
                <div id="telemetry-live-line">${d.streams[0]}</div>
                <div style="opacity:0.52;margin-top:6px;">${d.streams[1]}</div>
              </div>
            </div>
            <div class="skill-tags-row">${chips}</div>
          </article>`;
      }

      if (d.effectType === "constellation") {
        const notesHtml = d.citations
          .map(
            (c) =>
              `<div class="footnote-item"><strong>${c.ref}</strong>${c.text}</div>`
          )
          .join("");
        return `
          <article class="skill-panel ${idx === 0 ? "is-active" : ""}" data-skill-panel="${d.id}">
            <div class="constellation-layout">
              <div id="constellation-box" class="constellation-svg-box" title="Click to toggle echo-chamber bridging">
                <svg viewBox="0 0 220 105" width="100%" height="96" aria-label="DEQ-EC Echo Chamber Network Constellation">
                  <!-- Left cluster -->
                  <line x1="32" y1="30" x2="62" y2="24" stroke="#141312" stroke-width="0.9" opacity="0.55" />
                  <line x1="32" y1="30" x2="48" y2="68" stroke="#141312" stroke-width="0.9" opacity="0.55" />
                  <line x1="62" y1="24" x2="72" y2="56" stroke="#141312" stroke-width="0.9" opacity="0.55" />
                  <line x1="48" y1="68" x2="72" y2="56" stroke="#141312" stroke-width="0.9" opacity="0.55" />
                  <!-- Right cluster -->
                  <line x1="148" y1="48" x2="172" y2="24" stroke="#141312" stroke-width="0.9" opacity="0.55" />
                  <line x1="148" y1="48" x2="166" y2="76" stroke="#141312" stroke-width="0.9" opacity="0.55" />
                  <line x1="172" y1="24" x2="192" y2="54" stroke="#141312" stroke-width="0.9" opacity="0.55" />
                  <line x1="166" y1="76" x2="192" y2="54" stroke="#141312" stroke-width="0.9" opacity="0.55" />
                  <!-- Cross-exposure equilibrium bridges -->
                  <path class="constellation-bridge" d="M 72 56 Q 110 18 148 48" fill="none" />
                  <path class="constellation-bridge" d="M 62 24 Q 110 86 166 76" fill="none" />
                  <circle cx="110" cy="52" r="4.2" fill="#141312" />
                  <circle cx="32" cy="30" r="3.2" fill="#141312" />
                  <circle cx="62" cy="24" r="3.2" fill="#141312" />
                  <circle cx="48" cy="68" r="3.2" fill="#141312" />
                  <circle cx="72" cy="56" r="3.6" fill="#141312" />
                  <circle cx="148" cy="48" r="3.6" fill="#141312" />
                  <circle cx="172" cy="24" r="3.2" fill="#141312" />
                  <circle cx="166" cy="76" r="3.2" fill="#141312" />
                  <circle cx="192" cy="54" r="3.2" fill="#141312" />
                  <text x="16" y="96" font-family="JetBrains Mono, monospace" font-size="7.5" fill="#141312" opacity="0.65">DEQ-EC EQUILIBRIUM</text>
                </svg>
              </div>
              <div class="footnotes-list">${notesHtml}</div>
            </div>
            <div class="skill-tags-row">${chips}</div>
          </article>`;
      }

      // Effect 4: Golden-Ratio Grid & Figma Wireframe (Design)
      return `
        <article class="skill-panel ${idx === 0 ? "is-active" : ""}" data-skill-panel="${d.id}">
          <div class="golden-layout">
            <div class="golden-canvas-box">
              <div>
                <div style="font-family:var(--font-mono);font-size:10px;letter-spacing:0.14em;opacity:0.58;margin-bottom:4px;">PROPORTION · φ = 1 : 1.618</div>
                <div style="font-family:var(--font-angie);font-size:15px;">Archival Grid &amp; Inclusive Wireframes</div>
                <div style="font-family:var(--font-sans);font-size:11.5px;opacity:0.7;margin-top:2px;">Drag the blue Figma frame above “DESIGN” to inspect live coordinates.</div>
              </div>
              <svg class="golden-ratio-Spiral" viewBox="0 0 130 80" aria-hidden="true">
                <rect x="2" y="2" width="126" height="76" fill="none" stroke="#141312" stroke-width="1" />
                <line x1="78" y1="2" x2="78" y2="78" stroke="#141312" stroke-width="0.8" />
                <line x1="78" y1="49" x2="128" y2="49" stroke="#141312" stroke-width="0.8" />
                <line x1="97" y1="49" x2="97" y2="78" stroke="#141312" stroke-width="0.8" />
                <path d="M 2 78 A 76 76 0 0 1 78 2 A 48 48 0 0 1 128 49 A 29 29 0 0 1 97 78" fill="none" stroke="#141312" stroke-width="1.2" />
              </svg>
            </div>
            <div class="golden-meta">
              “Typography, negative space, and Adaptive Fashion ergonomics composed before code begins.”
            </div>
          </div>
          <div class="skill-tags-row">${chips}</div>
        </article>`;
    })
    .join("");
}

function syncFigmaBoxToDesignFace() {
  const box = qs("#wheel-figma-box");
  const sizeTag = qs("#figma-tag-size");
  // Face index 3 is DESIGN
  const designLabel = wheelFaceNodes[3]?.querySelector(".wheel-face__label");
  if (!box || !designLabel) return;

  const perspectivePx = 1100;
  const scale = perspectivePx / Math.max(420, perspectivePx - wheelRadiusPx);
  const rawW = designLabel.offsetWidth * scale + 38;
  const rawH = designLabel.offsetHeight * scale + 24;
  const maxW = Math.max(200, window.innerWidth - 36);
  const finalW = Math.round(Math.min(maxW, Math.max(210, rawW)));
  const finalH = Math.round(Math.min(180, Math.max(60, rawH)));

  box.style.width = `${finalW}px`;
  box.style.height = `${finalH}px`;
  if (sizeTag) {
    sizeTag.textContent = `${finalW} × ${finalH}`;
  }
}

function initSystemsWheel() {
  const drum = qs("#wheel-drum");
  const pillsWrap = qs("#wheel-pills");
  const stageWrap = qs("#wheel-skill-stage");
  if (!drum) return;

  const disciplines = CV_DATA.wheelDisciplines; // 4 disciplines -> 8 faces at -45deg
  const facesData = [...disciplines, ...disciplines];
  wheelRadiusPx = Math.min(175, Math.max(110, window.innerWidth * 0.13));

  drum.innerHTML = "";
  wheelFaceNodes = facesData.map((d, idx) => {
    const face = document.createElement("div");
    face.className = "wheel-face";
    face.dataset.faceIndex = String(idx);
    const angle = idx * -45;
    face.style.transform = `rotateX(${angle}deg) translateZ(${wheelRadiusPx}px)`;

    if (d.accentPrefix) {
      face.innerHTML = `<span class="wheel-face__label"><span class="text-crimson">${d.accentPrefix}</span><span>${d.restLabel}</span></span>`;
    } else {
      face.innerHTML = `<span class="wheel-face__label">${d.label}</span>`;
    }
    drum.appendChild(face);
    return face;
  });

  if (stageWrap && !stageWrap.dataset.mounted) {
    stageWrap.dataset.mounted = "true";
    stageWrap.innerHTML = buildSkillStageMarkup(disciplines);
    skillPanelNodes = qsa(".skill-panel", stageWrap);

    const constBox = qs("#constellation-box", stageWrap);
    if (constBox) {
      constBox.addEventListener("click", () => {
        constBox.classList.toggle("is-bridged");
      });
    }
  } else if (stageWrap) {
    skillPanelNodes = qsa(".skill-panel", stageWrap);
  }

  wheelPillNodes = [];
  if (pillsWrap) {
    pillsWrap.innerHTML = "";
    disciplines.forEach((d, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wheel-pill-btn" + (idx === 0 ? " is-active" : "");
      btn.textContent = d.label;
      btn.addEventListener("click", () => {
        const track = qs("#systems-wheel");
        if (!track) return;
        const trackTop = window.scrollY + track.getBoundingClientRect().top;
        const scrollable = track.offsetHeight - window.innerHeight;
        const stopFactors = [0.02, 0.05 + 0.85 / 3, 0.05 + (2 * 0.85) / 3, 0.94];
        const factor = stopFactors[idx] ?? idx / Math.max(1, disciplines.length - 1);
        smoothScrollToY(trackTop + scrollable * factor, 600);
      });
      pillsWrap.appendChild(btn);
      wheelPillNodes.push(btn);
    });
  }

  initFigmaDragBox();
  requestAnimationFrame(() => {
    syncFigmaBoxToDesignFace();
    updateSystemsWheel();
  });
}

function initFigmaDragBox() {
  const box = qs("#wheel-figma-box");
  const sizeTag = qs("#figma-tag-size");
  if (!box || box.dataset.bound === "true") return;
  box.dataset.bound = "true";

  let dragging = false;
  let startX = 0;
  let startY = 0;
  let offsetX = 0;
  let offsetY = 0;

  box.addEventListener("pointerdown", (e) => {
    dragging = true;
    startX = e.clientX - offsetX;
    startY = e.clientY - offsetY;
    box.setPointerCapture(e.pointerId);
  });

  box.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    offsetX = Math.max(-160, Math.min(160, e.clientX - startX));
    offsetY = Math.max(-75, Math.min(75, e.clientY - startY));
    box.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
    if (sizeTag) {
      const w = Math.round(box.offsetWidth);
      const h = Math.round(box.offsetHeight);
      sizeTag.textContent = `${w} × ${h} (${offsetX >= 0 ? "+" : ""}${Math.round(offsetX)}, ${offsetY >= 0 ? "+" : ""}${Math.round(offsetY)})`;
    }
  });

  const endDrag = () => {
    dragging = false;
  };
  box.addEventListener("pointerup", endDrag);
  box.addEventListener("pointercancel", endDrag);
}

function updateSystemsWheel() {
  const track = qs("#systems-wheel");
  const drum = qs("#wheel-drum");
  const captionEl = qs("#wheel-caption");
  const figmaBox = qs("#wheel-figma-box");
  if (!track || !drum) return;

  const rect = track.getBoundingClientRect();
  const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
  const rawProgress = Math.max(0, Math.min(1, -rect.top / scrollable));

  // Hold plateaus at top (0..0.05 -> 0deg) and bottom (0.90..1.00 -> 135deg) so DESIGN centers squarely inside #wheel-figma-box
  const wheelProgress = Math.max(0, Math.min(1, (rawProgress - 0.05) / 0.85));
  const drumAngle = wheelProgress * 135;
  drum.style.transform = `rotateX(${drumAngle.toFixed(2)}deg)`;

  const activeFaceIdx = Math.round(drumAngle / 45) % 8;
  const disciplineIdx = activeFaceIdx % CV_DATA.wheelDisciplines.length;
  const activeDiscipline = CV_DATA.wheelDisciplines[disciplineIdx];

  wheelFaceNodes.forEach((node, idx) => {
    const dist = Math.min(
      Math.abs(idx - activeFaceIdx),
      8 - Math.abs(idx - activeFaceIdx)
    );
    node.classList.toggle("is-dim", dist > 0);
  });

  skillPanelNodes.forEach((panel, idx) => {
    panel.classList.toggle("is-active", idx === disciplineIdx);
  });

  // Show draggable Figma wireframe when DESIGN (index 3) is active
  if (figmaBox) {
    figmaBox.classList.toggle("is-hidden", disciplineIdx !== 3);
  }

  if (captionEl && activeDiscipline) {
    captionEl.textContent = activeDiscipline.caption;
  }

  wheelPillNodes.forEach((pill, idx) => {
    pill.classList.toggle("is-active", idx === disciplineIdx);
  });
}

/* --------------------------------------------------------------------------
   7. About Study Scene Toggle + Creative Asymmetric 7-Honors Folio
   -------------------------------------------------------------------------- */
const LAUREL_SVG = `<svg class="honor-laurel" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M16 26c-6-2-10-7.5-10-14 0-3 1.2-5.5 3-7.5M16 26c6-2 10-7.5 10-14 0-3-1.2-5.5-3-7.5"/><circle cx="16" cy="14" r="4.5"/></svg>`;

function initAboutAndHonorsFolio() {
  const bento = qs("#honors-bento");
  if (bento) {
    const sizeClasses = [
      "honor-card--hero",
      "honor-card--ii",
      "honor-card--iii",
      "honor-card--iv",
      "honor-card--v",
      "honor-card--vi",
      "honor-card--vii",
    ];

    bento.innerHTML = CV_DATA.honors
      .map(
        (h, idx) => `
        <article
          class="honor-card ${sizeClasses[idx] || ""}"
          tabindex="0"
          style="transition-delay:${idx * 55}ms"
        >
          <span class="honor-card__roman" aria-hidden="true">${h.roman}</span>
          <div>
            <div class="honor-card__stamp">
              ${h.featured ? LAUREL_SVG : ""}
              <span>FOLIO ${h.roman} · ${h.category}</span>
            </div>
            <h3 class="honor-card__title">${h.title}</h3>
          </div>
          <p class="honor-card__detail">${h.detail}</p>
        </article>`
      )
      .join("");

    const cards = qsa(".honor-card", bento);
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      cards.forEach((c) => io.observe(c));
    } else {
      cards.forEach((c) => c.classList.add("is-revealed"));
    }
  }

  const toggleBtn = qs("#about-play-toggle");
  const stage = qs("#about-workspace-stage");
  if (toggleBtn && stage) {
    toggleBtn.addEventListener("click", () => {
      state.workspacePaused = !state.workspacePaused;
      stage.classList.toggle("is-paused", state.workspacePaused);
      stage.dataset.paused = String(state.workspacePaused);
      if (
        state.sakuraController &&
        typeof state.sakuraController.setWorkspacePlaying === "function"
      ) {
        state.sakuraController.setWorkspacePlaying(!state.workspacePaused);
      }
      toggleBtn.setAttribute("aria-pressed", String(state.workspacePaused));
      toggleBtn.setAttribute(
        "aria-label",
        state.workspacePaused
          ? "Play study scene animation"
          : "Pause study scene animation"
      );
      toggleBtn.textContent = state.workspacePaused ? "▶" : "❚❚";
    });
  }
}

/* --------------------------------------------------------------------------
   8. Experience Accordion (3 Workplaces Only)
   -------------------------------------------------------------------------- */
function renderExperienceDetail(index) {
  const detailEl = qs("#experience-detail");
  if (!detailEl) return;
  const item = CV_DATA.experience[index];
  if (!item) return;

  detailEl.innerHTML = `
    <div class="experience-mark experience-mark--${item.markStyle}">${item.markText}</div>
    <h3 class="experience-role">${item.role}</h3>
    <ul class="experience-bullets">
      ${item.bullets.map((b) => `<li>${b}</li>`).join("")}
    </ul>
    <p class="experience-tags">${item.tags}</p>
    <p class="experience-meta">${item.meta}</p>
  `;
}

function initExperienceAccordion() {
  const tabsWrap = qs("#experience-tabs");
  if (!tabsWrap) return;

  tabsWrap.innerHTML = "";
  const buttons = CV_DATA.experience.map((item, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.role = "tab";
    btn.id = `exp-tab-${item.id}`;
    btn.className = "experience-tab" + (idx === 0 ? " is-active" : "");
    btn.setAttribute("aria-selected", String(idx === 0));
    btn.innerHTML = `
      <span class="experience-tab__org">${item.org}</span>
      <span class="experience-tab__period">${item.periodShort}</span>
    `;

    const activate = () => {
      state.activeExpIndex = idx;
      buttons.forEach((b, bIdx) => {
        b.classList.toggle("is-active", bIdx === idx);
        b.setAttribute("aria-selected", String(bIdx === idx));
      });
      renderExperienceDetail(idx);
    };

    btn.addEventListener("click", activate);
    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        const next = (idx + 1) % buttons.length;
        buttons[next].focus();
        buttons[next].click();
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        const prev = (idx - 1 + buttons.length) % buttons.length;
        buttons[prev].focus();
        buttons[prev].click();
      }
    });

    tabsWrap.appendChild(btn);
    return btn;
  });

  renderExperienceDetail(0);
}

/* --------------------------------------------------------------------------
   9. Home Featured Projects (TRACE EDU, ARE U SURE, VSTYLE) + Preview Lane
   -------------------------------------------------------------------------- */
function buildFallbackProjectSvg(project) {
  return `<svg viewBox="0 0 360 225" xmlns="http://www.w3.org/2000/svg">
    <rect width="360" height="225" fill="#FAF8F5"/>
    <rect x="14" y="14" width="332" height="197" fill="none" stroke="#141312" stroke-width="1" opacity="0.35"/>
    <text x="28" y="44" font-family="JetBrains Mono, monospace" font-size="10" fill="#141312" opacity="0.55">MONOGRAPH PLATE · ${project.number}</text>
    <text x="28" y="120" font-family="Marcellus, serif" font-size="30" fill="#141312">${project.title}</text>
    <line x1="28" y1="140" x2="332" y2="140" stroke="#141312" stroke-width="0.8" opacity="0.28"/>
    <text x="28" y="168" font-family="Cormorant Garamond, serif" font-style="italic" font-size="15" fill="#141312" opacity="0.78">${project.role}</text>
  </svg>`;
}

function initProjectsSection() {
  const rowsWrap = qs("#project-rows");
  const previewCard = qs("#project-preview-card");
  const previewArt = qs("#preview-art");
  if (!rowsWrap) return;

  const featured = CV_DATA.featuredProjects;

  function showPreview(project, activeRow) {
    qsa(".project-row", rowsWrap).forEach((r) =>
      r.classList.toggle("is-active", r === activeRow)
    );
    if (!previewCard) return;

    qs("#preview-index").textContent = `CHAPTER ${project.number}`;
    qs("#preview-year").textContent = project.year;
    qs("#preview-badge").textContent = project.badge;
    qs("#preview-title").textContent = project.subtitle;

    if (previewArt) {
      if (project.previewImage) {
        previewArt.innerHTML = `<img src="${project.previewImage}" alt="${project.title} preview" />`;
      } else if (
        project.previewKey &&
        typeof ENGRAVINGS[project.previewKey] === "string"
      ) {
        previewArt.innerHTML = ENGRAVINGS[project.previewKey];
      } else {
        previewArt.innerHTML = buildFallbackProjectSvg(project);
      }
    }

    previewCard.classList.add("is-visible");
  }

  function hidePreview() {
    qsa(".project-row", rowsWrap).forEach((r) => r.classList.remove("is-active"));
    if (previewCard) previewCard.classList.remove("is-visible");
  }

  rowsWrap.innerHTML = "";
  featured.forEach((project) => {
    const row = document.createElement("a");
    row.href = `projects.html#${project.id}`;
    row.className = "project-row";
    row.dataset.projectId = project.id;
    row.innerHTML = `
      <span class="project-row__title">${project.title}</span>
      <span class="project-row__note">${project.shortNote}</span>
    `;

    row.addEventListener("mouseenter", () => showPreview(project, row));
    row.addEventListener("focus", () => showPreview(project, row));
    row.addEventListener("mouseleave", hidePreview);
    row.addEventListener("blur", hidePreview);

    rowsWrap.appendChild(row);
  });
}

/* --------------------------------------------------------------------------
   10. Enhanced Research Carousel (3D Manuscript Tilt + Image Slots)
   -------------------------------------------------------------------------- */
let researchTabButtons = [];
let researchFillBars = [];

function selectResearchItem(index) {
  const total = CV_DATA.research.length;
  state.activeResearchIndex = ((index % total) + total) % total;
  state.researchElapsedMs = 0;

  const item = CV_DATA.research[state.activeResearchIndex];
  if (!item) return;

  qs("#plate-number").textContent = item.plateNumber;
  qs("#plate-year").textContent = item.year;
  qs("#plate-code").textContent = item.plateCode;
  qs("#plate-stamp").textContent = item.plateStamp;

  // Support ready image: "" photo frame slot
  const photoFrame = qs("#plate-photo-frame");
  const photoImg = qs("#plate-photo-img");
  if (photoFrame && photoImg) {
    if (item.image && item.image.trim()) {
      photoImg.src = item.image;
      photoImg.alt = item.heading;
      photoFrame.classList.remove("is-empty");
    } else {
      photoImg.removeAttribute("src");
      photoImg.alt = "";
      photoFrame.classList.add("is-empty");
    }
  }

  qs("#research-meta-heading").textContent = item.heading;
  qs("#research-meta-sub").textContent = item.subHeading;
  qs("#research-meta-badge").textContent = item.badgeItalic;

  const quoteStage = qs("#research-quote-stage");
  const inkRule = qs("#research-ink-rule");
  if (quoteStage) {
    quoteStage.classList.remove("is-switching");
    void quoteStage.offsetWidth;
    quoteStage.classList.add("is-switching");
  }
  if (inkRule) {
    inkRule.classList.remove("is-animating");
    void inkRule.offsetWidth;
    inkRule.classList.add("is-animating");
  }

  qs("#research-quote").textContent = item.quote;
  qs("#research-venue").textContent = item.venue;

  researchTabButtons.forEach((btn, idx) => {
    const isActive = idx === state.activeResearchIndex;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-selected", String(isActive));
  });

  researchFillBars.forEach((bar, idx) => {
    bar.style.width = idx < state.activeResearchIndex ? "100%" : "0%";
  });
}

function initResearchCarousel() {
  const tabsWrap = qs("#research-tabs");
  const stack = qs("#research-plate-stack");
  const frontPlate = qs("#research-plate-front");
  if (!tabsWrap) return;

  tabsWrap.innerHTML = "";
  researchTabButtons = [];
  researchFillBars = [];

  CV_DATA.research.forEach((item, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.role = "tab";
    btn.className = "research-tab-btn" + (idx === 0 ? " is-active" : "");
    btn.setAttribute("aria-selected", String(idx === 0));
    btn.innerHTML = `
      <span class="research-tab-btn__label">${item.tabLabel}</span>
      <span class="testimonial-track"><span class="testimonial-fill"></span></span>
    `;
    btn.addEventListener("click", () => selectResearchItem(idx));
    tabsWrap.appendChild(btn);
    researchTabButtons.push(btn);
    researchFillBars.push(qs(".testimonial-fill", btn));
  });

  const carouselEl = qs(".research-carousel");
  if (carouselEl) {
    carouselEl.addEventListener("mouseenter", () => {
      state.researchPaused = true;
    });
    carouselEl.addEventListener("mouseleave", () => {
      state.researchPaused = false;
    });
  }

  if (stack && frontPlate) {
    let dragging = false;
    let startX = 0;
    let deltaX = 0;

    stack.addEventListener("pointermove", (e) => {
      if (dragging) {
        deltaX = e.clientX - startX;
        const rot = (deltaX * 0.06).toFixed(2);
        frontPlate.style.transform = `translate3d(${deltaX.toFixed(1)}px, 0, 0) rotate(${rot}deg)`;
        return;
      }
      // Subtle 3D manuscript hover tilt
      const r = stack.getBoundingClientRect();
      const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
      const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
      const tiltY = (nx * 11).toFixed(2);
      const tiltX = (-ny * 11).toFixed(2);
      frontPlate.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    });

    stack.addEventListener("pointerleave", () => {
      if (!dragging) {
        frontPlate.style.transform = "";
      }
    });

    stack.addEventListener("pointerdown", (e) => {
      dragging = true;
      startX = e.clientX;
      deltaX = 0;
      stack.setPointerCapture(e.pointerId);
    });

    const finishPlateDrag = () => {
      if (!dragging) return;
      dragging = false;
      frontPlate.style.transform = "";
      if (Math.abs(deltaX) > 36) {
        selectResearchItem(
          deltaX < 0
            ? state.activeResearchIndex + 1
            : state.activeResearchIndex - 1
        );
      } else if (Math.abs(deltaX) < 5) {
        selectResearchItem(state.activeResearchIndex + 1);
      }
      deltaX = 0;
    };

    stack.addEventListener("pointerup", finishPlateDrag);
    stack.addEventListener("pointercancel", finishPlateDrag);
    stack.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") {
        e.preventDefault();
        selectResearchItem(state.activeResearchIndex + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        selectResearchItem(state.activeResearchIndex - 1);
      }
    });
  }

  selectResearchItem(0);
}

/* --------------------------------------------------------------------------
   11. Contact Mad-Libs Form + Clipboard Copy
   -------------------------------------------------------------------------- */
function copyTextFallback(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  document.execCommand("copy");
  document.body.removeChild(ta);
}

function initContactSection() {
  const copyBtn = qs("#copy-email-btn");
  const form = qs("#contact-form");
  const statusEl = qs("#contact-status");

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = CV_DATA.contact.email;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          copyTextFallback(email);
        }
      } catch {
        copyTextFallback(email);
      }
      copyBtn.textContent = "COPIED ✓";
      copyBtn.classList.add("is-copied");
      setTimeout(() => {
        copyBtn.textContent = "COPY";
        copyBtn.classList.remove("is-copied");
      }, 2200);
    });
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (qs("#contact-name")?.value || "").trim() || "A Collaborator";
      const company = (qs("#contact-company")?.value || "").trim();
      const topic =
        (qs("#contact-topic")?.value || "").trim() ||
        "AI Solutions & Research Collaboration";
      const senderEmail = (qs("#contact-email")?.value || "").trim();

      const subject = encodeURIComponent(
        `Monograph Inquiry from ${name}${company ? ` (${company})` : ""}`
      );
      const bodyLines = [
        `Hi Nhi,`,
        ``,
        `I'm ${name}${company ? ` from ${company}` : ""}.`,
        `I'd like to talk about: ${topic}.`,
        senderEmail ? `Reach me at: ${senderEmail}` : ``,
      ].filter(Boolean);
      const mailtoHref = `mailto:${CV_DATA.contact.email}?subject=${subject}&body=${encodeURIComponent(bodyLines.join("\n"))}`;

      if (statusEl) {
        statusEl.textContent = `Draft ready for ${CV_DATA.contact.email} — opening your mail client.`;
      }

      const tempLink = document.createElement("a");
      tempLink.href = mailtoHref;
      tempLink.style.display = "none";
      document.body.appendChild(tempLink);
      tempLink.click();
      document.body.removeChild(tempLink);
    });
  }
}

/* --------------------------------------------------------------------------
   12. Footer Staggered Wordmark (CLAIRE / LÃ UYỂN NHI) + Back to Top
   -------------------------------------------------------------------------- */
function initFooter() {
  const wrapWord = (el, baseIdx = 0) => {
    if (!el) return;
    const text = (el.textContent || "").normalize("NFC");
    const chars = Array.from(text);
    el.innerHTML = chars
      .map((ch, idx) =>
        ch === " "
          ? `<span class="fw-space">&nbsp;</span>`
          : `<span class="fw-letter" style="--letter-index:${baseIdx + idx}">${ch}</span>`
      )
      .join("");
  };

  wrapWord(qs("#footer-wordmark-top"), 0);
  wrapWord(qs("#footer-wordmark-bottom"), 6);

  const topBtn = qs("#back-to-top-btn");
  if (topBtn) {
    topBtn.addEventListener("click", () => smoothScrollToY(0, 820));
  }
}

/* --------------------------------------------------------------------------
   13. Bilingual Resumé Modal (English | Tiếng Việt + PDF Downloads + Print)
   -------------------------------------------------------------------------- */
function openModal(id) {
  const modal = qs(`#${id}`);
  if (!modal) return;
  modal.classList.add("is-open");
  if (id === "resume-modal") {
    document.body.classList.add("resume-modal-open");
  }
}

function closeModal(id) {
  const modal = qs(`#${id}`);
  if (!modal) return;
  modal.classList.remove("is-open");
  if (id === "resume-modal") {
    document.body.classList.remove("resume-modal-open");
  }
}

function renderResumeSheet(lang = "en") {
  state.resumeLang = lang;
  const content = qs("#resume-modal-content");
  if (!content) return;

  const data = lang === "vi" ? CV_DATA.resumeVi : CV_DATA.resumeEn;

  qsa("[data-resume-lang]").forEach((btn) => {
    const active = btn.dataset.resumeLang === lang;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  content.innerHTML = `
    <div id="resume-printable" class="cv-sheet">
      <header class="cv-sheet__header">
        <h2 class="cv-sheet__name">${data.name}</h2>
        <p class="cv-sheet__subtitle">${data.subtitle}</p>
        <p class="cv-sheet__contacts">
          ${data.location} &nbsp;|&nbsp;
          ${CV_DATA.contact.phoneDisplay} &nbsp;|&nbsp;
          <a href="mailto:${CV_DATA.contact.email}">${CV_DATA.contact.email}</a> &nbsp;|&nbsp;
          <a href="${CV_DATA.contact.linkedinUrl}" target="_blank" rel="noopener noreferrer">${CV_DATA.contact.linkedinDisplay}</a> &nbsp;|&nbsp;
          <a href="${CV_DATA.contact.githubUrl}" target="_blank" rel="noopener noreferrer">${CV_DATA.contact.githubDisplay}</a>
        </p>
      </header>

      <section class="cv-sec">
        <h3 class="cv-sec__title">${data.sections.education}</h3>
        <div class="cv-entry">
          <div class="cv-entry__row">
            <span>${data.education.university}</span>
            <span>${data.education.expected}</span>
          </div>
          <p class="cv-entry__sub">${data.education.degree} — <strong>${data.education.gpa}</strong></p>
          <p style="font-size:13px;margin:4px 0 8px;color:rgba(20,19,18,0.8);">
            <strong>${data.education.concentrationLabel}:</strong> ${data.education.concentration}
          </p>
          <p style="font-size:12.5px;font-weight:600;margin:6px 0 4px;">${data.sections.honors}:</p>
          <ul class="cv-entry__bullets">
            ${data.education.honors.map((h) => `<li>${h}</li>`).join("")}
          </ul>
        </div>
      </section>

      <section class="cv-sec">
        <h3 class="cv-sec__title">${data.sections.experience}</h3>
        ${data.experience
          .map(
            (exp) => `
          <div class="cv-entry">
            <div class="cv-entry__row">
              <span>${exp.org} — ${exp.role}</span>
              <span>${exp.period}</span>
            </div>
            <ul class="cv-entry__bullets">
              ${exp.bullets.map((b) => `<li>${b}</li>`).join("")}
            </ul>
          </div>`
          )
          .join("")}
      </section>

      <section class="cv-sec">
        <h3 class="cv-sec__title">${data.sections.projects}</h3>
        ${data.projects
          .map(
            (proj) => `
          <div class="cv-entry">
            <div class="cv-entry__row">
              <span>${proj.title}</span>
              <span>${proj.year}</span>
            </div>
            <ul class="cv-entry__bullets">
              ${proj.bullets.map((d) => `<li>${d}</li>`).join("")}
            </ul>
          </div>`
          )
          .join("")}
      </section>

      <section class="cv-sec">
        <h3 class="cv-sec__title">${data.sections.research}</h3>
        <ul class="cv-entry__bullets">
          ${data.publications
            .map((pub) => `<li><strong>${pub.quote}</strong> — ${pub.venue}</li>`)
            .join("")}
        </ul>
      </section>

      <section class="cv-sec" style="margin-bottom:0;">
        <h3 class="cv-sec__title">${data.sections.skills}</h3>
        <ul class="cv-entry__bullets">
          ${data.skills
            .map((s) => `<li><strong>${s.label}:</strong> ${s.value}</li>`)
            .join("")}
        </ul>
      </section>
    </div>
  `;
}

function initModalsAndNavigation() {
  renderResumeSheet("en");

  qsa("[data-resume-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      renderResumeSheet(btn.dataset.resumeLang || "en");
    });
  });

  qsa("[data-open-resume]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setMenuOpen(false);
      openModal("resume-modal");
    });
  });

  qsa("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", () => {
      closeModal(el.dataset.closeModal);
    });
  });

  const printBtn = qs("#print-resume-btn");
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  const menuDock = qs("#menu-dock");
  const menuToggle = qs("#menu-toggle");
  if (menuToggle && menuDock) {
    menuToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      setMenuOpen(!state.menuOpen);
    });
  }

  document.addEventListener("click", (e) => {
    if (state.menuOpen && menuDock && !menuDock.contains(e.target)) {
      setMenuOpen(false);
    }
  });

  // Intercept in-page hash links (#... or index.html#...) while allowing multi-page navigation
  qsa("a[href]").forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const href = anchor.getAttribute("href");
      const localHash = extractLocalHash(href);
      if (!localHash) return;
      e.preventDefault();
      setMenuOpen(false);
      scrollToHash(localHash);
    });
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setMenuOpen(false);
      closeModal("resume-modal");
    }
  });
}

function setMenuOpen(open) {
  state.menuOpen = Boolean(open);
  const menuDock = qs("#menu-dock");
  const menuToggle = qs("#menu-toggle");
  if (menuDock) menuDock.classList.toggle("is-open", state.menuOpen);
  if (menuToggle) menuToggle.setAttribute("aria-expanded", String(state.menuOpen));
  document.body.classList.toggle(
    "dock-visible",
    state.preloaderDone &&
      (window.scrollY > (window.innerHeight || 900) * 0.5 || state.menuOpen)
  );
}

/* --------------------------------------------------------------------------
   14. Scroll Telemetry: Parallax, Dark Chrome Inversion & Active Nav
   -------------------------------------------------------------------------- */
function onScrollUpdate() {
  const scrollY = window.scrollY;
  const vh = window.innerHeight || 900;

  document.body.classList.toggle(
    "dock-visible",
    state.preloaderDone && (scrollY > vh * 0.5 || state.menuOpen)
  );

  const leftBranch = qs("#hero-parallax-left");
  const rightBranch = qs("#hero-parallax-right");
  if (scrollY < vh * 1.6) {
    if (leftBranch) {
      leftBranch.style.transform = `translate3d(0, ${(scrollY * -0.1).toFixed(1)}px, 0)`;
    }
    if (rightBranch) {
      rightBranch.style.transform = `translate3d(0, ${(scrollY * -0.15).toFixed(1)}px, 0)`;
    }
  }

  updateManifestoIllumination();
  updateSystemsWheel();

  const manifesto = qs("#manifesto");
  const mainSurface = qs("#main-content");
  const dockY = vh - 44;
  const ribbonY = vh * 0.5;

  let manifestoAtDock = false;
  let manifestoAtRibbon = false;
  if (manifesto) {
    const mRect = manifesto.getBoundingClientRect();
    manifestoAtDock = mRect.top <= dockY && mRect.bottom >= dockY;
    manifestoAtRibbon = mRect.top <= ribbonY && mRect.bottom >= ribbonY;
  }

  let footerUncoveredAtDock = false;
  let footerUncoveredAtRibbon = false;
  let footerWordmarkVisible = false;
  if (mainSurface) {
    const mainRect = mainSurface.getBoundingClientRect();
    footerUncoveredAtDock = mainRect.bottom <= dockY;
    footerUncoveredAtRibbon = mainRect.bottom <= ribbonY;
    footerWordmarkVisible = mainRect.bottom <= vh * 0.78;
  }

  const dockDark = manifestoAtDock || footerUncoveredAtDock;
  const ribbonDark = manifestoAtRibbon || footerUncoveredAtRibbon;

  document.body.dataset.dockDark = String(dockDark);
  document.body.dataset.ribbonDark = String(ribbonDark);
  document.body.dataset.navDark = String(dockDark || ribbonDark);

  const footerWordmark = qs("#footer-wordmark");
  if (footerWordmark) {
    footerWordmark.classList.toggle("is-revealed", footerWordmarkVisible);
    footerWordmark.dataset.fwReady = String(footerWordmarkVisible);
  }

  const sectionOrder = ["home", "research", "contact"];
  let currentSection = "home";
  for (const id of sectionOrder) {
    const sec = qs(`#${id}`);
    if (sec && sec.getBoundingClientRect().top <= vh * 0.42) {
      currentSection = id;
    }
  }

  qsa("[data-nav-link]").forEach((link) => {
    link.classList.toggle("is-active", link.dataset.navLink === currentSection);
  });
  qsa("[data-top-link]").forEach((link) => {
    link.classList.toggle("is-active", link.dataset.topLink === currentSection);
  });
}

/* --------------------------------------------------------------------------
   15. Master Animation Loop (Research Auto-Advance + AI Stream Cycling)
   -------------------------------------------------------------------------- */
function startMasterRaf() {
  state.lastFrameTs = performance.now();
  let streamTick = 0;

  function frame(now) {
    const dt = Math.min(100, Math.max(0, now - state.lastFrameTs));
    state.lastFrameTs = now;

    if (state.preloaderDone && !state.researchPaused && researchFillBars.length) {
      state.researchElapsedMs += dt;
      const pct = Math.min(
        100,
        (state.researchElapsedMs / state.researchDurationMs) * 100
      );
      const activeBar = researchFillBars[state.activeResearchIndex];
      if (activeBar) {
        activeBar.style.width = `${pct.toFixed(1)}%`;
      }
      if (state.researchElapsedMs >= state.researchDurationMs) {
        selectResearchItem(state.activeResearchIndex + 1);
      }
    }

    // Subtle live prompt stream ticker on AI SOLUTION panel
    streamTick += dt;
    if (streamTick > 3200) {
      streamTick = 0;
      const liveEl = qs("#telemetry-live-line");
      const aiDisc = CV_DATA.wheelDisciplines[1];
      if (liveEl && aiDisc && aiDisc.streams?.length) {
        const nextIdx =
          (aiDisc.streams.indexOf(liveEl.textContent) + 1) %
          aiDisc.streams.length;
        liveEl.textContent = aiDisc.streams[nextIdx];
      }
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

/* --------------------------------------------------------------------------
   Bootstrap
   -------------------------------------------------------------------------- */
function bootstrap() {
  mountEngravingsAndCanvases();
  initPreloader();
  initHeroTypewriter();
  initManifesto();
  initSystemsWheel();
  initAboutAndHonorsFolio();
  initExperienceAccordion();
  initProjectsSection();
  initResearchCarousel();
  initContactSection();
  initFooter();
  initModalsAndNavigation();

  window.addEventListener("scroll", onScrollUpdate, { passive: true });
  window.addEventListener("resize", () => {
    initSystemsWheel();
    onScrollUpdate();
  });

  onScrollUpdate();
  startMasterRaf();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap);
} else {
  bootstrap();
}
