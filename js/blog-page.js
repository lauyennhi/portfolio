import { CV_DATA } from "./cv-data.js";
import { ENGRAVINGS } from "../assets/engravings.js";
import { initSakuraCanvases } from "./sakura-canvas.js";

/* ==========================================================================
   Literary Reading Room & Owner-Only Author Studio — Claire (Lã Uyển Nhi)
   Public visitors see a pure, distraction-free journal; Author Studio unlocks
   ONLY after SHA-256 verification via POST /api/auth/verify.
   ========================================================================== */

const TOKEN_STORAGE_KEY = "claire_blog_author_token";

const qs = (sel, root = document) => root.querySelector(sel);
const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const state = {
  posts: [],
  activeTag: "ALL",
  selectedPostId: null,
  isAuthor: false,
  authorToken: "",
  editorOpen: false,
  menuOpen: false,
  resumeLang: "en",
};

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function sha256Hex(message) {
  if (window.crypto && window.crypto.subtle) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  return "";
}

/* --------------------------------------------------------------------------
   1. Rich Literary Markdown-to-HTML Renderer (Headings, Quotes, Figures)
   -------------------------------------------------------------------------- */
function formatInlineMarkdown(rawLine) {
  let s = escapeHtml(rawLine);
  // Bold **text**
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  // Italic *text*
  s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  // Inline code `code`
  s = s.replace(/`([^`]+)`/g, '<code class="font-mono" style="font-size:0.86em;">$1</code>');
  // Links [label](url)
  s = s.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+|\.\/[^\s)]+|\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer" class="link-run" style="color:var(--mono-crimson);">$1</a>'
  );
  return s;
}

function renderManuscriptBody(markdown) {
  const lines = String(markdown || "").replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let paragraphBuf = [];
  let listType = null;
  let listItems = [];

  const flushParagraph = () => {
    if (!paragraphBuf.length) return;
    const joined = paragraphBuf.join(" ").trim();
    if (joined) {
      blocks.push(`<p>${formatInlineMarkdown(joined)}</p>`);
    }
    paragraphBuf = [];
  };

  const flushList = () => {
    if (!listType || !listItems.length) return;
    const tag = listType === "ol" ? "ol" : "ul";
    blocks.push(
      `<${tag}>${listItems
        .map((li) => `<li>${formatInlineMarkdown(li)}</li>`)
        .join("")}</${tag}>`
    );
    listType = null;
    listItems = [];
  };

  for (const raw of lines) {
    const trimmed = raw.trim();

    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    // Standalone image figure: ![Caption](url)
    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\((.+)\)$/);
    if (imgMatch) {
      flushParagraph();
      flushList();
      const caption = imgMatch[1].trim();
      const src = imgMatch[2].trim();
      blocks.push(`
        <figure class="essay-inline-figure">
          <img src="${escapeHtml(src)}" alt="${escapeHtml(caption || "Essay illustration")}" loading="lazy" />
          ${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ""}
        </figure>
      `);
      continue;
    }

    // Headings
    if (trimmed.startsWith("### ")) {
      flushParagraph();
      flushList();
      blocks.push(`<h3>${formatInlineMarkdown(trimmed.slice(4))}</h3>`);
      continue;
    }
    if (trimmed.startsWith("## ")) {
      flushParagraph();
      flushList();
      blocks.push(`<h2>${formatInlineMarkdown(trimmed.slice(3))}</h2>`);
      continue;
    }

    // Pull quote
    if (trimmed.startsWith("> ")) {
      flushParagraph();
      flushList();
      blocks.push(`<blockquote>${formatInlineMarkdown(trimmed.slice(2))}</blockquote>`);
      continue;
    }

    // Unordered list
    const ulMatch = trimmed.match(/^[-*]\s+(.+)$/);
    if (ulMatch) {
      flushParagraph();
      if (listType && listType !== "ul") flushList();
      listType = "ul";
      listItems.push(ulMatch[1]);
      continue;
    }

    // Ordered list
    const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      flushParagraph();
      if (listType && listType !== "ol") flushList();
      listType = "ol";
      listItems.push(olMatch[1]);
      continue;
    }

    flushList();
    paragraphBuf.push(trimmed);
  }

  flushParagraph();
  flushList();

  return blocks.join("\n");
}

/* --------------------------------------------------------------------------
   2. Data Fetching & Author Authentication
   -------------------------------------------------------------------------- */
async function loadPostsFromServer() {
  try {
    const res = await fetch("/api/posts", {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.posts)) {
        state.posts = data.posts;
        return;
      }
    }
  } catch {
    // Fallback to static JSON when running under a plain static server
  }

  try {
    const fallbackRes = await fetch("./data/blog-posts.json", { cache: "no-store" });
    if (fallbackRes.ok) {
      const data = await fallbackRes.json();
      state.posts = Array.isArray(data.posts)
        ? data.posts
        : Array.isArray(data)
          ? data
          : [];
    }
  } catch {
    state.posts = [];
  }
}

function setAuthorMode(authenticated, token = "") {
  state.isAuthor = Boolean(authenticated && token);
  state.authorToken = state.isAuthor ? token : "";

  if (state.isAuthor) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    state.editorOpen = false;
  }

  document.body.classList.toggle("is-author-mode", state.isAuthor);

  const editorPanel = qs("#author-editor-panel");
  if (editorPanel && !state.isAuthor) {
    editorPanel.classList.add("is-collapsed");
  }

  const colophonBtn = qs("#author-signin-trigger");
  if (colophonBtn) {
    colophonBtn.textContent = state.isAuthor
      ? "Author Studio ✓"
      : "Author Sign-In";
  }

  renderBlogView();
}

async function restoreAuthorSession() {
  const saved = localStorage.getItem(TOKEN_STORAGE_KEY) || "";
  if (!saved) {
    setAuthorMode(false, "");
    return;
  }

  try {
    const res = await fetch("/api/auth/verify", {
      method: "GET",
      headers: { Authorization: `Bearer ${saved}` },
    });
    if (res.ok) {
      setAuthorMode(true, saved);
      return;
    }
  } catch {
    // Server API unreachable -> keep strict visitor safety
  }
  setAuthorMode(false, "");
}

/* --------------------------------------------------------------------------
   3. Rendering Filter Bar, Essay Cards & Distraction-Free Reading Room
   -------------------------------------------------------------------------- */
function getFilteredPosts() {
  if (state.activeTag === "ALL") return state.posts;
  return state.posts.filter((p) =>
    (p.tags || []).some(
      (t) => t.toLowerCase() === state.activeTag.toLowerCase()
    )
  );
}

function renderTagFilters() {
  const wrap = qs("#blog-tag-filters");
  if (!wrap) return;

  const uniqueTags = [];
  const seen = new Set();
  state.posts.forEach((p) => {
    (p.tags || []).forEach((tag) => {
      const key = String(tag).trim();
      if (key && !seen.has(key.toLowerCase())) {
        seen.add(key.toLowerCase());
        uniqueTags.push(key);
      }
    });
  });

  const allButtons = ["ALL", ...uniqueTags];
  wrap.innerHTML = allButtons
    .map((tag) => {
      const active = tag.toLowerCase() === state.activeTag.toLowerCase();
      const label = tag === "ALL" ? "All Notes" : tag;
      return `<button type="button" class="tag-filter-btn${active ? " is-active" : ""}" data-tag-filter="${escapeHtml(tag)}">${escapeHtml(label)}</button>`;
    })
    .join("");

  qsa("[data-tag-filter]", wrap).forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeTag = btn.dataset.tagFilter || "ALL";
      const visible = getFilteredPosts();
      if (
        visible.length &&
        !visible.some((p) => p.id === state.selectedPostId)
      ) {
        state.selectedPostId = visible[0].id;
      }
      renderBlogView();
    });
  });
}

function renderEssayCards(filteredPosts) {
  const grid = qs("#essay-index-grid");
  const totalCountEl = qs("#masthead-post-count");
  const visibleCountEl = qs("#blog-visible-count");
  if (!grid) return;

  const pad = (n) => String(n).padStart(2, "0");
  if (totalCountEl) {
    totalCountEl.textContent = `${pad(state.posts.length)} PUBLISHED ${state.posts.length === 1 ? "ESSAY" : "ESSAYS"}`;
  }
  if (visibleCountEl) {
    visibleCountEl.textContent = `SHOWING ${pad(filteredPosts.length)} ${filteredPosts.length === 1 ? "ESSAY" : "ESSAYS"}`;
  }

  if (!filteredPosts.length) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; padding: 2.5rem; text-align: center; border: 1px dashed var(--mono-rule);">
        <p class="font-ivy-italic" style="font-size: 1.4rem;">No essays found for this topic yet.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filteredPosts
    .map((post) => {
      const isSelected = post.id === state.selectedPostId;
      const thumbHtml = post.coverImage
        ? `<div class="essay-card__thumb"><img src="${escapeHtml(post.coverImage)}" alt="${escapeHtml(post.title)} cover plate" loading="lazy" /></div>`
        : "";

      // Strictly omit author controls from DOM when not authenticated
      const authorBtnsHtml = state.isAuthor
        ? `
          <div class="essay-card__author-btns author-only">
            <button type="button" class="card-mini-btn" data-edit-post="${escapeHtml(post.id)}">Edit</button>
            <button type="button" class="card-mini-btn" data-delete-post="${escapeHtml(post.id)}">Delete</button>
          </div>
        `
        : "";

      return `
        <article
          class="essay-card${isSelected ? " is-selected" : ""}"
          data-select-post="${escapeHtml(post.id)}"
          tabindex="0"
          role="button"
          aria-pressed="${String(isSelected)}"
        >
          <div>
            ${thumbHtml}
            <div class="essay-card__meta">
              <span>${escapeHtml(post.category || "Essay")}</span>
              <span aria-hidden="true">·</span>
              <span>${escapeHtml(post.readingTime || "4 min read")}</span>
            </div>
            <h2 class="essay-card__title">${escapeHtml(post.title)}</h2>
            <p class="essay-card__excerpt">${escapeHtml(post.excerpt || post.subtitle || "")}</p>
          </div>

          <div class="essay-card__foot">
            <span class="essay-card__read">${isSelected ? "READING NOW ↓" : "READ ESSAY →"}</span>
            ${authorBtnsHtml}
          </div>
        </article>
      `;
    })
    .join("");

  qsa("[data-select-post]", grid).forEach((card) => {
    const activate = (e) => {
      if (e.target.closest("[data-edit-post], [data-delete-post]")) return;
      state.selectedPostId = card.dataset.selectPost;
      history.replaceState(null, "", `#${state.selectedPostId}`);
      renderBlogView();
      const room = qs("#essay-reading-room");
      if (room) {
        const y = window.scrollY + room.getBoundingClientRect().top - 28;
        smoothScrollToY(y, 580);
      }
    };

    card.addEventListener("click", activate);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activate(e);
      }
    });
  });

  if (state.isAuthor) {
    qsa("[data-edit-post]", grid).forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const post = state.posts.find((p) => p.id === btn.dataset.editPost);
        if (post) openEditorForPost(post);
      });
    });

    qsa("[data-delete-post]", grid).forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        await handleDeletePost(btn.dataset.deletePost);
      });
    });
  }
}

