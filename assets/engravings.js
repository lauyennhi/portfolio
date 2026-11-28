/**
 * Quiet Literary Monograph — Archival Copperplate & Botanical Engraving Assets
 * Pressed Ginkgo & Olive Herbarium Specimens, Ex-Libris Bookplate Seal,
 * Fountain Pen Engraving, Open Monograph Contours, Folded Linen & Rag Paper,
 * Quiet Writer's Study Chiaroscuro, and 4 Bespoke Project Monograph Plates.
 *
 * Exports both `ENGRAVINGS` object and all 14 individual named SVG constants.
 */

const fmt = (n) => Number(n.toFixed(2));

/**
 * Renders a delicate minimalist pressed Ginkgo biloba fan leaf with fine
 * dichotomous radiating copperplate veins and central apical cleft.
 */
function renderGinkgoLeaf({
  x,
  y,
  size = 44,
  rot = 0,
  stroke = '#141312',
  fill = '#FAF8F5',
  shade = 'rgba(20,19,18,0.06)',
}) {
  const s = size;
  const fanD = [
    `M 0 0`,
    `C ${fmt(-s * 0.24)} ${fmt(-s * 0.34)}, ${fmt(-s * 0.84)} ${fmt(-s * 0.54)}, ${fmt(-s * 0.92)} ${fmt(-s * 0.92)}`,
    `C ${fmt(-s * 0.68)} ${fmt(-s * 1.14)}, ${fmt(-s * 0.24)} ${fmt(-s * 1.16)}, ${fmt(-s * 0.08)} ${fmt(-s * 0.96)}`,
    `L 0 ${fmt(-s * 0.72)}`,
    `L ${fmt(s * 0.08)} ${fmt(-s * 0.96)}`,
    `C ${fmt(s * 0.24)} ${fmt(-s * 1.16)}, ${fmt(s * 0.68)} ${fmt(-s * 1.14)}, ${fmt(s * 0.92)} ${fmt(-s * 0.92)}`,
    `C ${fmt(s * 0.84)} ${fmt(-s * 0.54)}, ${fmt(s * 0.24)} ${fmt(-s * 0.34)}, 0 0 Z`,
  ].join(' ');

  const veins = [];
  for (let i = -5; i <= 5; i++) {
    if (i === 0) continue;
    const t = i / 5;
    const ex = t * s * 0.78;
    const ey = -s * (0.98 - Math.abs(t) * 0.14);
    const cx = t * s * 0.34;
    const cy = -s * 0.48;
    veins.push(
      `<path d="M 0 ${fmt(-s * 0.06)} Q ${fmt(cx)} ${fmt(cy)} ${fmt(ex)} ${fmt(ey)}" fill="none" stroke="${stroke}" stroke-width="${fmt(Math.max(0.32, s * 0.009))}" opacity="0.46" stroke-linecap="round"/>`
    );
  }

  return `
    <g transform="translate(${fmt(x)},${fmt(y)}) rotate(${fmt(rot)})">
      <path d="M 0 0 Q ${fmt(s * 0.06)} ${fmt(s * 0.28)} 0 ${fmt(s * 0.52)}" fill="none" stroke="${stroke}" stroke-width="${fmt(Math.max(0.8, s * 0.022))}" stroke-linecap="round"/>
      <path d="${fanD}" fill="${fill}" stroke="${stroke}" stroke-width="${fmt(Math.max(0.85, s * 0.022))}" stroke-linejoin="round"/>
      <path d="${fanD}" fill="${shade}" stroke="none"/>
      ${veins.join('')}
    </g>
  `;
}

/**
 * Renders a slender pressed olive leaf with central midrib and delicate lateral venation.
 */
function renderOliveLeaf({
  x,
  y,
  len = 46,
  rot = 0,
  stroke = '#141312',
  fill = '#FAF8F5',
  shade = 'rgba(20,19,18,0.06)',
}) {
  const w = len * 0.21;
  const d = `M 0 0 C ${fmt(-w)} ${fmt(-len * 0.32)}, ${fmt(-w * 0.92)} ${fmt(-len * 0.72)}, 0 ${fmt(-len)} C ${fmt(w * 0.92)} ${fmt(-len * 0.72)}, ${fmt(w)} ${fmt(-len * 0.32)}, 0 0 Z`;

  const sideVeins = [];
  for (let i = 1; i <= 4; i++) {
    const yy = -len * (i * 0.18 + 0.08);
    const span = w * (1 - Math.abs(i - 2.3) * 0.26) * 0.72;
    sideVeins.push(
      `<path d="M 0 ${fmt(yy)} L ${fmt(-span)} ${fmt(yy - len * 0.07)} M 0 ${fmt(yy)} L ${fmt(span)} ${fmt(yy - len * 0.07)}" stroke="${stroke}" stroke-width="0.38" opacity="0.42" stroke-linecap="round"/>`
    );
  }

  return `
    <g transform="translate(${fmt(x)},${fmt(y)}) rotate(${fmt(rot)})">
      <path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="0.85" stroke-linejoin="round"/>
      <path d="${d}" fill="${shade}" stroke="none"/>
      <path d="M 0 ${fmt(-len * 0.04)} L 0 ${fmt(-len * 0.94)}" stroke="${stroke}" stroke-width="0.58" opacity="0.72"/>
      ${sideVeins.join('')}
    </g>
  `;
}

/**
 * Renders a small botanical olive drupe with fine cross-hatch highlight.
 */
function renderOliveDrupe({ x, y, r = 6.5, rot = 0, stroke = '#141312', fill = '#FAF8F5' }) {
  return `
    <g transform="translate(${fmt(x)},${fmt(y)}) rotate(${fmt(rot)})">
      <line x1="0" y1="${fmt(-r * 1.9)}" x2="0" y2="${fmt(-r * 0.95)}" stroke="${stroke}" stroke-width="0.7" opacity="0.75"/>
      <ellipse cx="0" cy="0" rx="${fmt(r * 0.76)}" ry="${fmt(r * 1.1)}" fill="${fill}" stroke="${stroke}" stroke-width="0.85"/>
      <path d="M ${fmt(-r * 0.28)} ${fmt(-r * 0.45)} Q ${fmt(-r * 0.42)} 0 ${fmt(-r * 0.22)} ${fmt(r * 0.48)}" fill="none" stroke="${stroke}" stroke-width="0.45" opacity="0.48"/>
    </g>
  `;
}

/**
 * Builds an airy, minimalist Pressed Ginkgo & Olive Herbarium Specimen sprig.
 */
