import { CV_DATA } from "./cv-data.js";
import { ENGRAVINGS } from "../assets/engravings.js";
import { initSakuraCanvases } from "./sakura-canvas.js";

/* ==========================================================================
   Projects Monograph Archive ("Things I've Built") — Claire (Lã Uyển Nhi)
   ========================================================================== */

const qs = (sel, root = document) => root.querySelector(sel);
const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const state = {
  menuOpen: false,
  resumeLang: "en",
  activeChapterId: "trace-edu",
};

/* Canonical deep-dive fallback archive matching _spec/phase2_spec.md & CV ground truth */
const CANONICAL_PROJECTS = [
  {
    id: "trace-edu",
    number: "01",
    navTitle: "Trace Edu",
    title: "TRACE EDU",
    year: "Aug 2026",
    role: "Solo Full-Stack Builder · Product Architect & AI Engineer",
    badge: "TOP 50 AIRISER VIETNAM · GOOGLE CLOUD",
    shortNote:
      "Top 50 AIRiser Vietnam · New cognitive assessment standard for modern education — grading the AI-assisted learning process & cultivating critical thinking.",
    subtitle:
      "AI-Native Classroom Management & 5-Dimension Cognitive Process Assessment Platform",
    previewKey: "previewTraceEdu",
    previewCaption:
      "Fig. 01.A — Trace Edu 5-axis Process Score telemetry & AI chat-log evaluation rubric built on Google AI Studio (Gemini API).",
    liveUrl: "https://github.com/lauyennhi",
    liveLabel: "Visit Website",
    tags: [
      "Google AI Studio (Gemini API)",
      "Full-Stack LMS",
      "5D Process Score Engine",
      "Prompt Telemetry",
      "JavaScript",
      "Firebase",
      "AI-Resilient Pedagogy",
    ],
    highlights: [
      "Top 50, AIRiser Vietnam (2026) — Google for Developers & Google Cloud",
      "Independently architected & built end-to-end (A–Z) as a solo builder",
      "5-dimension weighted Process Score analyzing student–AI chat trajectories",
      "Shifts assessment from policing final output to cultivating critical inquiry",
    ],
    galleryImages: [],
    story: {
      overview:
        "Trace Edu (originally prototyped as Trace AI) reimagines how classrooms evaluate learning in an era where generative models can draft fluent essays in seconds. Selected into the Top 50 of AIRiser Vietnam 2026 (organized by Google for Developers and Google Cloud), the platform was independently built end-to-end (A–Z) to evaluate a learner's cognitive process rather than policing their final text.",
      challenge:
        "Traditional LMS platforms see only the submitted artifact, leaving educators caught between banning AI outright or accepting uncritical copy-pasting. Drawing directly from my L2 writing assessment research (AsiaCALL 2026), the core question was: how do we make critical questioning, verification, and independent synthesis visible and gradable?",
      approach:
        "I designed and built a full-stack AI-native LMS powered by Google AI Studio (Gemini API) with an integrated Process Score Engine. Instead of black-box AI detection, the engine analyzes structured student–AI dialogue logs across five transparent, weighted cognitive dimensions: problem framing, prompt specificity, skeptical verification, iterative refinement, and original synthesis.",
      outcomes:
        "Recognized in the Top 50 nationwide at AIRiser Vietnam 2026 by Google for Developers & Google Cloud. Trace Edu establishes a transparent cognitive assessment standard where learners earn higher marks by challenging AI assumptions rather than passively delegating thought.",
    },
  },
  {
    id: "are-u-sure",
    number: "02",
    navTitle: "Are U Sure",
    title: "ARE U SURE",
    year: "Mar 2025 — Jun 2026",
    role: "Solo Creator · Concept, Cognitive UX & Chrome Extension Engineering",
    badge: "SOLO LAUNCHED PRODUCT · COGNITIVE BIAS TOOL",
    shortNote:
      "AUS Chrome Extension · Surfaces counter-perspectives on highlighted text & initiates critical-thinking debates with AI.",
    subtitle:
      "“Are U Sure (AUS)” Browser Extension for Counter-Perspective Reading & Socratic AI Debate",
    previewKey: "previewAus",
    previewCaption:
      "Fig. 02.A — In-page Socratic margin note surfacing steelmanned counter-perspectives and unstated assumptions on highlighted social media text.",
    liveUrl: "https://github.com/lauyennhi",
    liveLabel: "Visit Website",
    tags: [
      "Chrome Extension (MV3)",
      "JavaScript",
      "Gemini API",
      "Cognitive Bias Mitigation",
      "Socratic Dialogue UX",
      "Echo-Chamber Research",
    ],
    highlights: [
      "Independently built end-to-end from research concept to launched extension",
      "Highlight-to-question interaction directly inside Vietnamese social feeds",
      "Surfaces calm counter-perspectives & initiates structured AI debate",
      "Grounded in peer-reviewed echo-chamber & confirmation-bias studies (VNICT / MIWAI)",
    ],
    galleryImages: [],
    story: {
      overview:
        "Are U Sure (AUS) is a lightweight Chrome extension built independently from initial cognitive hypothesis to launched product. Designed for Vietnamese social media feeds and online reading, AUS introduces a quiet moment of Socratic reflection whenever a reader highlights a persuasive or emotionally charged claim.",
      challenge:
        "Empirical findings from our VNICT and Springer LNAI (DEQ-EC) studies showed that algorithmic feeds reinforce confirmation bias through speed and homophily—while heavy-handed 'fact-check' warning banners often provoke defensive pushback. Readers needed a non-judgmental instrument that invites curiosity right inside the browser margin.",
      approach:
        "Built with Chrome Extension Manifest V3 and JavaScript, AUS stays unobtrusive until invoked on highlighted text. It parses rhetorical framing, surfaces unstated premises alongside a steelmanned counter-perspective, and opens an interactive Socratic debate thread where users test their reasoning against an AI interlocutor.",
      outcomes:
        "Shipped as a complete solo concept-to-launch product translating academic polarization metrics into everyday digital literacy—helping Vietnamese readers pause, cross-examine claims, and think independently before sharing.",
    },
  },
  {
    id: "vstyle",
    number: "03",
    navTitle: "VStyle",
    title: "VSTYLE",
    year: "2026",
    role: "Team Leader (AIVortex) · Product Lead, BA & AI Experience Designer",
    badge: "CHAMPION · AI ARENA 2026 (GOOGLE & VNU)",
    shortNote:
      "AI Arena Grand Final · AI-powered Việt Phục styling web app & inclusive Adaptive Fashion.",
    subtitle:
      "AI-Powered Smart Vietnamese Traditional Costume (Việt Phục) Styling & Inclusive Adaptive Fashion Web App",
    previewKey: "previewVstyle",
    previewCaption:
      "Fig. 03.A — Nhật Bình & Giao Lĩnh proportion study paired with VStyle's Adaptive Fashion tailoring calipers for wheelchair users.",
    liveUrl: "https://github.com/lauyennhi",
    liveLabel: "Visit Website",
    tags: [
      "Gemini Multimodal API",
      "Adaptive Fashion UX",
      "Việt Phục Heritage",
      "Product Leadership",
      "BPMN / SRS",
      "Figma Systems",
    ],
    highlights: [
      "Champion of AI Arena 2026 (1st / 352 teams from 80 universities · Google & VNU)",
      "Earned an official winners' visit to Google Singapore Headquarters",
      "Text-to-Việt Phục outfit synthesis, character mix-and-match & heritage quiz",
      "Inclusive Adaptive Fashion engine generating made-to-measure fits for wheelchair users",
    ],
    galleryImages: [],
    story: {
      overview:
        "As Team Leader of AIVortex, I led the product strategy, system specification, and experience design of VStyle—the flagship web application that carried our team past 351 competing teams from 80 universities to win National Champion at AI Arena 2026 (organized by Google and Vietnam National University).",
      challenge:
        "Younger generations increasingly admire traditional Vietnamese attire (Việt Phục such as Nhật Bình, Áo Tấc, Giao Lĩnh), yet historical styling rules feel intimidating—and people with physical disabilities, including wheelchair users, are almost entirely excluded from traditional garment silhouettes.",
      approach:
        "We combined cultural fidelity with human-centered AI across three cohesive modes: text-to-outfit Việt Phục generation, interactive character mix-and-match with a gamified heritage quiz, and an Adaptive Fashion module that recalculates drape, seated hem proportions, and closure ergonomics for made-to-measure wheelchair-friendly garments.",
      outcomes:
        "Crowned National Champion of AI Arena 2026, earning our team a trip to tour and meet Google at its Singapore headquarters, with national press coverage across Báo Chính phủ, Thanh niên, Đại biểu Nhân dân, VOV2, Công an Nhân dân, and VietnamNet.",
    },
  },
  {
    id: "ice-bear-dbc",
    number: "04",
    navTitle: "Ice Bear DBC",
    title: "ICE BEAR DBC",
    year: "2025",
    role: "Team Leader (5-Person Team) · Growth Strategy & Digital Campaign Lead",
    badge: "2ND PRIZE MARKETING · DIGITAL BUSINESS CONTEST",
    shortNote:
      "2nd Prize Marketing & Consolation Overall · Registered 200+ .id.vn domains in 2 months with 30,000+ reach.",
    subtitle:
      "ICE BEAR Team — Digital Business Contest (DBC) National .id.vn Digital Identity Campaign",
    previewKey: "previewIceBear",
    previewCaption:
      "Fig. 04.A — Two-month .id.vn domain adoption network and organic engagement velocity across student creator communities.",
    liveUrl: "https://linkedin.com/in/claire209/",
    liveLabel: "Visit Website",
    tags: [
      "Digital Growth Strategy",
      ".id.vn Domain Adoption",
      "Team Leadership (5-Person)",
      "Content Funnel Analytics",
      "Marketing Operations",
    ],
    highlights: [
      "2nd Prize in Marketing & Consolation Prize Overall — Digital Business Contest 2025",
      "200+ real .id.vn personal domains registered & activated within 2 months",
      "30,000+ organic campaign reach & 32,000+ verified audience engagements",
      "Built a 2,000+ follower community leading a cross-functional 5-person team",
    ],
    galleryImages: [],
    story: {
      overview:
        "Leading the 5-person ICE BEAR team in the Digital Business Contest (DBC) 2025, I directed an end-to-end digital business and marketing campaign promoting digital citizenship and personal portfolio ownership among Vietnamese university students through national .id.vn domains.",
      challenge:
        "Most students viewed domain registration as technical, unfamiliar, and unnecessary unless they were software engineers. Converting passive social impressions into verified, completed .id.vn domain registrations required lowering both cognitive and onboarding friction.",
      approach:
        "We structured a peer-led storytelling and onboarding funnel: pairing relatable student branding templates with step-by-step workshops, campus ambassador micro-challenges, and weekly conversion tracking across content cohorts.",
      outcomes:
        "Registered 200+ active .id.vn domains in just two months while generating 30,000+ reach, 32,000+ engagements, and 2,000+ followers—winning 2nd Prize in Marketing and the Overall Consolation Prize.",
    },
  },
];

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function resolveProjectsArchive() {
  const rawList = Array.isArray(CV_DATA.allProjects)
    ? CV_DATA.allProjects
    : [];

  return CANONICAL_PROJECTS.map((fallback, idx) => {
    const match =
      rawList.find(
        (item) =>
          item.id === fallback.id ||
          (fallback.id === "trace-edu" && item.id === "trace-ai")
      ) || {};

    const rawStory = match.story || {};
    const mergedStory = {
      overview:
        rawStory.overview ||
        (Array.isArray(match.details) ? match.details.join(" ") : "") ||
        fallback.story.overview,
      challenge:
        rawStory.challenge ||
        rawStory.context ||
        fallback.story.challenge,
      approach:
        rawStory.approach ||
        rawStory.architecture ||
        rawStory.method ||
        fallback.story.approach,
      outcomes:
        rawStory.outcomes ||
        rawStory.impact ||
        fallback.story.outcomes,
    };

    const liveUrl =
      match.liveUrl && match.liveUrl !== "#"
        ? match.liveUrl
        : fallback.liveUrl;

    const tags =
      Array.isArray(match.tags) && match.tags.length
        ? match.tags
        : fallback.tags;

    const highlights =
      Array.isArray(match.previewMetrics) && match.previewMetrics.length
        ? match.previewMetrics
        : Array.isArray(match.highlights) && match.highlights.length
          ? match.highlights
          : fallback.highlights;

    const galleryImages = Array.isArray(match.galleryImages)
      ? match.galleryImages.filter(Boolean)
      : fallback.galleryImages;

    return {
      ...fallback,
      ...match,
      id: fallback.id,
      number: match.number || fallback.number || String(idx + 1).padStart(2, "0"),
      navTitle: match.navTitle || fallback.navTitle,
      title: match.title || fallback.title,
      year: match.year || fallback.year,
      role: match.role || match.meta || fallback.role,
      badge: match.badge || match.previewBadge || fallback.badge,
      subtitle: match.subtitle || fallback.subtitle,
      previewKey: match.previewKey || fallback.previewKey,
      previewImage: match.previewImage || "",
      previewCaption: match.previewCaption || fallback.previewCaption,
      liveUrl,
      liveLabel: match.liveLabel || fallback.liveLabel || "Visit Website",
      tags,
      highlights,
      galleryImages,
      story: mergedStory,
    };
  });
}