function renderReadingRoom(filteredPosts) {
  const reader = qs("#essay-reader");
  if (!reader) return;

  const post =
    state.posts.find((p) => p.id === state.selectedPostId) ||
    filteredPosts[0] ||
    state.posts[0];

  if (!post) {
    reader.innerHTML = `
      <p class="font-ivy-italic" style="text-align:center; font-size:1.45rem; padding:2rem 0;">
        The notebook is currently quiet.
      </p>
    `;
    return;
  }

  state.selectedPostId = post.id;

  const coverFigureHtml = post.coverImage
    ? `
      <figure class="essay-cover-figure">
        <img src="${escapeHtml(post.coverImage)}" alt="${escapeHtml(post.title)} cover illustration" />
        ${post.coverCaption ? `<figcaption>${escapeHtml(post.coverCaption)}</figcaption>` : ""}
      </figure>
    `
    : "";

  const tagsHtml = (post.tags || []).length
    ? `
      <div class="reading-article__tags" aria-label="Essay Tags">
        ${post.tags.map((t) => `<span class="tech-pill">${escapeHtml(t)}</span>`).join("")}
      </div>
    `
    : "";

  const currentIdx = filteredPosts.findIndex((p) => p.id === post.id);
  const prevPost = currentIdx > 0 ? filteredPosts[currentIdx - 1] : null;
  const nextPost =
    currentIdx >= 0 && currentIdx < filteredPosts.length - 1
      ? filteredPosts[currentIdx + 1]
      : null;

  reader.innerHTML = `
    <div class="reading-article__kicker">
      <span>${escapeHtml(post.category || "Essay & Reflection")}</span>
      <span aria-hidden="true">·</span>
      <span>${escapeHtml(post.dateDisplay || "2026")}</span>
      <span aria-hidden="true">·</span>
      <span>${escapeHtml(post.readingTime || "4 min read")}</span>
    </div>

    <h2 class="reading-article__title">${escapeHtml(post.title)}</h2>
    ${post.subtitle ? `<p class="reading-article__subtitle">${escapeHtml(post.subtitle)}</p>` : ""}

    <div class="reading-article__byline">
      <span>WRITTEN BY ${escapeHtml((post.author || "Claire (Lã Uyển Nhi)").toUpperCase())}</span>
      <span>HANOI · MONOGRAPH EDITION</span>
    </div>

    ${coverFigureHtml}

    <div class="essay-prose">
      ${renderManuscriptBody(post.content)}
    </div>

    ${tagsHtml}

    <nav class="reading-pager" aria-label="Adjacent Essays">
      <div>
        ${
          prevPost
            ? `<button type="button" class="link-run font-mono" style="font-size:11px; letter-spacing:0.12em; text-transform:uppercase;" data-pager-post="${escapeHtml(prevPost.id)}">← ${escapeHtml(prevPost.title)}</button>`
            : ""
        }
      </div>
      <div>
        ${
          nextPost
            ? `<button type="button" class="link-run font-mono" style="font-size:11px; letter-spacing:0.12em; text-transform:uppercase;" data-pager-post="${escapeHtml(nextPost.id)}">${escapeHtml(nextPost.title)} →</button>`
            : ""
        }
      </div>
    </nav>
  `;

  qsa("[data-pager-post]", reader).forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedPostId = btn.dataset.pagerPost;
      history.replaceState(null, "", `#${state.selectedPostId}`);
      renderBlogView();
      const room = qs("#essay-reading-room");
      if (room) {
        smoothScrollToY(window.scrollY + room.getBoundingClientRect().top - 28, 560);
      }
    });
  });
}