function buildBotanicalSprig({ direction = 'left', night = false } = {}) {
  const stroke = night ? '#F7F4EE' : '#141312';
  const fill = night ? '#0E0D0C' : '#FAF8F5';
  const shade = night ? 'rgba(247,244,238,0.08)' : 'rgba(20,19,18,0.06)';

  const content = `
    <!-- Graceful primary herbarium stem -->
    <path d="M -10 218 C 72 204, 152 196, 236 210 C 318 224, 398 242, 512 222" fill="none" stroke="${stroke}" stroke-width="1.35" stroke-linecap="round" opacity="0.86"/>
    <!-- Delicate upper secondary stem -->
    <path d="M 118 202 C 166 164, 224 134, 314 114" fill="none" stroke="${stroke}" stroke-width="0.95" stroke-linecap="round" opacity="0.78"/>
    <!-- Lower subtle olive twig -->
    <path d="M 228 210 C 276 248, 330 282, 412 294" fill="none" stroke="${stroke}" stroke-width="0.85" stroke-linecap="round" opacity="0.72"/>

    <!-- Minimalist Pressed Olive Leaves along stems -->
    ${renderOliveLeaf({ x: 86, y: 204, len: 52, rot: -48, stroke, fill, shade })}
    ${renderOliveLeaf({ x: 146, y: 202, len: 48, rot: 142, stroke, fill, shade })}
    ${renderOliveLeaf({ x: 204, y: 150, len: 46, rot: -18, stroke, fill, shade })}
    ${renderOliveLeaf({ x: 256, y: 132, len: 42, rot: 56, stroke, fill, shade })}
    ${renderOliveLeaf({ x: 312, y: 114, len: 46, rot: 72, stroke, fill, shade })}
    ${renderOliveLeaf({ x: 344, y: 224, len: 50, rot: -32, stroke, fill, shade })}
    ${renderOliveLeaf({ x: 428, y: 230, len: 44, rot: 132, stroke, fill, shade })}
    ${renderOliveLeaf({ x: 512, y: 222, len: 48, rot: 82, stroke, fill, shade })}
    ${renderOliveLeaf({ x: 326, y: 274, len: 42, rot: 158, stroke, fill, shade })}
    ${renderOliveLeaf({ x: 412, y: 294, len: 44, rot: 102, stroke, fill, shade })}

    <!-- Hero Pressed Ginkgo Biloba Fans (airy spacing) -->
    ${renderGinkgoLeaf({ x: 168, y: 174, size: 46, rot: -26, stroke, fill, shade })}
    ${renderGinkgoLeaf({ x: 284, y: 214, size: 52, rot: 22, stroke, fill, shade })}
    ${renderGinkgoLeaf({ x: 454, y: 216, size: 40, rot: 46, stroke, fill, shade })}

    <!-- Delicate Olive Drupes -->
    ${renderOliveDrupe({ x: 184, y: 226, r: 6.2, rot: 14, stroke, fill })}
    ${renderOliveDrupe({ x: 272, y: 256, r: 5.8, rot: -18, stroke, fill })}
    ${renderOliveDrupe({ x: 382, y: 244, r: 5.4, rot: 12, stroke, fill })}

    <!-- Subtle archival specimen reference marks -->
    <circle cx="96" cy="144" r="1.1" fill="${stroke}" opacity="0.32"/>
    <circle cx="366" cy="158" r="1.1" fill="${stroke}" opacity="0.28"/>
    <circle cx="486" cy="182" r="1" fill="${stroke}" opacity="0.26"/>
  `;

  if (direction === 'right') {
    return `<svg viewBox="0 0 600 380" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="engraving-svg engraving-branch">
      <g transform="translate(600, 0) scale(-1, 1) rotate(-3 300 190)">
        ${content}
      </g>
    </svg>`;
  }

  return `<svg viewBox="0 0 600 380" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="engraving-svg engraving-branch">
    ${content}
  </svg>`;
}

/**
 * Contact Section Engraving: Fine-line Fountain Pen Nib & Pressed Olive Leaf.
 */
function buildBranchStage3() {
  const stroke = '#141312';
  const fill = '#FAF8F5';
  const shade = 'rgba(20,19,18,0.06)';

  return `<svg viewBox="0 0 600 280" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="engraving-svg engraving-branch-stage3">
    <!-- Delicate pressed olive twig arching cleanly at top-left -->
    <path d="M -8 106 C 68 118, 146 124, 232 104 C 282 92, 326 76, 368 62" fill="none" stroke="${stroke}" stroke-width="1.1" stroke-linecap="round" opacity="0.78"/>
    ${renderOliveLeaf({ x: 76, y: 114, len: 42, rot: -42, stroke, fill, shade })}
    ${renderOliveLeaf({ x: 138, y: 118, len: 38, rot: 144, stroke, fill, shade })}
    ${renderOliveLeaf({ x: 204, y: 110, len: 40, rot: -26, stroke, fill, shade })}
    ${renderOliveLeaf({ x: 268, y: 94, len: 36, rot: 122, stroke, fill, shade })}
    ${renderOliveLeaf({ x: 332, y: 74, len: 38, rot: 46, stroke, fill, shade })}
    ${renderOliveLeaf({ x: 368, y: 62, len: 34, rot: 72, stroke, fill, shade })}

    <!-- Classic Engraved Fountain Pen Nib angled gracefully -->
    <g transform="translate(418, 128) rotate(24)">
      <!-- Grip collar -->
      <path d="M -18 -58 L 18 -58 L 14 -34 L -14 -34 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.05"/>
      <line x1="-16" y1="-48" x2="16" y2="-48" stroke="${stroke}" stroke-width="0.65" opacity="0.65"/>
      <line x1="-15" y1="-41" x2="15" y2="-41" stroke="${stroke}" stroke-width="0.65" opacity="0.65"/>
      <!-- Nib shoulders tapering to fine tip -->
      <path d="M -14 -34 C -24 -12, -26 6, -18 24 C -11 40, -4 56, 0 72 C 4 56, 11 40, 18 24 C 26 6, 24 -12, 14 -34 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.15" stroke-linejoin="round"/>
      <!-- Decorative inner scroll etching -->
      <path d="M -10 -24 C -16 -6, -16 8, -10 22 C -6 30, -3 38, 0 46 C 3 38, 6 30, 10 22 C 16 8, 16 -6, 10 -24" fill="none" stroke="${stroke}" stroke-width="0.6" opacity="0.58"/>
      <!-- Breather hole & central ink slit -->
      <circle cx="0" cy="10" r="3.4" fill="${fill}" stroke="${stroke}" stroke-width="0.9"/>
      <line x1="0" y1="13.4" x2="0" y2="71" stroke="${stroke}" stroke-width="0.9"/>
      <!-- Fine engraving flourish wings -->
      <path d="M -9 -8 C -4 -12, 4 -12, 9 -8" fill="none" stroke="${stroke}" stroke-width="0.55" opacity="0.65"/>
      <path d="M -12 4 C -6 0, -4 4, -3 8 M 12 4 C 6 0, 4 4, 3 8" fill="none" stroke="${stroke}" stroke-width="0.55" opacity="0.55"/>
    </g>

    <!-- Whisper-thin calligraphic ink trail from nib -->
    <path d="M 388 194 C 424 202, 466 196, 514 176 C 538 166, 562 162, 584 166" fill="none" stroke="${stroke}" stroke-width="0.7" stroke-dasharray="3 4" opacity="0.38"/>
  </svg>`;
}

/**
 * Calm Open Monograph Page Curves & Ruled Margin Contours (replaces heavy clouds).
 * Adapts cleanly on light `#FAF8F5` paper and dark `#0C0B0A` Manifesto/Preloader.
 */
function buildClouds() {
  const ruledLines = [];
  for (let i = 0; i < 8; i++) {
    const y = 96 + i * 16;
    const opacity = (0.14 - i * 0.011).toFixed(3);
    ruledLines.push(
      `<path d="M 0 ${y} Q 360 ${y - 24} 720 ${y + 6} T 1440 ${y - 10}" fill="none" stroke="#141312" stroke-width="0.65" opacity="${opacity}"/>`
    );
  }

  return `<svg viewBox="0 0 1440 220" preserveAspectRatio="xMidYMax slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="engraving-svg engraving-clouds">
    <defs>
      <linearGradient id="folio-fade-bottom" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
        <stop offset="72%" stop-color="#ffffff" stop-opacity="0.88"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </linearGradient>
      <mask id="folio-soft-mask">
        <rect x="0" y="0" width="1440" height="220" fill="url(#folio-fade-bottom)"/>
      </mask>
    </defs>
    <g mask="url(#folio-soft-mask)">
      <!-- Open-book gentle double arch silhouette -->
      <path d="M -20 220 L -20 132 C 190 88, 490 92, 720 150 C 950 92, 1250 88, 1460 132 L 1460 220 Z" fill="var(--cloud-fill, #FAF8F5)" fill-opacity="0.72" stroke="#141312" stroke-width="0.75" opacity="0.28"/>
      <path d="M -20 220 L -20 156 C 210 118, 510 122, 720 166 C 930 122, 1230 118, 1460 156 L 1460 220 Z" fill="var(--cloud-fill, #FAF8F5)" fill-opacity="0.85" stroke="#141312" stroke-width="0.65" opacity="0.22"/>
      ${ruledLines.join('')}
      <!-- Subtle central spine tick -->
      <line x1="720" y1="144" x2="720" y2="210" stroke="#141312" stroke-width="0.7" stroke-dasharray="2 4" opacity="0.22"/>
    </g>
  </svg>`;
}

/**
 * Calm Open Monograph Horizon & Ruled Folio Crest transitioning from Dark Manifesto into Paper.
 */