function renderProjectsChapters() {
  const root = qs("#projects-chapters-root");
  if (!root) return;

  const projects = resolveProjectsArchive();

  root.innerHTML = projects
    .map((proj, idx) => {
      const svgPlate =
        ENGRAVINGS[proj.previewKey] || ENGRAVINGS.workspaceScene || "";
      const primaryVisualHtml = proj.previewImage
        ? `<img src="${escapeHtml(proj.previewImage)}" alt="${escapeHtml(proj.title)} showcase plate" loading="lazy" />`
        : svgPlate;

      const galleryHtml = proj.galleryImages.length
        ? `
          <div style="margin-top: 1rem;">
            <p class="editor-label" style="margin-bottom: 8px;">ARCHIVE PHOTOGRAPHS (${proj.galleryImages.length})</p>
            <div class="gallery-thumbs-grid">
              ${proj.galleryImages
                .map(
                  (imgSrc, gIdx) => `
                  <button
                    type="button"
                    class="gallery-thumb-btn"
                    data-lightbox-src="${escapeHtml(imgSrc)}"
                    data-lightbox-caption="${escapeHtml(proj.title)} — Plate ${gIdx + 1}"
                    aria-label="Enlarge ${escapeHtml(proj.title)} image ${gIdx + 1}"
                  >
                    <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(proj.title)} gallery photo ${gIdx + 1}" loading="lazy" />
                  </button>`
                )
                .join("")}
            </div>
          </div>`
        : "";

      return `
        <article id="${escapeHtml(proj.id)}" class="project-chapter" data-chapter-section="${escapeHtml(proj.id)}" data-chapter-idx="${idx + 1}">
          <header class="chapter-header">
            <div>
              <div class="chapter-eyebrow-row">
                <span class="chapter-folio-num">CHAPTER ${escapeHtml(proj.number)} · ${escapeHtml(proj.year)}</span>
                <span class="chapter-badge">${escapeHtml(proj.badge)}</span>
              </div>
              <h2 class="chapter-title">${escapeHtml(proj.title)}</h2>
              <p class="chapter-subtitle">${escapeHtml(proj.subtitle)}</p>
              <p class="chapter-role-line">${escapeHtml(proj.role)}</p>
            </div>

            <div>
              <a
                href="${escapeHtml(proj.liveUrl)}"
                target="_blank"
                rel="noopener noreferrer"
                class="visit-website-btn"
              >
                <span>Visit Website</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </header>

          <div class="chapter-showcase">
            <figure class="archival-plate">
              <div class="archival-plate__bar">
                <span>PLATE ${escapeHtml(proj.number)}.A · MONOGRAPH ILLUSTRATION</span>
                <span>ARCHIVAL ENGRAVING</span>
              </div>
              <div class="archival-plate__canvas" data-plate-svg="${escapeHtml(proj.previewKey)}">
                ${primaryVisualHtml}
              </div>
              <figcaption class="archival-plate__caption">
                ${escapeHtml(proj.previewCaption)}
              </figcaption>
            </figure>

            <aside class="spec-folio-card" aria-label="${escapeHtml(proj.title)} Key Architecture and Outcomes">
              <div>
                <div class="archival-plate__bar">
                  <span>PLATE ${escapeHtml(proj.number)}.B · KEY TELEMETRY &amp; DISTINCTIONS</span>
                  <span>INDEX</span>
                </div>
                <div class="spec-metrics-list">
                  ${proj.highlights
                    .map(
                      (h, hIdx) => `
                      <div class="spec-metric-row">
                        <span class="spec-metric-row__idx">0${hIdx + 1}</span>
                        <span class="spec-metric-row__label">${escapeHtml(h)}</span>
                      </div>`
                    )
                    .join("")}
                </div>
                ${galleryHtml}
              </div>

              <div style="padding-top: 0.9rem; border-top: 1px solid rgba(20,19,18,0.12); display:flex; align-items:center; justify-content:space-between; gap:10px;">
                <span class="font-mono" style="font-size:10px; letter-spacing:0.14em; text-transform:uppercase; color:rgba(20,19,18,0.52);">
                  VERIFIED PORTFOLIO RECORD
                </span>
                <a
                  href="${escapeHtml(proj.liveUrl)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="link-run font-mono"
                  style="font-size:10.5px; letter-spacing:0.12em; text-transform:uppercase; color:var(--mono-crimson);"
                >
                  OPEN PROJECT ↗
                </a>
              </div>
            </aside>
          </div>

          <div class="chapter-story-wrap">
            <div class="story-section-head">
              <span class="story-section-head__label">THE FULL STORY</span>
              <span class="story-section-head__rule" aria-hidden="true"></span>
            </div>

            <p class="story-overview">${escapeHtml(proj.story.overview)}</p>

            <div class="story-columns">
              <div class="story-col">
                <h3 class="story-col__rubric"><span>I.</span> Context &amp; Question</h3>
                <p class="story-col__body">${escapeHtml(proj.story.challenge)}</p>
              </div>
              <div class="story-col">
                <h3 class="story-col__rubric"><span>II.</span> Architecture &amp; Method</h3>
                <p class="story-col__body">${escapeHtml(proj.story.approach)}</p>
              </div>
              <div class="story-col">
                <h3 class="story-col__rubric"><span>III.</span> Impact &amp; Recognition</h3>
                <p class="story-col__body">${escapeHtml(proj.story.outcomes)}</p>
              </div>
            </div>

            <footer class="chapter-colophon">
              <div class="tech-stack-list" aria-label="Technologies and Methods">
                ${proj.tags.map((t) => `<span class="tech-pill">${escapeHtml(t)}</span>`).join("")}
              </div>
              <a
                href="${escapeHtml(proj.liveUrl)}"
                target="_blank"
                rel="noopener noreferrer"
                class="visit-website-btn visit-website-btn--outline"
              >
                <span>Visit Website</span>
                <span aria-hidden="true">↗</span>
              </a>
            </footer>
          </div>
        </article>
      `;
    })
    .join("");

  // Bind gallery lightbox triggers
  qsa("[data-lightbox-src]", root).forEach((btn) => {
    btn.addEventListener("click", () => {
      const src = btn.dataset.lightboxSrc;
      const cap = btn.dataset.lightboxCaption || "ARCHIVE PLATE";
      const body = qs("#lightbox-body");
      const capEl = qs("#lightbox-caption");
      if (body && src) {
        body.innerHTML = `<img src="${escapeHtml(src)}" alt="${escapeHtml(cap)}" />`;
        if (capEl) capEl.textContent = cap;
        openModal("lightbox-modal");
      }
    });
  });
}