function renderBlogView() {
  renderTagFilters();
  const filtered = getFilteredPosts();
  if (
    !state.selectedPostId ||
    !state.posts.some((p) => p.id === state.selectedPostId)
  ) {
    state.selectedPostId = (filtered[0] || state.posts[0] || {}).id || null;
  }
  renderEssayCards(filtered);
  renderReadingRoom(filtered);
}

/* --------------------------------------------------------------------------
   4. Author Studio Actions: Create, Edit, Upload Images & Delete
   -------------------------------------------------------------------------- */
function updateLivePreview() {
  const preview = qs("#editor-live-preview");
  if (!preview) return;
  const title = (qs("#editor-title")?.value || "").trim() || "Untitled Essay";
  const subtitle = (qs("#editor-subtitle")?.value || "").trim();
  const coverUrl = (qs("#editor-cover-url")?.value || "").trim();
  const coverCap = (qs("#editor-cover-caption")?.value || "").trim();
  const content = qs("#editor-content")?.value || "";

  preview.innerHTML = `
    <h3 class="font-angie" style="font-size:1.55rem; line-height:1.15; margin-bottom:0.45rem;">${escapeHtml(title)}</h3>
    ${subtitle ? `<p class="font-ivy-italic" style="font-size:1.15rem; color:var(--mono-ink-soft); margin-bottom:1rem;">${escapeHtml(subtitle)}</p>` : ""}
    ${
      coverUrl
        ? `<figure class="essay-cover-figure" style="margin-bottom:1.25rem;">
            <img src="${escapeHtml(coverUrl)}" alt="Cover preview" />
            ${coverCap ? `<figcaption>${escapeHtml(coverCap)}</figcaption>` : ""}
          </figure>`
        : ""
    }
    <div class="essay-prose" style="font-size:1.1rem;">
      ${renderManuscriptBody(content)}
    </div>
  `;
}