function buildHillHorizon() {
  const contourLines = [];
  for (let i = 0; i < 11; i++) {
    const dy = i * 11;
    const op = Math.max(0.05, 0.24 - i * 0.018);
    contourLines.push(
      `<path d="M -10 ${fmt(92 + dy)} C 240 ${fmt(30 + dy)}, 540 ${fmt(18 + dy)}, 720 ${fmt(44 + dy)} C 900 ${fmt(18 + dy)}, 1200 ${fmt(30 + dy)}, 1450 ${fmt(92 + dy)}" fill="none" stroke="#141312" stroke-width="0.65" opacity="${fmt(op)}"/>`
    );
  }

  return `<svg viewBox="0 0 1440 200" preserveAspectRatio="xMidYMin slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="engraving-svg engraving-hill">
    <defs>
      <linearGradient id="archival-hill-fade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
        <stop offset="70%" stop-color="#ffffff" stop-opacity="0.9"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </linearGradient>
      <mask id="archival-hill-mask">
        <rect x="0" y="0" width="1440" height="200" fill="url(#archival-hill-fade)"/>
      </mask>
    </defs>
    <g mask="url(#archival-hill-mask)">
      <path d="M -10 86 C 240 24, 540 12, 720 38 C 900 12, 1200 24, 1450 86 L 1450 200 L -10 200 Z" fill="#FAF8F5"/>
      <path d="M -10 86 C 240 24, 540 12, 720 38 C 900 12, 1200 24, 1450 86" fill="none" stroke="#141312" stroke-width="0.95" opacity="0.34"/>
      ${contourLines.join('')}
      <!-- Subtle central chapter ornament -->
      <g transform="translate(720, 44)" opacity="0.46">
        <line x1="-22" y1="0" x2="-6" y2="0" stroke="#141312" stroke-width="0.7"/>
        <polygon points="0,-4 4,0 0,4 -4,0" fill="#141312"/>
        <line x1="6" y1="0" x2="22" y2="0" stroke="#141312" stroke-width="0.7"/>
      </g>
    </g>
  </svg>`;
}

/**
 * Ex-Libris Literary Bookplate Seal:
 * Open hardcover book, fountain pen nib, compass star, pressed olive laurel,
 * and circular motto: EX LIBRIS · CLAIRE LÃ UYỂN NHI · LEGERE · SCRIBERE · COGITARE
 */
function buildMedallionSeal() {
  const ticks = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const r1 = i % 8 === 0 ? 114 : 118;
    const r2 = 123;
    ticks.push(
      `<line x1="${fmt(160 + Math.cos(a) * r1)}" y1="${fmt(160 + Math.sin(a) * r1)}" x2="${fmt(160 + Math.cos(a) * r2)}" y2="${fmt(160 + Math.sin(a) * r2)}" stroke="#141312" stroke-width="${i % 8 === 0 ? '1' : '0.45'}" opacity="${i % 8 === 0 ? '0.78' : '0.38'}"/>`
    );
  }

  // Symmetrical subtle pressed olive sprig arcs inside inner medallion
  const sprigs = [];
  for (const side of [-1, 1]) {
    sprigs.push(
      `<path d="M ${160 + side * 24} 234 C ${160 + side * 78} 214, ${160 + side * 96} 152, ${160 + side * 66} 98" fill="none" stroke="#141312" stroke-width="0.75" opacity="0.58"/>`
    );
    const pts = [
      [66, 206, 26], [82, 178, 12], [86, 148, -6], [76, 118, -28],
    ];
    for (const [dx, py, deg] of pts) {
      sprigs.push(
        `<g transform="translate(${160 + side * dx},${py}) rotate(${side * deg})">
          <path d="M 0 0 C ${side * 5} -8, ${side * 12} -6, ${side * 15} 0 C ${side * 11} 5, ${side * 5} 6, 0 0 Z" fill="#FAF8F5" stroke="#141312" stroke-width="0.7"/>
        </g>`
      );
    }
  }

  return `<svg viewBox="0 0 320 320" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="engraving-svg engraving-medallion">
    <defs>
      <path id="exlibris-ring-path" d="M 160, 160 m -134, 0 a 134,134 0 1,1 268,0 a 134,134 0 1,1 -268,0"/>
    </defs>

    <!-- Archival circular seal rings -->
    <circle cx="160" cy="160" r="153" fill="#FAF8F5" stroke="#141312" stroke-width="1.2"/>
    <circle cx="160" cy="160" r="147" fill="none" stroke="#141312" stroke-width="0.55" opacity="0.62"/>
    <circle cx="160" cy="160" r="110" fill="none" stroke="#141312" stroke-width="0.85" opacity="0.8"/>
    ${ticks.join('')}

    <!-- Circular Ex-Libris Motto -->
    <text font-family="Cormorant Garamond, Georgia, serif" font-size="11.2" font-weight="500" letter-spacing="2.35" fill="#141312">
      <textPath href="#exlibris-ring-path" startOffset="50%" text-anchor="middle">EX LIBRIS · CLAIRE LÃ UYỂN NHI · LEGERE · SCRIBERE · COGITARE ·</textPath>
    </text>

    ${sprigs.join('')}

    <!-- 8-Point Archival Compass Star above book -->
    <g transform="translate(160, 96)">
      <path d="M 0 -16 L 2.8 -2.8 L 16 0 L 2.8 2.8 L 0 16 L -2.8 2.8 L -16 0 L -2.8 -2.8 Z" fill="#141312"/>
      <path d="M -8 -8 L 0 -1.5 L 8 -8 L 1.5 0 L 8 8 L 0 1.5 L -8 8 L -1.5 0 Z" fill="#141312" opacity="0.55"/>
    </g>

    <!-- Fountain Pen Nib emerging gracefully from open book spine -->
    <g transform="translate(160, 146)">
      <path d="M 0 -30 C 7 -18, 11 -6, 9 8 L 5 18 L -5 18 L -9 8 C -11 -6, -7 -18, 0 -30 Z" fill="#FAF8F5" stroke="#141312" stroke-width="1.15" stroke-linejoin="round"/>
      <line x1="0" y1="-29" x2="0" y2="-4" stroke="#141312" stroke-width="0.85"/>
      <circle cx="0" cy="-2" r="2.2" fill="#141312"/>
    </g>

    <!-- Open Hardcover Monograph Book -->
    <g transform="translate(160, 188)">
      <!-- Cover boards -->
      <path d="M -54 14 L -6 22 L 0 26 L 6 22 L 54 14 L 54 19 L 6 27 L 0 30 L -6 27 L -54 19 Z" fill="#141312"/>
      <!-- Left & right arched pages -->
      <path d="M 0 20 C -14 10, -34 7, -50 11 L -48 -18 C -30 -23, -12 -18, 0 -8 Z" fill="#FAF8F5" stroke="#141312" stroke-width="1.15" stroke-linejoin="round"/>
      <path d="M 0 20 C 14 10, 34 7, 50 11 L 48 -18 C 30 -23, 12 -18, 0 -8 Z" fill="#FAF8F5" stroke="#141312" stroke-width="1.15" stroke-linejoin="round"/>
      <!-- Ruled manuscript lines on pages -->
      <path d="M -40 -10 C -26 -13, -14 -10, -6 -4 M -40 -2 C -26 -5, -14 -2, -6 4 M -40 6 C -26 3, -14 6, -6 12" fill="none" stroke="#141312" stroke-width="0.65" opacity="0.55"/>
      <path d="M 40 -10 C 26 -13, 14 -10, 6 -4 M 40 -2 C 26 -5, 14 -2, 6 4 M 40 6 C 26 3, 14 6, 6 12" fill="none" stroke="#141312" stroke-width="0.65" opacity="0.55"/>
      <!-- Oxblood silk bookmark ribbon -->
      <path d="M 2 22 L 6 40 L 1 36 L -3 40 L -1 22 Z" fill="#7D1919"/>
    </g>
  </svg>`;
}

/**
 * Tactile Folded Archival Rag Paper & Linen Bookcloth Chiaroscuro #1
 */