/* --------------------------------------------------------------------------
   Bilingual Resumé Renderer (EN & VI) + Shared Chrome
   -------------------------------------------------------------------------- */
const RESUME_VI_FALLBACK = {
  educationHeading: "HỌC VẤN",
  university: "Trường Đại học Phương Đông — Khoa Truyền thông Đa phương tiện",
  expected: "Dự kiến tốt nghiệp: Tháng 05/2028",
  degree:
    "Cử nhân Truyền thông Đa phương tiện | Khoa Công nghệ Thông tin và Truyền thông",
  gpa: "GPA (học kỳ gần nhất): 4.0/4.0",
  concentrationLabel: "Định hướng chuyên sâu:",
  concentration:
    "Business Analyst (Phân tích Nghiệp vụ), Project Manager (Quản lý Dự án), Product Owner (Quản trị Sản phẩm), Phát triển Sản phẩm AI, Chuyển đổi Số, Khởi nghiệp Sản phẩm Công nghệ AI.",
  honorsLabel: "Giải thưởng & Danh hiệu (07):",
  honors: [
    "Quán quân Quốc gia, AI Arena (2026) — Google & ĐHQGHN tổ chức (Hạng 1 / 352 đội từ 80 trường ĐH)",
    "Top 50, AIRiser Vietnam (2026) — Google for Developers & Google Cloud",
    "Giải Nhì (Marketing) & Giải Khuyến khích Toàn cuộc, Digital Business Contest (2025)",
    "Top 400 / 1.000+ đội thi, L'Oréal Brandstorm (2026)",
    "Top 200, Đại sứ Sinh viên Google — Gemini Rising Star (2026)",
    "Giải Ba, Nghiên cứu Khoa học Sinh viên Cấp Trường (2026)",
    "Học bổng Khuyến khích Học tập Xuất sắc (Academic Excellence Scholarship)",
  ],
  expHeading: "KINH NGHIỆM LÀM VIỆC",
  experience: [
    {
      org: "CÔNG TY TNHH TECHCAMP (TECHCAMP CO., LTD)",
      role: "Trưởng nhóm Tư vấn Giải pháp AI (AI Solutions Consulting Team Lead)",
      period: "08/2026 – Hiện tại | Hà Nội",
      bullets: [
        "Dẫn dắt đội ngũ tư vấn giải pháp AI, đồng hành cùng doanh nghiệp SMEs ứng dụng AI thực tiễn và chuyển đổi số.",
        "Khảo sát, mô hình hóa quy trình nghiệp vụ (BPMN, UML) để xác định cơ hội tự động hóa và tích hợp AI với phạm vi, giá trị rõ ràng.",
        "Chuyển hóa yêu cầu khách hàng thành tài liệu đặc tả BRD/SRS, User Stories và Use Case; điều phối kỹ thuật đến nghiệm thu (UAT).",
      ],
    },
    {
      org: "GOOGLE (LÀM VIỆC TỪ XA)",
      role: "Đại sứ Sinh viên Google (GSA) — Hạng Rising Star",
      period: "01/2026 – 06/2026 | Remote",
      bullets: [
        "Top 200 Gemini Rising Star; chủ trì chuỗi workshop AI toàn trường thu hút hơn 200 sinh viên; sản xuất nội dung đăng tải trên kênh chính thức của Google.",
      ],
    },
    {
      org: "500BROS MEDIA",
      role: "Cộng tác viên Kỹ thuật Phát sóng (Technical Broadcast Collaborator)",
      period: "06/2026 | Hà Nội",
      bullets: [
        "Phụ trách vận hành kỹ thuật phát sóng trực tiếp cho hơn 5 giải đấu eSports lớn, xử lý sự cố thời gian thực trong chương trình.",
      ],
    },
  ],
  projectsHeading: "DỰ ÁN & THÀNH TỰU TIÊU BIỂU",
  projects: [
    {
      title: "TRACE EDU — Nền tảng Quản lý Lớp học & Đánh giá Quá trình Học tập bằng AI",
      year: "08/2026",
      bullets: [
        "Top 50 AIRiser Vietnam (2026) do Google for Developers và Google Cloud tổ chức.",
        "Độc lập xây dựng trọn gói (A–Z) hệ thống LMS full-stack trên Google AI Studio (Gemini API) với bộ máy Process Score phân tích log hội thoại AI qua 5 chiều trọng số nhằm đánh giá tư duy quá trình học tập.",
      ],
    },
    {
      title: "ARE U SURE (AUS) — Tiện ích Mở rộng Chrome Giảm thiểu Thiên kiến Nhận thức",
      year: "03/2025 – 06/2026",
      bullets: [
        "Độc lập phát triển từ ý tưởng đến sản phẩm hoàn chỉnh tiện ích Chrome gợi mở góc nhìn phản biện trên văn bản bôi đen và khởi tạo đối thoại tư duy phản biện cùng AI trên mạng xã hội Việt Nam.",
      ],
    },
    {
      title: "VSTYLE — Ứng dụng Web Phối đồ Việt Phục Thông minh & Thời trang Thích ứng bằng AI",
      year: "2026",
      bullets: [
        "Trưởng nhóm AIVortex — xây dựng sản phẩm giành ngôi Quán quân Quốc gia AI Arena 2026 (vượt qua 351 đội thi từ 80 trường ĐH; giành chuyến thăm Trụ sở Google Singapore).",
        "Tạo trang phục Việt Phục từ văn bản, phối đồ mix-and-match và trắc nghiệm di sản; chế độ Thời trang Thích ứng (Adaptive Fashion) thiết kế trang phục đo ni đóng giày cho người khuyết tật và người dùng xe lăn.",
      ],
    },
    {
      title: "ICE BEAR DBC — Chiến dịch Kinh doanh Số (Digital Business Contest)",
      year: "2025",
      bullets: [
        "Trưởng nhóm 5 thành viên; giành Giải Nhì hạng mục Marketing và Giải Khuyến khích toàn cuộc.",
        "Đăng ký thành công 200+ tên miền .id.vn trong 2 tháng; đạt 30.000+ lượt tiếp cận, 32.000+ tương tác và 2.000+ người theo dõi.",
      ],
    },
  ],
  researchHeading: "NGHIÊN CỨU KHOA HỌC & CÔNG BỐ QUỐC TẾ",
  publications: [
    "“DEQ-EC: Dynamic Exposure-Aware Measurement of Echo Chambers in Social Media Information Networks” — Công bố tại Kỷ yếu MIWAI 2026, Springer LNAI (Scopus, SJR Q2).",
    "“Designing AI-Resilient L2 Writing Assessments: A Performance-Based Framework for Prompting and Critically Evaluating AI” — Công bố tại Kỷ yếu Hội thảo Quốc tế AsiaCALL lần thứ 23.",
    "“Confirmation Bias and Algorithm Awareness: Links to Social Media Users' Responses to Conflicting Information in Vietnam” — Công bố tại Kỷ yếu Hội thảo Quốc gia VNICT lần thứ 29.",
    "“Cognitive Polarization on Vietnamese Social Networks” — Giải Ba Nghiên cứu Khoa học Sinh viên Cấp Trường (2026).",
  ],
  skillsHeading: "KỸ NĂNG, CHỨNG CHỈ & NGOẠI NGỮ",
  technical:
    "Python, SQL, Power BI, JavaScript, UML/BPMN, Google AI Studio (Gemini API), Prompt Engineering, Figma, Firebase; Quản trị Sản phẩm (Product Management), Lãnh đạo Đội nhóm (Team Leadership).",
  certifications:
    "Google Data Analytics, Project Management, Data-Driven Decision Making, Stakeholder Management.",
  languages: "Tiếng Việt (Bản ngữ), Tiếng Anh, Tiếng Trung (HSK 4).",
};