function openEditorForPost(post = null) {
  if (!state.isAuthor) return;
  const panel = qs("#author-editor-panel");
  const heading = qs("#editor-heading");
  const statusEl = qs("#editor-status");
  if (!panel) return;

  qs("#editor-post-id").value = post ? post.id : "";
  qs("#editor-title").value = post ? post.title || "" : "";
  qs("#editor-subtitle").value = post ? post.subtitle || "" : "";
  qs("#editor-category").value = post
    ? post.category || ""
    : "Essay & Reflection";
  qs("#editor-tags").value = post ? (post.tags || []).join(", ") : "";
  qs("#editor-cover-url").value = post ? post.coverImage || "" : "";
  qs("#editor-cover-caption").value = post ? post.coverCaption || "" : "";
  qs("#editor-content").value = post ? post.content || "" : "";

  if (heading) {
    heading.textContent = post
      ? `Editing: ${post.title}`
      : "Compose New Monograph Essay";
  }
  if (statusEl) statusEl.textContent = "";

  state.editorOpen = true;
  panel.classList.remove("is-collapsed");
  updateLivePreview();

  const y = window.scrollY + panel.getBoundingClientRect().top - 24;
  smoothScrollToY(y, 500);
}

function closeEditorPanel() {
  state.editorOpen = false;
  const panel = qs("#author-editor-panel");
  if (panel) panel.classList.add("is-collapsed");
}