function buildAbstractSilk1() {
  const linenGrain = [];
  for (let y = 18; y < 750; y += 16) {
    linenGrain.push(
      `<line x1="0" y1="${y}" x2="600" y2="${y}" stroke="#141312" stroke-width="0.4" opacity="0.035"/>`
    );
  }

  return `<svg viewBox="0 0 600 750" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="engraving-svg engraving-silk">
    <defs>
      <linearGradient id="rag1-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FAF8F5"/>
        <stop offset="48%" stop-color="#EAE3D7"/>
        <stop offset="100%" stop-color="#C9BFB0"/>
      </linearGradient>
      <linearGradient id="rag1-fold-dark" x1="12%" y1="0%" x2="92%" y2="100%">
        <stop offset="0%" stop-color="#22201E"/>
        <stop offset="48%" stop-color="#4A453F"/>
        <stop offset="82%" stop-color="#1A1917"/>
        <stop offset="100%" stop-color="#11100F"/>
      </linearGradient>
      <linearGradient id="rag1-page-light" x1="0%" y1="15%" x2="95%" y2="85%">
        <stop offset="0%" stop-color="#FDFBF7"/>
        <stop offset="56%" stop-color="#F2ECE2"/>
        <stop offset="100%" stop-color="#D7CEC0"/>
      </linearGradient>
      <filter id="rag1-blur-lg" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="24"/>
      </filter>
      <filter id="rag1-blur-sm" x="-15%" y="-15%" width="130%" height="130%">
        <feGaussianBlur stdDeviation="7"/>
      </filter>
    </defs>

    <rect width="600" height="750" fill="url(#rag1-bg)"/>

    <!-- Deep obsidian bookcloth shadow plane on right -->
    <path d="M 190 -20 C 310 130, 442 250, 434 446 C 428 594, 322 686, 224 770 L 630 770 L 630 -20 Z" fill="url(#rag1-fold-dark)" filter="url(#rag1-blur-lg)" opacity="0.92"/>

    <!-- Curved warm cotton-paper leaf arching across left-center -->
    <path d="M -20 -20 L 296 -20 C 356 152, 412 314, 344 494 C 292 630, 178 708, 72 770 L -20 770 Z" fill="url(#rag1-page-light)"/>

    <!-- Tactile crease shadow along the curving folio edge -->
    <path d="M 294 -16 C 354 154, 410 314, 342 494 C 290 628, 178 708, 74 766" fill="none" stroke="#181614" stroke-width="26" filter="url(#rag1-blur-sm)" opacity="0.28"/>
    <path d="M 296 -18 C 356 152, 412 314, 344 494 C 292 630, 178 708, 72 768" fill="none" stroke="#FAF8F5" stroke-width="3.5" opacity="0.92"/>

    <!-- Secondary translucent vellum sheet fold -->
    <path d="M 480 -10 C 446 188, 502 368, 566 534 C 588 590, 608 648, 622 760" fill="none" stroke="#F4EFE6" stroke-width="22" filter="url(#rag1-blur-sm)" opacity="0.34"/>
    <path d="M 380 760 C 446 654, 514 554, 578 440" fill="none" stroke="#0F0E0D" stroke-width="34" filter="url(#rag1-blur-lg)" opacity="0.62"/>

    <!-- Subtle deckled margin hairline & woven linen texture -->
    <line x1="68" y1="68" x2="68" y2="682" stroke="#141312" stroke-width="0.6" opacity="0.14"/>
    <line x1="68" y1="682" x2="210" y2="682" stroke="#141312" stroke-width="0.6" opacity="0.14"/>
    ${linenGrain.join('')}
  </svg>`;
}

/**
 * Tactile Folded Archival Rag Paper & Stitched Monograph Spine #2
 */
function buildAbstractSilk2() {
  return `<svg viewBox="0 0 600 750" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="engraving-svg engraving-silk">
    <defs>
      <radialGradient id="rag2-base" cx="65%" cy="30%" r="78%">
        <stop offset="0%" stop-color="#FCFBF8"/>
        <stop offset="45%" stop-color="#EAE3D8"/>
        <stop offset="82%" stop-color="#8A8277"/>
        <stop offset="100%" stop-color="#191716"/>
      </radialGradient>
      <linearGradient id="rag2-spine" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#161513"/>
        <stop offset="50%" stop-color="#35312D"/>
        <stop offset="100%" stop-color="#100F0E"/>
      </linearGradient>
      <filter id="rag2-soft" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="20"/>
      </filter>
    </defs>

    <rect width="600" height="750" fill="url(#rag2-base)"/>
    <path d="M -30 -20 L 240 -20 C 194 188, 224 384, 342 536 C 424 642, 526 692, 626 716 L 626 770 L -30 770 Z" fill="url(#rag2-spine)" filter="url(#rag2-soft)" opacity="0.88"/>
    <path d="M 278 -10 C 232 184, 256 372, 368 518 C 446 618, 536 668, 624 692" fill="none" stroke="#FAF8F5" stroke-width="32" filter="url(#rag2-soft)" opacity="0.72"/>
    <path d="M 276 -12 C 230 182, 254 370, 366 516 C 444 616, 534 666, 624 690" fill="none" stroke="#181614" stroke-width="1.4" opacity="0.38"/>
    <!-- Subtle Smyth-sewn archival signature stitch dashes -->
    <path d="M 262 60 L 258 92 M 256 154 L 254 186 M 262 248 L 266 280 M 280 340 L 290 370" stroke="#FAF8F5" stroke-width="1.2" stroke-linecap="round" opacity="0.55"/>
    <!-- Tiny oxblood archival folio mark -->
    <rect x="524" y="64" width="12" height="2" fill="#7D1919" opacity="0.78"/>
  </svg>`;
}

/**
 * Quiet Writer's Study Chiaroscuro:
 * Warm desk lamp light over an open hardcover book, leather notebook & fountain pen,
 * stacked clothbound volumes, and a sleek laptop in serene nocturnal focus.
 */