function renderResumeSheet() {
  const container = qs("#resume-modal-content");
  if (!container) return;

  qsa("[data-resume-lang]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.resumeLang === state.resumeLang);
  });

  const contact = CV_DATA.contact || {};
  const headerHtml = `
    <header class="cv-sheet__header">
      <h2 class="cv-sheet__name">LÃ UYỂN NHI (CLAIRE)</h2>
      <p class="cv-sheet__contacts">
        ${escapeHtml(contact.locationVi || "Cầu Giấy, Hà Nội")} &nbsp;|&nbsp;
        ${escapeHtml(contact.phoneDisplay || "0336 610 906")} &nbsp;|&nbsp;
        <a href="mailto:${escapeHtml(contact.email || "alexander.launie@gmail.com")}">${escapeHtml(contact.email || "alexander.launie@gmail.com")}</a> &nbsp;|&nbsp;
        <a href="${escapeHtml(contact.linkedinUrl || "https://linkedin.com/in/claire209/")}" target="_blank" rel="noopener noreferrer">${escapeHtml(contact.linkedinDisplay || "linkedin.com/in/claire209/")}</a> &nbsp;|&nbsp;
        <a href="${escapeHtml(contact.githubUrl || "https://github.com/lauyennhi")}" target="_blank" rel="noopener noreferrer">${escapeHtml(contact.githubDisplay || "github.com/lauyennhi")}</a>
      </p>
    </header>
  `;

  if (state.resumeLang === "vi") {
    const vi = RESUME_VI_FALLBACK;
    container.innerHTML = `
      <div id="resume-printable" class="cv-sheet" lang="vi">
        ${headerHtml}
        <section class="cv-sec">
          <h3 class="cv-sec__title">${vi.educationHeading}</h3>
          <div class="cv-entry">
            <div class="cv-entry__row">
              <span>${vi.university}</span>
              <span>${vi.expected}</span>
            </div>
            <p class="cv-entry__sub">${vi.degree} — <strong>${vi.gpa}</strong></p>
            <p style="font-size:13px;margin:4px 0 8px;">
              <strong>${vi.concentrationLabel}</strong> ${vi.concentration}
            </p>
            <p style="font-size:12.5px;font-weight:600;margin:6px 0 4px;">${vi.honorsLabel}</p>
            <ul class="cv-entry__bullets">
              ${vi.honors.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
            </ul>
          </div>
        </section>

        <section class="cv-sec">
          <h3 class="cv-sec__title">${vi.expHeading}</h3>
          ${vi.experience
            .map(
              (exp) => `
              <div class="cv-entry">
                <div class="cv-entry__row">
                  <span>${escapeHtml(exp.org)} — ${escapeHtml(exp.role)}</span>
                  <span>${escapeHtml(exp.period)}</span>
                </div>
                <ul class="cv-entry__bullets">
                  ${exp.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
                </ul>
              </div>`
            )
            .join("")}
        </section>

        <section class="cv-sec">
          <h3 class="cv-sec__title">${vi.projectsHeading}</h3>
          ${vi.projects
            .map(
              (p) => `
              <div class="cv-entry">
                <div class="cv-entry__row">
                  <span>${escapeHtml(p.title)}</span>
                  <span>${escapeHtml(p.year)}</span>
                </div>
                <ul class="cv-entry__bullets">
                  ${p.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
                </ul>
              </div>`
            )
            .join("")}
        </section>

        <section class="cv-sec">
          <h3 class="cv-sec__title">${vi.researchHeading}</h3>
          <ul class="cv-entry__bullets">
            ${vi.publications.map((pub) => `<li>${escapeHtml(pub)}</li>`).join("")}
          </ul>
        </section>

        <section class="cv-sec" style="margin-bottom:0;">
          <h3 class="cv-sec__title">${vi.skillsHeading}</h3>
          <ul class="cv-entry__bullets">
            <li><strong>Kỹ năng &amp; Công cụ:</strong> ${escapeHtml(vi.technical)}</li>
            <li><strong>Chứng chỉ:</strong> ${escapeHtml(vi.certifications)}</li>
            <li><strong>Ngoại ngữ:</strong> ${escapeHtml(vi.languages)}</li>
          </ul>
        </section>
      </div>
    `;
    return;
  }

  // English view
  const edu = CV_DATA.education || {};
  const honorsList = Array.isArray(edu.honors)
    ? edu.honors.map((h) => (typeof h === "string" ? h : h.title || ""))
    : RESUME_VI_FALLBACK.honors;
  const formalExp = (CV_DATA.experience || []).filter(
    (e) => e.inFormalCvExperience !== false && e.id !== "ai-arena"
  );
  const publications = (CV_DATA.research || []).filter(
    (r) => r.isPublication !== false
  );
  const archiveProjects = resolveProjectsArchive();

  container.innerHTML = `
    <div id="resume-printable" class="cv-sheet" lang="en">
      ${headerHtml}
      <section class="cv-sec">
        <h3 class="cv-sec__title">Education</h3>
        <div class="cv-entry">
          <div class="cv-entry__row">
            <span>${escapeHtml(edu.university || "Phương Đông University - Faculty of Multimedia Communication")}</span>
            <span>${escapeHtml(edu.expected || "Expected May 2028")}</span>
          </div>
          <p class="cv-entry__sub">${escapeHtml(edu.degree || "Bachelor of Multimedia Communication | Faculty of Information and Communication Technology")} — <strong>${escapeHtml(edu.gpa || "GPA (latest semester): 4.0/4.0")}</strong></p>
          <p style="font-size:13px;margin:4px 0 8px;">
            <strong>Concentration:</strong> ${escapeHtml(edu.concentration || "")}
          </p>
          <p style="font-size:12.5px;font-weight:600;margin:6px 0 4px;">Honors and Awards:</p>
          <ul class="cv-entry__bullets">
            ${honorsList.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
          </ul>
        </div>
      </section>

      <section class="cv-sec">
        <h3 class="cv-sec__title">Professional Experience</h3>
        ${formalExp
          .map(
            (exp) => `
          <div class="cv-entry">
            <div class="cv-entry__row">
              <span>${escapeHtml(exp.org)} — ${escapeHtml(exp.role)}</span>
              <span>${escapeHtml(exp.periodFull || exp.periodShort)}</span>
            </div>
            <ul class="cv-entry__bullets">
              ${(exp.bullets || []).map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
            </ul>
          </div>`
          )
          .join("")}
      </section>

      <section class="cv-sec">
        <h3 class="cv-sec__title">Project Experience &amp; Achievements</h3>
        ${archiveProjects
          .map(
            (proj) => `
          <div class="cv-entry">
            <div class="cv-entry__row">
              <span>${escapeHtml(proj.title)} — ${escapeHtml(proj.subtitle)}</span>
              <span>${escapeHtml(proj.year)}</span>
            </div>
            <ul class="cv-entry__bullets">
              ${proj.highlights.slice(0, 3).map((d) => `<li>${escapeHtml(d)}</li>`).join("")}
            </ul>
          </div>`
          )
          .join("")}
      </section>

      <section class="cv-sec">
        <h3 class="cv-sec__title">Research &amp; Publications</h3>
        <ul class="cv-entry__bullets">
          ${publications
            .map(
              (pub) =>
                `<li><strong>${escapeHtml(pub.quote)}</strong> — ${escapeHtml(pub.venue)}</li>`
            )
            .join("")}
        </ul>
      </section>

      <section class="cv-sec" style="margin-bottom:0;">
        <h3 class="cv-sec__title">Skills, Certifications &amp; Languages</h3>
        <ul class="cv-entry__bullets">
          <li><strong>Technical Skills &amp; Tools:</strong> ${escapeHtml(CV_DATA.skills?.technical || "")}</li>
          <li><strong>Certifications:</strong> ${escapeHtml(CV_DATA.skills?.certifications || "")}</li>
          <li><strong>Languages:</strong> ${escapeHtml(CV_DATA.skills?.languages || "")}</li>
        </ul>
      </section>
    </div>
  `;
}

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

function setMenuOpen(open) {
  state.menuOpen = Boolean(open);
  const dock = qs("#menu-dock");
  const toggle = qs("#menu-toggle");
  if (dock) dock.classList.toggle("is-open", state.menuOpen);
  if (toggle) toggle.setAttribute("aria-expanded", String(state.menuOpen));
}

function smoothScrollToY(targetY, duration = 680) {
  const startY = window.scrollY;
  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  );
  const clamped = Math.max(0, Math.min(targetY, maxScroll));
  const delta = clamped - startY;
  if (Math.abs(delta) < 2) return;
  const startTs = performance.now();
  const ease = (t) => 1 - Math.pow(1 - t, 5);

  function tick(now) {
    const t = Math.min(1, (now - startTs) / duration);
    window.scrollTo(0, startY + delta * ease(t));
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function initSharedChrome() {
  const sprigRight = qs("#masthead-sprig-right");
  const sprigLeft = qs("#masthead-sprig-left");
  const footerBranch = qs("#footer-branch");
  if (sprigRight && ENGRAVINGS.branchRight) sprigRight.innerHTML = ENGRAVINGS.branchRight;
  if (sprigLeft && ENGRAVINGS.branchLeft) sprigLeft.innerHTML = ENGRAVINGS.branchLeft;
  if (footerBranch && ENGRAVINGS.branchNight) footerBranch.innerHTML = ENGRAVINGS.branchNight;

  initSakuraCanvases({
    footerCanvas: qs("#footer-canvas"),
  });

  // Footer staggered letters (keeping Vietnamese diacritic glyphs intact)
  const wrapWord = (el, baseIdx = 0) => {
    if (!el) return;
    const chars = Array.from(el.textContent || "");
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

  renderResumeSheet();

  qsa("[data-resume-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.resumeLang = btn.dataset.resumeLang || "en";
      renderResumeSheet();
    });
  });

  qsa("[data-open-resume]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setMenuOpen(false);
      openModal("resume-modal");
    });
  });

  qsa("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", () => closeModal(el.dataset.closeModal));
  });

  const printBtn = qs("#print-resume-btn");
  if (printBtn) printBtn.addEventListener("click", () => window.print());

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

  const topBtn = qs("#back-to-top-btn");
  if (topBtn) {
    topBtn.addEventListener("click", () => smoothScrollToY(0, 760));
  }

  // Chapter nav smooth scrolling
  qsa("[data-chapter-link]").forEach((link) => {
    link.addEventListener("click", (e) => {
      const targetId = link.dataset.chapterLink;
      const targetEl = targetId ? qs(`#${targetId}`) : null;
      if (!targetEl) return;
      e.preventDefault();
      history.replaceState(null, "", `#${targetId}`);
      const y = window.scrollY + targetEl.getBoundingClientRect().top - 64;
      smoothScrollToY(y, 640);
    });
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setMenuOpen(false);
      closeModal("resume-modal");
      closeModal("lightbox-modal");
    }
  });
}