async function uploadImageFile(file) {
  if (!file || !state.authorToken) return null;
  const statusEl = qs("#editor-status");
  if (statusEl) statusEl.textContent = `Uploading "${file.name}"...`;

  const formData = new FormData();
  formData.append("file", file, file.name);

  const res = await fetch("/api/upload", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${state.authorToken}`,
    },
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) {
    throw new Error(data.error || `Upload failed (${res.status})`);
  }
  if (statusEl) statusEl.textContent = `Uploaded image to ${data.url}`;
  return data.url;
}

async function handleDeletePost(postId) {
  if (!state.isAuthor || !postId) return;
  const target = state.posts.find((p) => p.id === postId);
  const label = target ? target.title : postId;
  if (!window.confirm(`Delete essay "${label}" permanently?`)) return;

  const res = await fetch(`/api/posts/${encodeURIComponent(postId)}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${state.authorToken}`,
    },
  });

  if (res.status === 401) {
    setAuthorMode(false, "");
    openModal("author-auth-modal");
    return;
  }

  if (res.ok) {
    if (qs("#editor-post-id")?.value === postId) {
      closeEditorPanel();
    }
    await loadPostsFromServer();
    if (state.selectedPostId === postId) {
      state.selectedPostId = state.posts[0]?.id || null;
    }
    renderBlogView();
  }
}

function initAuthorStudioBindings() {
  const signinTrigger = qs("#author-signin-trigger");
  const authForm = qs("#author-auth-form");
  const passcodeInput = qs("#author-passcode-input");
  const authError = qs("#author-auth-error");

  if (signinTrigger) {
    signinTrigger.addEventListener("click", () => {
      if (state.isAuthor) {
        const bar = qs("#author-studio-bar");
        if (bar) {
          smoothScrollToY(window.scrollY + bar.getBoundingClientRect().top - 28, 520);
        }
        return;
      }
      if (authError) authError.textContent = "";
      if (passcodeInput) passcodeInput.value = "";
      openModal("author-auth-modal");
      setTimeout(() => passcodeInput?.focus(), 80);
    });
  }

  // Secret keyboard shortcut Ctrl+Shift+E & ?author=1 URL param
  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "e") {
      e.preventDefault();
      if (state.isAuthor) {
        openEditorForPost(null);
      } else {
        openModal("author-auth-modal");
        setTimeout(() => passcodeInput?.focus(), 80);
      }
    }
  });

  if (authForm) {
    authForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const rawPass = (passcodeInput?.value || "").trim();
      if (!rawPass) return;

      if (authError) authError.textContent = "Verifying passcode...";
      try {
        const passcodeHash = await sha256Hex(rawPass);
        const res = await fetch("/api/auth/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ passcode: rawPass, passcodeHash }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.token) {
          if (authError) {
            authError.textContent =
              data.error || "Incorrect passcode. Author Studio remains locked.";
          }
          return;
        }
        if (passcodeInput) passcodeInput.value = "";
        if (authError) authError.textContent = "";
        closeModal("author-auth-modal");
        setAuthorMode(true, data.token);
      } catch {
        if (authError) {
          authError.textContent =
            "Author API unreachable. Start server.py on port 8090 to publish.";
        }
      }
    });
  }

  // Studio bar controls
  qs("#btn-new-essay")?.addEventListener("click", () => openEditorForPost(null));
  qs("#btn-edit-current")?.addEventListener("click", () => {
    const current = state.posts.find((p) => p.id === state.selectedPostId);
    openEditorForPost(current || null);
  });
  qs("#btn-delete-current")?.addEventListener("click", async () => {
    if (state.selectedPostId) {
      await handleDeletePost(state.selectedPostId);
    }
  });
  qs("#btn-author-logout")?.addEventListener("click", () => {
    setAuthorMode(false, "");
  });
  qs("#btn-close-editor")?.addEventListener("click", closeEditorPanel);

  // Live preview bindings
  [
    "#editor-title",
    "#editor-subtitle",
    "#editor-cover-url",
    "#editor-cover-caption",
    "#editor-content",
  ].forEach((sel) => {
    qs(sel)?.addEventListener("input", updateLivePreview);
  });

  // Formatting toolbar buttons
  qsa("[data-md-insert]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ta = qs("#editor-content");
      if (!ta) return;
      const start = ta.selectionStart || 0;
      const end = ta.selectionEnd || 0;
      const selected = ta.value.slice(start, end);
      const kind = btn.dataset.mdInsert;
      let snippet = "";
      if (kind === "h2") snippet = `\n## ${selected || "Section Heading"}\n`;
      else if (kind === "quote")
        snippet = `\n> “${selected || "A quiet observation worth pausing on."}”\n`;
      else if (kind === "bold") snippet = `**${selected || "emphasis"}**`;
      else if (kind === "italic") snippet = `*${selected || "reflection"}*`;

      ta.setRangeText(snippet, start, end, "end");
      ta.focus();
      updateLivePreview();
    });
  });

  // Cover & Inline image uploads
  const coverInput = qs("#cover-file-input");
  if (coverInput) {
    coverInput.addEventListener("change", async () => {
      const file = coverInput.files?.[0];
      if (!file) return;
      try {
        const url = await uploadImageFile(file);
        if (url) {
          qs("#editor-cover-url").value = url;
          updateLivePreview();
        }
      } catch (err) {
        const statusEl = qs("#editor-status");
        if (statusEl) statusEl.textContent = err.message;
      } finally {
        coverInput.value = "";
      }
    });
  }

  const inlineInput = qs("#inline-file-input");
  if (inlineInput) {
    inlineInput.addEventListener("change", async () => {
      const file = inlineInput.files?.[0];
      if (!file) return;
      try {
        const url = await uploadImageFile(file);
        const ta = qs("#editor-content");
        if (url && ta) {
          const pos = ta.selectionEnd ?? ta.value.length;
          const md = `\n\n![Illustration plate](${url})\n\n`;
          ta.setRangeText(md, pos, pos, "end");
          updateLivePreview();
        }
      } catch (err) {
        const statusEl = qs("#editor-status");
        if (statusEl) statusEl.textContent = err.message;
      } finally {
        inlineInput.value = "";
      }
    });
  }

  // Save / Publish form submit
  const editorForm = qs("#essay-editor-form");
  if (editorForm) {
    editorForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!state.isAuthor || !state.authorToken) return;

      const statusEl = qs("#editor-status");
      const existingId = (qs("#editor-post-id")?.value || "").trim();
      const title = (qs("#editor-title")?.value || "").trim();
      if (!title) {
        if (statusEl) statusEl.textContent = "Please enter an essay title.";
        qs("#editor-title")?.focus();
        return;
      }

      const payload = {
        title,
        subtitle: (qs("#editor-subtitle")?.value || "").trim(),
        category:
          (qs("#editor-category")?.value || "").trim() || "Essay & Reflection",
        tags: (qs("#editor-tags")?.value || "")
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        coverImage: (qs("#editor-cover-url")?.value || "").trim(),
        coverCaption: (qs("#editor-cover-caption")?.value || "").trim(),
        content: (qs("#editor-content")?.value || "").trim(),
      };

      if (statusEl) statusEl.textContent = "Saving to monograph archive...";

      const endpoint = existingId
        ? `/api/posts/${encodeURIComponent(existingId)}`
        : "/api/posts";
      const method = existingId ? "PUT" : "POST";

      try {
        const res = await fetch(endpoint, {
          method,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${state.authorToken}`,
          },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));

        if (res.status === 401) {
          setAuthorMode(false, "");
          openModal("author-auth-modal");
          return;
        }
        if (!res.ok || !data.post) {
          if (statusEl) {
            statusEl.textContent = data.error || "Failed to save essay.";
          }
          return;
        }

        await loadPostsFromServer();
        state.activeTag = "ALL";
        state.selectedPostId = data.post.id;
        closeEditorPanel();
        renderBlogView();
      } catch {
        if (statusEl) {
          statusEl.textContent = "Network error while saving essay.";
        }
      }
    });
  }
}

/* --------------------------------------------------------------------------
   5. Shared Bilingual Resumé Modal & Subpage Chrome
   -------------------------------------------------------------------------- */
const RESUME_VI_SHEET = {
  educationHeading: "HỌC VẤN",
  university: "Trường Đại học Phương Đông — Khoa Truyền thông Đa phương tiện",
  expected: "Dự kiến tốt nghiệp: Tháng 05/2028",
  degree:
    "Cử nhân Truyền thông Đa phương tiện | Khoa Công nghệ Thông tin và Truyền thông",
  gpa: "GPA (học kỳ gần nhất): 4.0/4.0",
  concentration:
    "Business Analyst (Phân tích Nghiệp vụ), Project Manager (Quản lý Dự án), Product Owner (Quản trị Sản phẩm), Phát triển Sản phẩm AI, Chuyển đổi Số, Khởi nghiệp Sản phẩm Công nghệ AI.",
  honors: [
    "Quán quân Quốc gia, AI Arena (2026) — Google & ĐHQGHN tổ chức (Hạng 1 / 352 đội từ 80 trường ĐH)",
    "Top 50, AIRiser Vietnam (2026) — Google for Developers & Google Cloud",
    "Giải Nhì (Marketing) & Giải Khuyến khích Toàn cuộc, Digital Business Contest (2025)",
    "Top 400 / 1.000+ đội thi, L'Oréal Brandstorm (2026)",
    "Top 200, Đại sứ Sinh viên Google — Gemini Rising Star (2026)",
    "Giải Ba, Nghiên cứu Khoa học Sinh viên Cấp Trường (2026)",
    "Học bổng Khuyến khích Học tập Xuất sắc (Academic Excellence Scholarship)",
  ],
  experience: [
    {
      org: "CÔNG TY TNHH TECHCAMP (TECHCAMP CO., LTD)",
      role: "Trưởng nhóm Tư vấn Giải pháp AI (AI Solutions Consulting Team Lead)",
      period: "08/2026 – Hiện tại | Hà Nội",
      bullets: [
        "Dẫn dắt đội ngũ tư vấn giải pháp AI, đồng hành cùng doanh nghiệp SMEs ứng dụng AI thực tiễn và chuyển đổi số.",
        "Khảo sát, mô hình hóa quy trình nghiệp vụ (BPMN, UML) để xác định cơ hội tự động hóa và tích hợp AI.",
        "Chuyển hóa yêu cầu thành BRD/SRS, User Stories và Use Case; điều phối kỹ thuật đến nghiệm thu (UAT).",
      ],
    },
    {
      org: "GOOGLE (LÀM VIỆC TỪ XA)",
      role: "Đại sứ Sinh viên Google (GSA) — Hạng Rising Star",
      period: "01/2026 – 06/2026 | Remote",
      bullets: [
        "Top 200 Gemini Rising Star; chủ trì chuỗi workshop AI toàn trường thu hút 200+ sinh viên; nội dung đăng trên kênh chính thức của Google.",
      ],
    },
    {
      org: "500BROS MEDIA",
      role: "Cộng tác viên Kỹ thuật Phát sóng",
      period: "06/2026 | Hà Nội",
      bullets: [
        "Vận hành kỹ thuật phát sóng trực tiếp cho hơn 5 giải đấu eSports lớn, xử lý sự cố thời gian thực.",
      ],
    },
  ],
  projects: [
    {
      title: "TRACE EDU — Nền tảng Quản lý Lớp học & Đánh giá Quá trình Học tập bằng AI",
      year: "08/2026",
      bullets: [
        "Top 50 AIRiser Vietnam (2026) · Xây dựng trọn gói (A–Z) LMS trên Google AI Studio (Gemini API) với bộ máy chấm điểm Process Score 5 chiều.",
      ],
    },
    {
      title: "ARE U SURE (AUS) — Tiện ích Mở rộng Chrome Giảm thiểu Thiên kiến Nhận thức",
      year: "03/2025 – 06/2026",
      bullets: [
        "Phát triển độc lập tiện ích Chrome gợi mở góc nhìn phản biện trên văn bản bôi đen và khởi tạo tranh biện cùng AI.",
      ],
    },
    {
      title: "VSTYLE — Ứng dụng Web Phối đồ Việt Phục & Thời trang Thích ứng bằng AI",
      year: "2026",
      bullets: [
        "Trưởng nhóm AIVortex — Quán quân Quốc gia AI Arena 2026; hỗ trợ tạo trang phục Việt Phục và Thời trang Thích ứng cho người dùng xe lăn.",
      ],
    },
    {
      title: "ICE BEAR DBC — Chiến dịch Kinh doanh Số (Digital Business Contest)",
      year: "2025",
      bullets: [
        "Trưởng nhóm 5 thành viên; Giải Nhì Marketing & Giải Khuyến khích toàn cuộc; 200+ tên miền .id.vn, 30.000+ tiếp cận.",
      ],
    },
  ],
  publications: [
    "“DEQ-EC: Dynamic Exposure-Aware Measurement of Echo Chambers in Social Media Information Networks” — MIWAI 2026, Springer LNAI (Scopus Q2).",
    "“Designing AI-Resilient L2 Writing Assessments...” — Kỷ yếu Hội thảo Quốc tế AsiaCALL lần thứ 23.",
    "“Confirmation Bias and Algorithm Awareness...” — Kỷ yếu Hội thảo Quốc gia VNICT lần thứ 29.",
    "“Cognitive Polarization on Vietnamese Social Networks” — Giải Ba NCKH Sinh viên Cấp Trường (2026).",
  ],
};

function renderResumeModal() {
  const container = qs("#resume-modal-content");
  if (!container) return;

  qsa("[data-resume-lang]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.resumeLang === state.resumeLang);
  });

  const c = CV_DATA.contact || {};
  const headerHtml = `
    <header class="cv-sheet__header">
      <h2 class="cv-sheet__name">LÃ UYỂN NHI (CLAIRE)</h2>
      <p class="cv-sheet__contacts">
        ${escapeHtml(c.locationVi || "Cầu Giấy, Hà Nội")} &nbsp;|&nbsp;
        ${escapeHtml(c.phoneDisplay || "0336 610 906")} &nbsp;|&nbsp;
        <a href="mailto:${escapeHtml(c.email || "alexander.launie@gmail.com")}">${escapeHtml(c.email || "alexander.launie@gmail.com")}</a> &nbsp;|&nbsp;
        <a href="${escapeHtml(c.linkedinUrl || "https://linkedin.com/in/claire209/")}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.linkedinDisplay || "linkedin.com/in/claire209/")}</a> &nbsp;|&nbsp;
        <a href="${escapeHtml(c.githubUrl || "https://github.com/lauyennhi")}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.githubDisplay || "github.com/lauyennhi")}</a>
      </p>
    </header>
  `;

  if (state.resumeLang === "vi") {
    const vi = RESUME_VI_SHEET;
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
            <p style="font-size:13px;margin:4px 0 8px;"><strong>Định hướng chuyên sâu:</strong> ${vi.concentration}</p>
            <ul class="cv-entry__bullets">
              ${vi.honors.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
            </ul>
          </div>
        </section>
        <section class="cv-sec">
          <h3 class="cv-sec__title">KINH NGHIỆM LÀM VIỆC</h3>
          ${vi.experience
            .map(
              (e) => `
              <div class="cv-entry">
                <div class="cv-entry__row"><span>${escapeHtml(e.org)} — ${escapeHtml(e.role)}</span><span>${escapeHtml(e.period)}</span></div>
                <ul class="cv-entry__bullets">${e.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>
              </div>`
            )
            .join("")}
        </section>
        <section class="cv-sec">
          <h3 class="cv-sec__title">DỰ ÁN TIÊU BIỂU</h3>
          ${vi.projects
            .map(
              (p) => `
              <div class="cv-entry">
                <div class="cv-entry__row"><span>${escapeHtml(p.title)}</span><span>${escapeHtml(p.year)}</span></div>
                <ul class="cv-entry__bullets">${p.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>
              </div>`
            )
            .join("")}
        </section>
        <section class="cv-sec" style="margin-bottom:0;">
          <h3 class="cv-sec__title">NGHIÊN CỨU KHOA HỌC &amp; KỸ NĂNG</h3>
          <ul class="cv-entry__bullets">
            ${vi.publications.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}
            <li><strong>Kỹ năng &amp; Ngoại ngữ:</strong> Python, SQL, Power BI, JavaScript, UML/BPMN, Gemini API, Figma, Firebase · Tiếng Việt (Bản ngữ), Tiếng Anh, Tiếng Trung (HSK 4).</li>
          </ul>
        </section>
      </div>
    `;
    return;
  }

  const edu = CV_DATA.education || {};
  const honorsList = Array.isArray(edu.honors)
    ? edu.honors.map((h) => (typeof h === "string" ? h : h.title || ""))
    : [];
  const formalExp = (CV_DATA.experience || []).filter(
    (e) => e.inFormalCvExperience !== false && e.id !== "ai-arena"
  );
  const publications = (CV_DATA.research || []).filter(
    (r) => r.isPublication !== false
  );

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
          <p class="cv-entry__sub">${escapeHtml(edu.degree || "")} — <strong>${escapeHtml(edu.gpa || "GPA: 4.0/4.0")}</strong></p>
          <p style="font-size:13px;margin:4px 0 8px;"><strong>Concentration:</strong> ${escapeHtml(edu.concentration || "")}</p>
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
              <div class="cv-entry__row"><span>${escapeHtml(exp.org)} — ${escapeHtml(exp.role)}</span><span>${escapeHtml(exp.periodFull || exp.periodShort)}</span></div>
              <ul class="cv-entry__bullets">${(exp.bullets || []).map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>
            </div>`
          )
          .join("")}
      </section>
      <section class="cv-sec">
        <h3 class="cv-sec__title">Research &amp; Publications</h3>
        <ul class="cv-entry__bullets">
          ${publications.map((pub) => `<li><strong>${escapeHtml(pub.quote)}</strong> — ${escapeHtml(pub.venue)}</li>`).join("")}
        </ul>
      </section>
      <section class="cv-sec" style="margin-bottom:0;">
        <h3 class="cv-sec__title">Skills, Certifications &amp; Languages</h3>
        <ul class="cv-entry__bullets">
          <li><strong>Technical Skills:</strong> ${escapeHtml(CV_DATA.skills?.technical || "")}</li>
          <li><strong>Certifications:</strong> ${escapeHtml(CV_DATA.skills?.certifications || "")}</li>
          <li><strong>Languages:</strong> ${escapeHtml(CV_DATA.skills?.languages || "")}</li>
        </ul>
      </section>
    </div>
  `;
}

function openModal(id) {
  const m = qs(`#${id}`);
  if (!m) return;
  m.classList.add("is-open");
  if (id === "resume-modal") document.body.classList.add("resume-modal-open");
}

function closeModal(id) {
  const m = qs(`#${id}`);
  if (!m) return;
  m.classList.remove("is-open");
  if (id === "resume-modal") document.body.classList.remove("resume-modal-open");
}

function setMenuOpen(open) {
  state.menuOpen = Boolean(open);
  qs("#menu-dock")?.classList.toggle("is-open", state.menuOpen);
  qs("#menu-toggle")?.setAttribute("aria-expanded", String(state.menuOpen));
}

function smoothScrollToY(targetY, duration = 640) {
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
  if (qs("#masthead-sprig-right") && ENGRAVINGS.branchRight) {
    qs("#masthead-sprig-right").innerHTML = ENGRAVINGS.branchRight;
  }
  if (qs("#masthead-sprig-left") && ENGRAVINGS.branchLeft) {
    qs("#masthead-sprig-left").innerHTML = ENGRAVINGS.branchLeft;
  }
  if (qs("#footer-branch") && ENGRAVINGS.branchNight) {
    qs("#footer-branch").innerHTML = ENGRAVINGS.branchNight;
  }

  initSakuraCanvases({
    footerCanvas: qs("#footer-canvas"),
  });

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

  renderResumeModal();

  qsa("[data-resume-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.resumeLang = btn.dataset.resumeLang || "en";
      renderResumeModal();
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

  qs("#print-resume-btn")?.addEventListener("click", () => window.print());

  const menuDock = qs("#menu-dock");
  const menuToggle = qs("#menu-toggle");
  menuToggle?.addEventListener("click", (e) => {
    e.stopPropagation();
    setMenuOpen(!state.menuOpen);
  });

  document.addEventListener("click", (e) => {
    if (state.menuOpen && menuDock && !menuDock.contains(e.target)) {
      setMenuOpen(false);
    }
  });

  qs("#back-to-top-btn")?.addEventListener("click", () => smoothScrollToY(0, 760));

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setMenuOpen(false);
      closeModal("resume-modal");
      closeModal("author-auth-modal");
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
}

async function bootstrap() {
  initSharedChrome();
  initAuthorStudioBindings();

  await loadPostsFromServer();

  // Select post matching URL hash if present
  const hashId = (window.location.hash || "").replace(/^#/, "").trim();
  if (hashId && state.posts.some((p) => p.id === hashId)) {
    state.selectedPostId = hashId;
  } else if (state.posts.length) {
    state.selectedPostId = state.posts[0].id;
  }

  await restoreAuthorSession();

  // Support ?author=1 prompt
  const params = new URLSearchParams(window.location.search);
  if (params.get("author") === "1" && !state.isAuthor) {
    openModal("author-auth-modal");
    setTimeout(() => qs("#author-passcode-input")?.focus(), 100);
  }

  window.addEventListener("scroll", onScrollTelemetry, { passive: true });
  window.addEventListener("resize", onScrollTelemetry);
  onScrollTelemetry();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap);
} else {
  bootstrap();
}