function buildWorkspaceScene() {
  const bookLinesLeft = Array.from({ length: 8 }, (_, i) =>
    `<line x1="176" y1="${354 + i * 7}" x2="${246 - (i % 3) * 8}" y2="${348 + i * 7}" stroke="#1c1917" stroke-width="0.9" opacity="0.46"/>`
  ).join('');
  const bookLinesRight = Array.from({ length: 8 }, (_, i) =>
    `<line x1="274" y1="${346 + i * 7}" x2="${340 - (i % 2) * 10}" y2="${340 + i * 7}" stroke="#1c1917" stroke-width="0.9" opacity="0.42"/>`
  ).join('');

  const screenLines = [
    [452, 212, 84], [452, 224, 62], [462, 236, 98], [462, 248, 74],
    [452, 264, 90], [462, 276, 108], [462, 288, 56], [452, 302, 82],
  ]
    .map(([x, y, w], idx) => `<rect x="${x}" y="${y}" width="${w}" height="2.6" rx="1" fill="#F7F4EE" opacity="${idx === 2 ? '0.86' : '0.48'}"/>`)
    .join('');

  return `<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="engraving-svg engraving-workspace">
    <defs>
      <linearGradient id="study-wall" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#24211E"/>
        <stop offset="52%" stop-color="#151311"/>
        <stop offset="100%" stop-color="#0C0B0A"/>
      </linearGradient>
      <radialGradient id="study-lamp-pool" cx="28%" cy="38%" r="58%">
        <stop offset="0%" stop-color="#F7F0DF" stop-opacity="0.34"/>
        <stop offset="44%" stop-color="#DDD2BC" stop-opacity="0.12"/>
        <stop offset="100%" stop-color="#0C0B0A" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="study-desk" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#211E1B"/>
        <stop offset="55%" stop-color="#141210"/>
        <stop offset="100%" stop-color="#0A0908"/>
      </linearGradient>
      <linearGradient id="study-paper" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FAF7F0"/>
        <stop offset="100%" stop-color="#DDD6C8"/>
      </linearGradient>
      <linearGradient id="study-screen" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#1B1917"/>
        <stop offset="100%" stop-color="#0D0C0B"/>
      </linearGradient>
    </defs>

    <!-- Quiet walnut & plaster evening study backdrop -->
    <rect width="800" height="500" fill="url(#study-wall)"/>

    <!-- Subtle library bookshelf silhouettes in upper background -->
    <g opacity="0.22">
      <line x1="0" y1="136" x2="800" y2="112" stroke="#F7F4EE" stroke-width="1"/>
      <rect x="48" y="42" width="18" height="92" fill="#2d2925" stroke="rgba(247,244,238,0.2)"/>
      <rect x="68" y="54" width="14" height="80" fill="#24211e" stroke="rgba(247,244,238,0.2)"/>
      <rect x="84" y="34" width="22" height="100" fill="#312c27" stroke="rgba(247,244,238,0.2)"/>
      <rect x="108" y="48" width="16" height="85" fill="#211e1b" stroke="rgba(247,244,238,0.2)"/>
      <rect x="646" y="28" width="20" height="88" fill="#2b2723" stroke="rgba(247,244,238,0.2)"/>
      <rect x="668" y="40" width="16" height="76" fill="#201d1a" stroke="rgba(247,244,238,0.2)"/>
      <rect x="686" y="22" width="24" height="94" fill="#322d28" stroke="rgba(247,244,238,0.2)"/>
    </g>

    <!-- Desk plane -->
    <polygon points="0,300 800,254 800,500 0,500" fill="url(#study-desk)"/>
    <line x1="0" y1="300" x2="800" y2="254" stroke="rgba(247,244,238,0.12)" stroke-width="1"/>

    <!-- Warm lamp cone illumination -->
    <polygon points="184,162 496,422 72,464 148,176" fill="url(#study-lamp-pool)"/>
    <rect width="800" height="500" fill="url(#study-lamp-pool)" opacity="0.68"/>

    <!-- Classic Brass/Black Library Desk Lamp (left) -->
    <g stroke-linecap="round" stroke-linejoin="round">
      <path d="M 46 356 L 118 148 L 180 160" fill="none" stroke="#181614" stroke-width="7.5"/>
      <path d="M 46 356 L 118 148 L 180 160" fill="none" stroke="rgba(247,244,238,0.24)" stroke-width="1.3"/>
      <ellipse cx="46" cy="358" rx="28" ry="8" fill="#1b1917" stroke="rgba(247,244,238,0.2)" stroke-width="1"/>
      <path d="M 158 134 C 176 124, 198 136, 206 156 L 168 184 C 152 168, 148 144, 158 134 Z" fill="#161412" stroke="rgba(247,244,238,0.28)" stroke-width="1.1"/>
      <ellipse cx="187" cy="170" rx="22" ry="8.5" transform="rotate(-37 187 170)" fill="#FAF4E6" opacity="0.9"/>
    </g>

    <!-- Stacked Hardcover Volumes (back-left on desk) -->
    <g>
      <polygon points="104,296 226,282 252,306 130,322" fill="#2A2622" stroke="rgba(247,244,238,0.18)" stroke-width="1"/>
      <polygon points="104,296 130,322 130,342 104,316" fill="#181614"/>
      <polygon points="130,322 252,306 252,324 130,342" fill="#E6DFD2" opacity="0.72"/>
      <!-- Upper oxblood-spined book -->
      <polygon points="116,274 228,262 248,282 136,296" fill="#462220" stroke="rgba(247,244,238,0.22)" stroke-width="1"/>
      <polygon points="136,296 248,282 248,296 136,310" fill="#F0EAE0" opacity="0.82"/>
    </g>

    <!-- Open Hardcover Monograph Book (foreground left-center, bathed in lamplight) -->
    <g>
      <!-- Dark cover board shadow -->
      <polygon points="138,354 368,328 396,426 164,458" fill="#11100E" stroke="rgba(247,244,238,0.16)" stroke-width="1"/>
      <!-- Left page -->
      <path d="M 152 350 C 194 340, 232 338, 260 346 L 284 432 C 254 426, 214 432, 174 446 Z" fill="url(#study-paper)" stroke="rgba(20,19,18,0.35)" stroke-width="0.8"/>
      <!-- Right page -->
      <path d="M 260 346 C 288 334, 324 328, 358 332 L 382 418 C 346 414, 312 420, 284 432 Z" fill="url(#study-paper)" stroke="rgba(20,19,18,0.35)" stroke-width="0.8"/>
      <!-- Spine crease -->
      <line x1="260" y1="346" x2="284" y2="432" stroke="rgba(20,19,18,0.38)" stroke-width="1.4"/>
      ${bookLinesLeft}
      ${bookLinesRight}
      <!-- Oxblood ribbon bookmark -->
      <path d="M 284 432 L 298 468 L 288 462 L 280 470 Z" fill="#7D1919"/>
    </g>

    <!-- Sleek Minimalist Laptop (center-right) -->
    <g>
      <polygon points="424,186 640,174 644,332 428,346" fill="#181614" stroke="rgba(247,244,238,0.24)" stroke-width="1.2"/>
      <polygon points="434,194 630,184 634,322 438,334" fill="url(#study-screen)"/>
      ${screenLines}
      <!-- Aluminum keyboard deck -->
      <polygon points="428,346 644,332 728,402 492,422" fill="#2A2724" stroke="rgba(247,244,238,0.2)" stroke-width="1"/>
      <polygon points="468,354 630,342 680,384 514,398" fill="#121110"/>
    </g>

    <!-- Ruled Notebook & Fountain Pen (lower right foreground) -->
    <g transform="rotate(-8 666 446)">
      <rect x="598" y="408" width="128" height="76" rx="3" fill="#EAE3D7" stroke="rgba(20,19,18,0.25)" stroke-width="0.9"/>
      <line x1="612" y1="426" x2="710" y2="426" stroke="#141312" stroke-width="0.7" opacity="0.32"/>
      <line x1="612" y1="440" x2="700" y2="440" stroke="#141312" stroke-width="0.7" opacity="0.32"/>
      <line x1="612" y1="454" x2="706" y2="454" stroke="#141312" stroke-width="0.7" opacity="0.32"/>
      <line x1="612" y1="468" x2="684" y2="468" stroke="#141312" stroke-width="0.7" opacity="0.32"/>
      <!-- Fountain pen resting diagonally across notebook -->
      <line x1="628" y1="472" x2="718" y2="416" stroke="#141312" stroke-width="4.2" stroke-linecap="round"/>
      <line x1="696" y1="430" x2="704" y2="425" stroke="#D8C39E" stroke-width="4.2"/>
    </g>

    <!-- Calm warm vignette -->
    <rect width="800" height="500" fill="none" stroke="rgba(10,9,8,0.48)" stroke-width="28"/>
  </svg>`;
}

/* ==========================================================================
   4 Bespoke Monochrome Project Monograph Preview Plates (Phase 2)
   ========================================================================== */

/**
 * 01. TRACE EDU — Process Score 5-Axis Cognitive Rubric & AI Chat Log Plate
 */