function onScrollTelemetry() {
  const vh = window.innerHeight || 900;
  const mainSurface = qs("#main-content");
  const dockY = vh - 44;
  const ribbonY = vh * 0.5;

  let footerAtDock = false;
  let footerAtRibbon = false;
  let footerWordmarkVisible = false;

  if (mainSurface) {
    const rect = mainSurface.getBoundingClientRect();
    footerAtDock = rect.bottom <= dockY;
    footerAtRibbon = rect.bottom <= ribbonY;
    footerWordmarkVisible = rect.bottom <= vh * 0.8;
  }

  document.body.dataset.dockDark = String(footerAtDock);
  document.body.dataset.ribbonDark = String(footerAtRibbon);
  document.body.dataset.navDark = String(footerAtDock || footerAtRibbon);

  const fw = qs("#footer-wordmark");
  if (fw) {
    fw.classList.toggle("is-revealed", footerWordmarkVisible);
    fw.dataset.fwReady = String(footerWordmarkVisible);
  }

  // Active chapter tracking
  const chapters = qsa("[data-chapter-section]");
  let currentId = chapters[0]?.dataset.chapterSection || "trace-edu";
  let currentIdx = 1;
  chapters.forEach((sec, idx) => {
    if (sec.getBoundingClientRect().top <= vh * 0.36) {
      currentId = sec.dataset.chapterSection;
      currentIdx = idx + 1;
    }
  });

  if (currentId !== state.activeChapterId) {
    state.activeChapterId = currentId;
  }

  qsa("[data-chapter-link]").forEach((link) => {
    link.classList.toggle("is-active", link.dataset.chapterLink === currentId);
  });

  const indicator = qs("#chapter-active-indicator");
  if (indicator) {
    indicator.textContent = `CHAPTER 0${currentIdx} / 0${chapters.length || 4}`;
  }
}

function handleInitialHash() {
  const rawHash = (window.location.hash || "").replace(/^#/, "").trim();
  if (!rawHash) return;
  const normalized = rawHash === "trace-ai" ? "trace-edu" : rawHash;
  const target = qs(`#${CSS.escape(normalized)}`);
  if (target) {
    requestAnimationFrame(() => {
      const y = window.scrollY + target.getBoundingClientRect().top - 64;
      window.scrollTo(0, Math.max(0, y));
      onScrollTelemetry();
    });
  }
}

function bootstrap() {
  renderProjectsChapters();
  initSharedChrome();
  window.addEventListener("scroll", onScrollTelemetry, { passive: true });
  window.addEventListener("resize", onScrollTelemetry);
  onScrollTelemetry();
  handleInitialHash();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap);
} else {
  bootstrap();
}