function buildPreviewTraceEdu() {
  const cx = 196;
  const cy = 224;
  const maxR = 104;
  const axes = [
    { label: 'INQUIRY', val: 0.94, a: -90 },
    { label: 'PROMPTING', val: 0.88, a: -18 },
    { label: 'ITERATION', val: 0.92, a: 54 },
    { label: 'VERIFICATION', val: 0.86, a: 126 },
    { label: 'SYNTHESIS', val: 0.96, a: 198 },
  ];

  const ringPolys = [0.35, 0.68, 1].map((scale) => {
    const pts = axes
      .map(({ a }) => {
        const rad = (a * Math.PI) / 180;
        return `${fmt(cx + Math.cos(rad) * maxR * scale)},${fmt(cy + Math.sin(rad) * maxR * scale)}`;
      })
      .join(' ');
    return `<polygon points="${pts}" fill="none" stroke="#141312" stroke-width="0.7" opacity="${scale === 1 ? '0.32' : '0.15'}"/>`;
  });

  const dataPts = axes
    .map(({ val, a }) => {
      const rad = (a * Math.PI) / 180;
      return `${fmt(cx + Math.cos(rad) * maxR * val)},${fmt(cy + Math.sin(rad) * maxR * val)}`;
    })
    .join(' ');

  const spokesAndLabels = axes
    .map(({ label, val, a }) => {
      const rad = (a * Math.PI) / 180;
      const ox = cx + Math.cos(rad) * maxR;
      const oy = cy + Math.sin(rad) * maxR;
      const dx = cx + Math.cos(rad) * maxR * val;
      const dy = cy + Math.sin(rad) * maxR * val;
      const lx = cx + Math.cos(rad) * (maxR + 22);
      const ly = cy + Math.sin(rad) * (maxR + 18);
      return `
        <line x1="${cx}" y1="${cy}" x2="${fmt(ox)}" y2="${fmt(oy)}" stroke="#141312" stroke-width="0.6" opacity="0.22"/>
        <circle cx="${fmt(dx)}" cy="${fmt(dy)}" r="3.4" fill="#141312"/>
        <text x="${fmt(lx)}" y="${fmt(ly)}" text-anchor="middle" dominant-baseline="middle" font-family="JetBrains Mono, monospace" font-size="8.2" letter-spacing="1.1" fill="#141312" opacity="0.74">${label}</text>
      `;
    })
    .join('');

  return `<svg viewBox="0 0 640 440" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="engraving-svg engraving-preview">
    <rect width="640" height="440" fill="#FAF8F5"/>
    <rect x="18" y="18" width="604" height="404" fill="none" stroke="#141312" stroke-width="0.9" opacity="0.22"/>

    <!-- Masthead plate metadata -->
    <text x="38" y="48" font-family="JetBrains Mono, monospace" font-size="9.5" letter-spacing="2" fill="#141312" opacity="0.65">PLATE I · TRACE EDU · PROCESS ASSESSMENT ENGINE</text>
    <text x="602" y="48" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9.5" letter-spacing="1.4" fill="#7D1919">TOP 50 AIRISER</text>
    <line x1="38" y1="60" x2="602" y2="60" stroke="#141312" stroke-width="0.7" opacity="0.2"/>

    <!-- Left: 5-Dimension Cognitive Radar Rubric -->
    ${ringPolys.join('')}
    <polygon points="${dataPts}" fill="rgba(20,19,18,0.08)" stroke="#141312" stroke-width="1.45"/>
    ${spokesAndLabels}
    <circle cx="${cx}" cy="${cy}" r="18" fill="#FAF8F5" stroke="#7D1919" stroke-width="1.1"/>
    <text x="${cx}" y="${cy + 3.5}" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-size="14" font-weight="600" fill="#7D1919">94</text>

    <!-- Vertical archival divider -->
    <line x1="358" y1="84" x2="358" y2="394" stroke="#141312" stroke-width="0.65" stroke-dasharray="3 4" opacity="0.24"/>

    <!-- Right: AI Chat Log Rubric Transcript -->
    <text x="382" y="102" font-family="JetBrains Mono, monospace" font-size="8.8" letter-spacing="1.6" fill="#141312" opacity="0.62">AI DIALOGUE TRACE · 5 WEIGHTED RUBRICS</text>

    <!-- Turn 1: Student Prompt -->
    <rect x="382" y="118" width="218" height="62" rx="2" fill="#F2EEE7" stroke="#141312" stroke-width="0.7" opacity="0.92"/>
    <text x="394" y="136" font-family="JetBrains Mono, monospace" font-size="7.8" letter-spacing="1.1" fill="#141312" opacity="0.58">TURN 01 · HYPOTHESIS PROMPT</text>
    <line x1="394" y1="150" x2="578" y2="150" stroke="#141312" stroke-width="2" opacity="0.58"/>
    <line x1="394" y1="162" x2="540" y2="162" stroke="#141312" stroke-width="1.6" opacity="0.34"/>
    <rect x="556" y="126" width="32" height="14" rx="1" fill="#141312"/>
    <text x="572" y="136" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.5" fill="#F7F4EE">+18</text>

    <!-- Turn 2: Critical Challenge -->
    <rect x="382" y="194" width="218" height="66" rx="2" fill="#FAF8F5" stroke="#7D1919" stroke-width="0.95"/>
    <text x="394" y="212" font-family="JetBrains Mono, monospace" font-size="7.8" letter-spacing="1.1" fill="#7D1919">TURN 02 · COUNTER-EVIDENCE CHECK</text>
    <line x1="394" y1="226" x2="584" y2="226" stroke="#141312" stroke-width="2" opacity="0.68"/>
    <line x1="394" y1="238" x2="554" y2="238" stroke="#141312" stroke-width="1.6" opacity="0.42"/>
    <line x1="394" y1="248" x2="508" y2="248" stroke="#141312" stroke-width="1.4" opacity="0.3"/>

    <!-- Turn 3: Rubric Synthesis -->
    <rect x="382" y="274" width="218" height="58" rx="2" fill="#F2EEE7" stroke="#141312" stroke-width="0.7"/>
    <text x="394" y="292" font-family="JetBrains Mono, monospace" font-size="7.8" letter-spacing="1.1" fill="#141312" opacity="0.58">TURN 03 · ORIGINAL SYNTHESIS</text>
    <line x1="394" y1="306" x2="572" y2="306" stroke="#141312" stroke-width="2" opacity="0.58"/>
    <line x1="394" y1="318" x2="518" y2="318" stroke="#141312" stroke-width="1.6" opacity="0.34"/>

    <!-- Bottom metric strip -->
    <line x1="382" y1="354" x2="600" y2="354" stroke="#141312" stroke-width="0.7" opacity="0.22"/>
    <text x="382" y="376" font-family="Cormorant Garamond, Georgia, serif" font-style="italic" font-size="16" fill="#141312">“Grading the thinking, not only the answer.”</text>
    <text x="38" y="394" font-family="JetBrains Mono, monospace" font-size="8.2" letter-spacing="1.2" fill="#141312" opacity="0.55">GEMINI API · FULL-STACK LMS · PROCESS SCORE</text>
  </svg>`;
}

/**
 * 02. ARE U SURE (AUS) — Browser Highlight + Socratic Counter-Perspective Margin Note Plate
 */
function buildPreviewAus() {
  return `<svg viewBox="0 0 640 440" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="engraving-svg engraving-preview">
    <rect width="640" height="440" fill="#FAF8F5"/>
    <rect x="18" y="18" width="604" height="404" fill="none" stroke="#141312" stroke-width="0.9" opacity="0.22"/>

    <!-- Plate header -->
    <text x="38" y="48" font-family="JetBrains Mono, monospace" font-size="9.5" letter-spacing="2" fill="#141312" opacity="0.65">PLATE II · ARE U SURE (AUS) · CHROME EXTENSION</text>
    <text x="602" y="48" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9.5" letter-spacing="1.4" fill="#7D1919">COGNITIVE BIAS</text>
    <line x1="38" y1="60" x2="602" y2="60" stroke="#141312" stroke-width="0.7" opacity="0.2"/>

    <!-- Left: Minimalist Browser Article / Feed Column -->
    <rect x="38" y="84" width="296" height="296" rx="3" fill="#F2EEE7" stroke="#141312" stroke-width="0.85"/>
    <!-- Browser bar -->
    <line x1="38" y1="110" x2="334" y2="110" stroke="#141312" stroke-width="0.7" opacity="0.24"/>
    <circle cx="54" cy="97" r="3" fill="#141312" opacity="0.35"/>
    <circle cx="66" cy="97" r="3" fill="#141312" opacity="0.25"/>
    <circle cx="78" cy="97" r="3" fill="#141312" opacity="0.18"/>
    <text x="98" y="100" font-family="JetBrains Mono, monospace" font-size="7.8" fill="#141312" opacity="0.52">social-feed · article highlight</text>

    <!-- Body text lines -->
    <line x1="58" y1="136" x2="296" y2="136" stroke="#141312" stroke-width="2" opacity="0.32"/>
    <line x1="58" y1="152" x2="310" y2="152" stroke="#141312" stroke-width="2" opacity="0.28"/>
    <line x1="58" y1="168" x2="274" y2="168" stroke="#141312" stroke-width="2" opacity="0.28"/>

    <!-- Highlighted claim block with oxblood selection bracket -->
    <rect x="54" y="186" width="256" height="44" rx="2" fill="rgba(125,25,25,0.11)" stroke="#7D1919" stroke-width="0.9"/>
    <text x="64" y="205" font-family="Cormorant Garamond, Georgia, serif" font-style="italic" font-size="13.5" fill="#141312">“Selected claim in Vietnamese feed…”</text>
    <line x1="64" y1="218" x2="276" y2="218" stroke="#7D1919" stroke-width="1.3" opacity="0.65"/>

    <!-- Trailing article lines -->
    <line x1="58" y1="252" x2="306" y2="252" stroke="#141312" stroke-width="2" opacity="0.24"/>
    <line x1="58" y1="268" x2="288" y2="268" stroke="#141312" stroke-width="2" opacity="0.22"/>
    <line x1="58" y1="284" x2="246" y2="284" stroke="#141312" stroke-width="2" opacity="0.2"/>

    <!-- Bias Equilibrium Meter at bottom of browser card -->
    <text x="58" y="324" font-family="JetBrains Mono, monospace" font-size="7.6" letter-spacing="1.2" fill="#141312" opacity="0.58">ECHO SPECTRUM · COUNTER-BALANCE</text>
    <line x1="58" y1="342" x2="308" y2="342" stroke="#141312" stroke-width="1.2" opacity="0.28"/>
    <circle cx="114" cy="342" r="4.5" fill="#141312" opacity="0.35"/>
    <circle cx="236" cy="342" r="5" fill="#7D1919"/>
    <path d="M 122 342 L 226 342" stroke="#7D1919" stroke-width="1.4" stroke-dasharray="3 3"/>

    <!-- Ink connector arrow from highlight to Socratic margin drawer -->
    <path d="M 310 208 C 336 208, 344 176, 368 176" fill="none" stroke="#7D1919" stroke-width="1.2"/>
    <circle cx="368" cy="176" r="3" fill="#7D1919"/>

    <!-- Right: Socratic Margin Note & AI Debate Card -->
    <rect x="372" y="96" width="228" height="272" rx="3" fill="#FAF8F5" stroke="#141312" stroke-width="1.05"/>
    <rect x="372" y="96" width="228" height="34" fill="#141312"/>
    <text x="388" y="117" font-family="JetBrains Mono, monospace" font-size="8.6" letter-spacing="1.5" fill="#F7F4EE">AUS · SOCRATIC MARGIN</text>

    <text x="388" y="152" font-family="JetBrains Mono, monospace" font-size="7.8" letter-spacing="1.2" fill="#7D1919">COUNTER-PERSPECTIVE</text>
    <text x="388" y="172" font-family="Cormorant Garamond, Georgia, serif" font-size="14" fill="#141312">What evidence would falsify</text>
    <text x="388" y="189" font-family="Cormorant Garamond, Georgia, serif" font-size="14" fill="#141312">this framing at first glance?</text>
    <line x1="388" y1="206" x2="584" y2="206" stroke="#141312" stroke-width="0.65" opacity="0.22"/>

    <!-- AI Socratic Debate Thread -->
    <text x="388" y="226" font-family="JetBrains Mono, monospace" font-size="7.6" letter-spacing="1.1" fill="#141312" opacity="0.56">AI CRITICAL DEBATE</text>
    <rect x="388" y="236" width="196" height="44" rx="2" fill="#F2EEE7"/>
    <line x1="400" y1="252" x2="564" y2="252" stroke="#141312" stroke-width="1.6" opacity="0.58"/>
    <line x1="400" y1="264" x2="532" y2="264" stroke="#141312" stroke-width="1.4" opacity="0.34"/>

    <rect x="410" y="292" width="174" height="42" rx="2" fill="#FAF8F5" stroke="#141312" stroke-width="0.7"/>
    <line x1="422" y1="308" x2="564" y2="308" stroke="#141312" stroke-width="1.6" opacity="0.62"/>
    <line x1="422" y1="320" x2="520" y2="320" stroke="#7D1919" stroke-width="1.4" opacity="0.65"/>

    <text x="38" y="400" font-family="JetBrains Mono, monospace" font-size="8.2" letter-spacing="1.2" fill="#141312" opacity="0.55">JAVASCRIPT · CHROME EXTENSION · CRITICAL THINKING</text>
  </svg>`;
}

/**
 * 03. VSTYLE — Vietnamese Việt Phục / Nhật Bình Silhouette Sketch & Adaptive Fit Calipers
 */
function buildPreviewVstyle() {
  return `<svg viewBox="0 0 640 440" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="engraving-svg engraving-preview">
    <rect width="640" height="440" fill="#FAF8F5"/>
    <rect x="18" y="18" width="604" height="404" fill="none" stroke="#141312" stroke-width="0.9" opacity="0.22"/>

    <text x="38" y="48" font-family="JetBrains Mono, monospace" font-size="9.5" letter-spacing="2" fill="#141312" opacity="0.65">PLATE III · VSTYLE · VIỆT PHỤC &amp; ADAPTIVE FASHION</text>
    <text x="602" y="48" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9.5" letter-spacing="1.4" fill="#7D1919">AI ARENA FINALIST</text>
    <line x1="38" y1="60" x2="602" y2="60" stroke="#141312" stroke-width="0.7" opacity="0.2"/>

    <!-- Fine atelier golden-ratio drafting grid (left) -->
    <g opacity="0.16" stroke="#141312" stroke-width="0.6">
      <line x1="88" y1="84" x2="88" y2="386"/>
      <line x1="214" y1="84" x2="214" y2="386"/>
      <line x1="340" y1="84" x2="340" y2="386"/>
      <line x1="56" y1="138" x2="366" y2="138"/>
      <line x1="56" y1="234" x2="366" y2="234"/>
      <line x1="56" y1="336" x2="366" y2="336"/>
    </g>

    <!-- Minimalist Nhật Bình / Việt Phục Architectural Robe Sketch -->
    <g transform="translate(214, 98)">
      <!-- Head/hairpin crown outline -->
      <ellipse cx="0" cy="18" rx="14" ry="17" fill="#FAF8F5" stroke="#141312" stroke-width="1"/>
      <line x1="-22" y1="12" x2="22" y2="12" stroke="#7D1919" stroke-width="0.9"/>

      <!-- Iconic rectangular Nhật Bình collar -->
      <path d="M -22 44 L 22 44 L 18 92 L -18 92 Z" fill="#F2EEE7" stroke="#141312" stroke-width="1.15"/>
      <path d="M -14 48 L 14 48 L 12 86 L -12 86 Z" fill="none" stroke="#7D1919" stroke-width="0.75" opacity="0.75"/>

      <!-- Wide flowing ceremonial sleeves -->
      <path d="M -22 44 C -58 50, -96 74, -112 124 L -78 166 C -64 146, -48 134, -34 132" fill="#FAF8F5" stroke="#141312" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M 22 44 C 58 50, 96 74, 112 124 L 78 166 C 64 146, 48 134, 34 132" fill="#FAF8F5" stroke="#141312" stroke-width="1.2" stroke-linejoin="round"/>
      <!-- Sleeve embroidered cuff bands -->
      <path d="M -104 118 L -74 156 M -96 112 L -68 148" stroke="#141312" stroke-width="0.75" opacity="0.58"/>
      <path d="M 104 118 L 74 156 M 96 112 L 68 148" stroke="#141312" stroke-width="0.75" opacity="0.58"/>

      <!-- Symmetrical long gown panels & subtle central pleat -->
      <path d="M -34 92 L -56 276 L 56 276 L 34 92" fill="#FAF8F5" stroke="#141312" stroke-width="1.2" stroke-linejoin="round"/>
      <line x1="0" y1="92" x2="0" y2="276" stroke="#141312" stroke-width="0.95"/>
      <line x1="-18" y1="94" x2="-28" y2="276" stroke="#141312" stroke-width="0.55" opacity="0.4"/>
      <line x1="18" y1="94" x2="28" y2="276" stroke="#141312" stroke-width="0.55" opacity="0.4"/>

      <!-- Subtle waist sash -->
      <path d="M -36 138 Q 0 146 36 138" fill="none" stroke="#7D1919" stroke-width="1.35"/>
    </g>

    <!-- Adaptive Fit Caliper Dimension Lines -->
    <g stroke="#7D1919" stroke-width="0.8" opacity="0.82">
      <line x1="72" y1="142" x2="72" y2="374"/>
      <line x1="66" y1="142" x2="78" y2="142"/>
      <line x1="66" y1="374" x2="78" y2="374"/>
      <line x1="102" y1="392" x2="326" y2="392"/>
      <line x1="102" y1="386" x2="102" y2="398"/>
      <line x1="326" y1="386" x2="326" y2="398"/>
    </g>
    <text x="64" y="260" text-anchor="middle" transform="rotate(-90 64 260)" font-family="JetBrains Mono, monospace" font-size="7.6" letter-spacing="1.4" fill="#7D1919">ADAPTIVE CUT · 1:1.618</text>

    <!-- Right Specification Panel -->
    <rect x="394" y="92" width="206" height="284" rx="2" fill="#F2EEE7" stroke="#141312" stroke-width="0.8"/>
    <text x="412" y="118" font-family="JetBrains Mono, monospace" font-size="8.4" letter-spacing="1.5" fill="#141312" opacity="0.65">HERITAGE ATELIER SPEC</text>
    <line x1="412" y1="130" x2="582" y2="130" stroke="#141312" stroke-width="0.65" opacity="0.22"/>

    <text x="412" y="156" font-family="Cormorant Garamond, Georgia, serif" font-size="18" font-weight="600" fill="#141312">Nhật Bình &amp; Giao Lĩnh</text>
    <text x="412" y="176" font-family="Cormorant Garamond, Georgia, serif" font-style="italic" font-size="14" fill="#141312" opacity="0.76">Text-to-heritage outfit synthesis</text>

    <!-- Mode tags -->
    <rect x="412" y="198" width="170" height="26" rx="1" fill="#FAF8F5" stroke="#141312" stroke-width="0.65"/>
    <text x="424" y="214" font-family="JetBrains Mono, monospace" font-size="7.8" fill="#141312">01 · TEXT-TO-OUTFIT AI</text>

    <rect x="412" y="232" width="170" height="26" rx="1" fill="#FAF8F5" stroke="#141312" stroke-width="0.65"/>
    <text x="424" y="248" font-family="JetBrains Mono, monospace" font-size="7.8" fill="#141312">02 · MIX-AND-MATCH + QUIZ</text>

    <rect x="412" y="266" width="170" height="26" rx="1" fill="#141312"/>
    <text x="424" y="282" font-family="JetBrains Mono, monospace" font-size="7.8" fill="#F7F4EE">03 · ADAPTIVE WHEELCHAIR FIT</text>

    <!-- Archival textile swatch trio -->
    <text x="412" y="318" font-family="JetBrains Mono, monospace" font-size="7.5" letter-spacing="1.2" fill="#141312" opacity="0.56">TEXTILE PALETTE</text>
    <rect x="412" y="328" width="28" height="24" fill="#FAF8F5" stroke="#141312" stroke-width="0.7"/>
    <rect x="448" y="328" width="28" height="24" fill="#141312"/>
    <rect x="484" y="328" width="28" height="24" fill="#7D1919"/>
    <rect x="520" y="328" width="28" height="24" fill="#C9BFB0"/>
  </svg>`;
}

/**
 * 04. ICE BEAR DBC — .id.vn Domain Architecture & Campaign Growth Plate
 */
function buildPreviewIceBear() {
  const nodes = [
    [104, 152], [186, 126], [268, 154], [96, 232], [274, 236], [134, 294], [242, 296],
  ];
  const spokes = nodes
    .map(
      ([nx, ny]) =>
        `<line x1="186" y1="212" x2="${nx}" y2="${ny}" stroke="#141312" stroke-width="0.75" opacity="0.34"/>` +
        `<circle cx="${nx}" cy="${ny}" r="5.5" fill="#FAF8F5" stroke="#141312" stroke-width="1"/>`
    )
    .join('');

  return `<svg viewBox="0 0 640 440" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="engraving-svg engraving-preview">
    <rect width="640" height="440" fill="#FAF8F5"/>
    <rect x="18" y="18" width="604" height="404" fill="none" stroke="#141312" stroke-width="0.9" opacity="0.22"/>

    <text x="38" y="48" font-family="JetBrains Mono, monospace" font-size="9.5" letter-spacing="2" fill="#141312" opacity="0.65">PLATE IV · ICE BEAR DBC · DIGITAL GROWTH CAMPAIGN</text>
    <text x="602" y="48" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9.5" letter-spacing="1.4" fill="#7D1919">2ND PRIZE MARKETING</text>
    <line x1="38" y1="60" x2="602" y2="60" stroke="#141312" stroke-width="0.7" opacity="0.2"/>

    <!-- Left: .id.vn Constellation Architecture -->
    <circle cx="186" cy="212" r="94" fill="none" stroke="#141312" stroke-width="0.65" stroke-dasharray="3 4" opacity="0.24"/>
    <circle cx="186" cy="212" r="54" fill="none" stroke="#141312" stroke-width="0.6" opacity="0.18"/>
    ${spokes}
    <circle cx="186" cy="212" r="28" fill="#141312"/>
    <text x="186" y="216" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" fill="#F7F4EE">.id.vn</text>
    <text x="186" y="346" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.2" letter-spacing="1.4" fill="#141312" opacity="0.62">200+ REGISTERED DOMAINS / 2 MO</text>

    <!-- Right: Editorial Growth Curve & KPI Ledger -->
    <line x1="336" y1="86" x2="336" y2="386" stroke="#141312" stroke-width="0.65" stroke-dasharray="3 4" opacity="0.24"/>

    <text x="364" y="108" font-family="JetBrains Mono, monospace" font-size="8.4" letter-spacing="1.4" fill="#141312" opacity="0.62">CAMPAIGN VELOCITY CURVE</text>

    <!-- Minimalist line chart -->
    <rect x="364" y="122" width="234" height="122" fill="#F2EEE7" stroke="#141312" stroke-width="0.7"/>
    <line x1="364" y1="162" x2="598" y2="162" stroke="#141312" stroke-width="0.5" opacity="0.14"/>
    <line x1="364" y1="202" x2="598" y2="202" stroke="#141312" stroke-width="0.5" opacity="0.14"/>
    <path d="M 380 228 C 418 224, 444 206, 476 186 C 512 164, 544 148, 582 136" fill="none" stroke="#141312" stroke-width="1.8"/>
    <path d="M 380 228 C 418 224, 444 206, 476 186 C 512 164, 544 148, 582 136 L 582 244 L 380 244 Z" fill="rgba(20,19,18,0.06)"/>
    <circle cx="582" cy="136" r="4" fill="#7D1919"/>

    <!-- KPI Ledger -->
    <g transform="translate(364, 266)">
      <rect x="0" y="0" width="110" height="54" fill="#FAF8F5" stroke="#141312" stroke-width="0.7"/>
      <text x="12" y="25" font-family="Cormorant Garamond, Georgia, serif" font-size="22" font-weight="600" fill="#141312">30,000+</text>
      <text x="12" y="42" font-family="JetBrains Mono, monospace" font-size="7.5" letter-spacing="1" fill="#141312" opacity="0.58">ORGANIC REACH</text>

      <rect x="124" y="0" width="110" height="54" fill="#FAF8F5" stroke="#141312" stroke-width="0.7"/>
      <text x="136" y="25" font-family="Cormorant Garamond, Georgia, serif" font-size="22" font-weight="600" fill="#7D1919">32,000+</text>
      <text x="136" y="42" font-family="JetBrains Mono, monospace" font-size="7.5" letter-spacing="1" fill="#141312" opacity="0.58">ENGAGEMENTS</text>

      <rect x="0" y="66" width="234" height="38" fill="#141312"/>
      <text x="117" y="89" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.2" letter-spacing="1.4" fill="#F7F4EE">2,000+ FOLLOWERS · 5-PERSON TEAM LEAD</text>
    </g>
  </svg>`;
}

const branchLeft = buildBotanicalSprig({ direction: 'left', night: false });
const branchRight = buildBotanicalSprig({ direction: 'right', night: false });
const branchNight = buildBotanicalSprig({ direction: 'right', night: true });
const branchStage3 = buildBranchStage3();
const clouds = buildClouds();
const hillHorizon = buildHillHorizon();
const medallionSeal = buildMedallionSeal();
const abstractSilk1 = buildAbstractSilk1();
const abstractSilk2 = buildAbstractSilk2();
const workspaceScene = buildWorkspaceScene();

const previewTraceEdu = buildPreviewTraceEdu();
const previewAus = buildPreviewAus();
const previewVstyle = buildPreviewVstyle();
const previewIceBear = buildPreviewIceBear();

export {
  branchLeft,
  branchRight,
  branchNight,
  branchStage3,
  clouds,
  hillHorizon,
  medallionSeal,
  abstractSilk1,
  abstractSilk2,
  workspaceScene,
  previewTraceEdu,
  previewAus,
  previewVstyle,
  previewIceBear,
};

export const ENGRAVINGS = {
  branchLeft,
  branchRight,
  branchNight,
  branchStage3,
  clouds,
  hillHorizon,
  medallionSeal,
  abstractSilk1,
  abstractSilk2,
  workspaceScene,
  previewTraceEdu,
  previewAus,
  previewVstyle,
  previewIceBear,
};
