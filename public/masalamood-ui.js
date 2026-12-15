(function () {
  const IG_URL = "https://www.instagram.com/itsmasalamood/";
  const STORAGE_KEY = "mm-recipe-reviews-v1";

  function setTheme(isDark) {
    const root = document.documentElement;
    root.classList.toggle("dark", isDark);
    root.setAttribute("data-theme", isDark ? "dark" : "light");
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-checked", String(isDark));
    });
    if (!isDark && document.body) {
      document.body
        .querySelectorAll("[data-mm-dark-surface], [data-mm-dark-pill], [data-mm-contrast]")
        .forEach((el) => {
          delete el.dataset.mmDarkSurface;
          delete el.dataset.mmDarkPill;
          delete el.dataset.mmContrast;
        });
    }
  }

  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem("mm-theme"); } catch {}
    setTheme(saved === "dark");
  }

  window.__mmSetTheme = setTheme;
  window.__mmToggleTheme = function () {
    const nextDark = !document.documentElement.classList.contains("dark");
    setTheme(nextDark);
    try { localStorage.setItem("mm-theme", nextDark ? "dark" : "light"); } catch {}
  };

  function isRecipeDetailPage() {
    return /^\/(?:recipes?|dishes?)\/[^/?#]+/.test(window.location.pathname);
  }

  function getSiteHeader() {
    return document.querySelector("body > header") || document.querySelector("header");
  }

  function markHeroBanner() {
    const h1 = document.querySelector("h1");
    if (!h1 || !/Rich Indian Flavors|Masala Mood/i.test(h1.textContent)) return;
    let el = h1.parentElement;
    while (el && el !== document.body) {
      if (el.tagName === "SECTION" || /gradient|hero|banner/i.test((el.className || "") + (el.getAttribute("style") || ""))) {
        el.classList.add("mm-hero-banner");
        break;
      }
      el = el.parentElement;
    }
  }

  function mountHeaderControls() {
    const header = getSiteHeader();
    if (!header) return;

    const existing = header.querySelectorAll(".mm-header-controls");
    for (let i = 1; i < existing.length; i++) existing[i].remove();

    if (!header.querySelector(".mm-header-controls")) {
      const isDark = document.documentElement.classList.contains("dark");
      const controls = document.createElement("div");
      controls.className = "mm-header-controls";
      controls.innerHTML =
        '<a href="' + IG_URL + '" target="_blank" rel="noopener noreferrer" aria-label="Masala Mood on Instagram" title="Instagram (@itsmasalamood)" class="mm-nav-ig">' +
          '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>' +
          '<span>Instagram</span>' +
        '</a>' +
        '<button type="button" data-theme-toggle role="switch" aria-checked="' + String(isDark) + '" aria-label="Toggle dark mode" title="Toggle dark mode" class="mm-theme-switch">' +
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>' +
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>' +
          '<span class="mm-switch-thumb"></span>' +
        '</button>' +
        '<button type="button" data-mobile-menu-toggle aria-expanded="false" aria-controls="mm-mobile-drawer" aria-label="Open navigation menu" class="mm-burger-btn">' +
          '<svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="20" y1="7" y2="7"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="17" y2="17"/></svg>' +
        '</button>';

      const nav = header.querySelector("nav");
      const targetRow = nav ? nav.parentElement : header.firstElementChild || header;
      targetRow.appendChild(controls);
    }

    if (!document.getElementById("mm-mobile-drawer")) {
      const drawer = document.createElement("div");
      drawer.id = "mm-mobile-drawer";
      drawer.className = "mm-mobile-drawer";
      drawer.setAttribute("aria-label", "Mobile Navigation");
      drawer.innerHTML =
        '<div id="mm-mobile-links" class="mm-mobile-links"></div>' +
        '<a href="' + IG_URL + '" target="_blank" rel="noopener noreferrer" class="mm-mobile-ig-cta">' +
          '<span>Follow @itsmasalamood on Instagram</span>' +
        '</a>';
      header.insertAdjacentElement("afterend", drawer);
    }

    hydrateMobileDrawer();
  }

  function hydrateMobileDrawer() {
    const drawer = document.getElementById("mm-mobile-drawer");
    const list = document.getElementById("mm-mobile-links");
    const header = getSiteHeader();
    if (!drawer || !list || !header) return;

    const topNav = header.querySelector("nav");
    drawer.style.top = (topNav ? topNav.offsetHeight + 14 : 64) + "px";
    const links = Array.from(header.querySelectorAll("nav a:not(.mm-nav-ig)"));
    const currentPath = window.location.pathname.replace(/\/$/, "") || "/";

    list.innerHTML = links.map((a) => {
      const href = a.getAttribute("href") || "/";
      const isCurrent = (href.replace(/\/$/, "") || "/") === currentPath;
      return '<a href="' + href + '"' + (isCurrent ? ' aria-current="page"' : "") + "><span>" + a.textContent.trim() + "</span><span>→</span></a>";
    }).join("");
  }

  function setDrawerOpen(open) {
    const drawer = document.getElementById("mm-mobile-drawer");
    const burger = document.querySelector("[data-mobile-menu-toggle]");
    if (!drawer || !burger) return;
    drawer.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
  }

  function normalizeSlug(raw) {
    if (!raw) return "";
    const cleaned = raw.split(/[?#]/)[0].replace(/\/$/, "");
    const lastSegment = cleaned.includes("/") ? cleaned.split("/").filter(Boolean).pop() : cleaned;
    return (lastSegment || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getAllReviews() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch { return {}; }
  }

  function saveAllReviews(data) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
  }

  function getRecipeReviewSummary(slug) {
    const entry = getAllReviews()[slug] || { ratings: [], comments: [] };
    const ratings = Array.isArray(entry.ratings) ? entry.ratings : [];
    const comments = Array.isArray(entry.comments) ? entry.comments : [];
    if (ratings.length === 0) {
      return { avg: null, count: 0, comments };
    }
    const sum = ratings.reduce((acc, r) => acc + r, 0);
    return {
      avg: (sum / ratings.length).toFixed(1),
      count: ratings.length,
      comments
    };
  }

  function addQuickRating(slug, stars) {
    const all = getAllReviews();
    const entry = all[slug] || { ratings: [], comments: [] };
    if (entry.quickRated) {
      entry.ratings[entry.ratings.length - 1] = stars;
    } else {
      entry.ratings.push(stars);
      entry.quickRated = true;
    }
    all[slug] = entry;
    saveAllReviews(all);
    fetch("/api/reviews?slug=" + encodeURIComponent(slug), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stars })
    }).catch(() => {});
    return getRecipeReviewSummary(slug);
  }

  function addCommentReview(slug, stars, author, text) {
    const all = getAllReviews();
    const entry = all[slug] || { ratings: [], comments: [] };
    if (stars >= 1 && stars <= 5) {
      if (entry.quickRated) {
        entry.ratings[entry.ratings.length - 1] = stars;
      } else {
        entry.ratings.push(stars);
      }
      entry.quickRated = false;
    }
    entry.comments.unshift({
      id: "rev_" + Date.now(),
      stars: stars || 0,
      author: (author || "").trim() || "Home Cook",
      text: text.trim(),
      date: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
    });
    all[slug] = entry;
    saveAllReviews(all);
    fetch("/api/reviews?slug=" + encodeURIComponent(slug), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stars, author, text })
    }).catch(() => {});
    return getRecipeReviewSummary(slug);
  }

  function deleteCommentReview(slug, id) {
    const all = getAllReviews();
    const entry = all[slug];
    if (!entry) return getRecipeReviewSummary(slug);
    const removed = entry.comments.find((c) => c.id === id);
    entry.comments = entry.comments.filter((c) => c.id !== id);
    if (removed && removed.stars > 0 && entry.ratings.length > 0) {
      const idx = entry.ratings.indexOf(removed.stars);
      if (idx !== -1) entry.ratings.splice(idx, 1);
    }
    all[slug] = entry;
    saveAllReviews(all);
    fetch("/api/reviews?slug=" + encodeURIComponent(slug) + "&id=" + encodeURIComponent(id), {
      method: "DELETE"
    }).catch(() => {});
    return getRecipeReviewSummary(slug);
  }

  // Real Live Visitor Counter (Increments global Cloudflare KV on every homepage visit)
  function addVisitorBadge() {
    const normPath = window.location.pathname.replace(/\/$/, "") || "/";
    if (normPath !== "/") return;
    if (document.querySelector(".mm-visitor-pill")) return;

    const h1 = document.querySelector("h1");
    if (!h1) return;

    let cachedCount = 1;
    try {
      cachedCount = Math.max(1, parseInt(localStorage.getItem("mm-visit-count-v4") || "1", 10));
    } catch {}

    const eyebrow = h1.previousElementSibling;
    const pill = document.createElement("span");
    pill.className = "mm-visitor-pill";

    function renderCount(num) {
      const label = num === 1 ? " home cook" : " home cooks";
      pill.innerHTML = '<span class="mm-visitor-dot"></span><span>' + num.toLocaleString() + label + "</span>";
    }

    renderCount(cachedCount);

    if (eyebrow && eyebrow.parentNode) {
      const row = document.createElement("div");
      row.className = "mm-hero-meta-row";
      eyebrow.parentNode.insertBefore(row, eyebrow);
      row.appendChild(eyebrow);
      row.appendChild(pill);
    }

    fetch("/api/visits", { method: "POST", cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.count === "number" && data.count >= 1) {
          renderCount(data.count);
          try {
            localStorage.setItem("mm-visit-count-v4", String(data.count));
          } catch {}
        }
      })
      .catch(() => {});
  }

  // Homepage & Listing Card Rating Links (Never runs on recipe detail pages)
  function addCardStarRatings() {
    if (isRecipeDetailPage()) return;

    const siteHeader = getSiteHeader();
    const cards = new Set([
      ...document.querySelectorAll("article"),
      ...Array.from(document.querySelectorAll('a[href*="/recipes/"]')).map((a) => a.closest("article, li, [class*='card']") || a)
    ]);

    for (const card of cards) {
      if (!card || (siteHeader && siteHeader.contains(card)) || card.closest("nav, footer") || card.querySelector(".mm-card-stars")) continue;
      const link = card.matches("a") ? card : card.querySelector("a[href]");
      const heading = card.querySelector("h2, h3, h4");
      const href = (link && link.getAttribute("href")) || "";
      const slug = normalizeSlug(href || (heading && heading.textContent) || "");
      if (!slug) continue;

      const summary = getRecipeReviewSummary(slug);
      const badge = document.createElement("a");
      badge.href = (href || "/recipes/" + slug + "/").replace(/#.*$/, "") + "#mm-reviews";
      badge.className = "mm-card-stars" + (summary.count > 0 ? " has-votes" : "");
      badge.title = "Rate or comment on this recipe";

      if (summary.count > 0) {
        badge.innerHTML = '<span class="mm-star-filled">★</span> ' + summary.avg + " (" + summary.count + ")";
      } else {
        badge.innerHTML = '<span class="mm-star-empty">☆☆☆☆☆</span> <span>Rate</span>';
      }

      const cookEl = Array.from(card.querySelectorAll("span, a, div, p")).find((el) => /^Cook\s*→?$/i.test(el.textContent.trim()));
      if (cookEl && cookEl.parentElement) {
        cookEl.parentElement.insertBefore(badge, cookEl);
      } else if (heading) {
        heading.insertAdjacentElement("afterend", badge);
      }
    }
  }

  // Interactive 5-Star Rating Bar + Comments Section on Recipe Detail Pages
  function addRecipeDetailRatingAndComments() {
    if (!isRecipeDetailPage()) return;
    const pathMatch = window.location.pathname.match(/\/(?:recipes?|dishes?)\/([^/?#]+)/);
    if (!pathMatch) return;

    const slug = normalizeSlug(pathMatch[1]);
    const siteHeader = getSiteHeader();
    const h1 = Array.from(document.querySelectorAll("h1")).find((el) => !(siteHeader && siteHeader.contains(el)) && !el.closest("nav"));
    if (!slug || !h1 || document.querySelector(".mm-rating-bar")) return;

    let selectedFormStars = 0;

    // 1. Add "Rate & Comment" button into the recipe action button row (next to Print)
    const printBtn = Array.from(document.querySelectorAll("button, a")).find((el) => /^Print$/i.test(el.textContent.trim()));
    if (printBtn && printBtn.parentElement && !document.querySelector("[data-jump-reviews]")) {
      const rateJumpBtn = document.createElement("a");
      rateJumpBtn.href = "#mm-reviews";
      rateJumpBtn.setAttribute("data-jump-reviews", "true");
      rateJumpBtn.className = printBtn.className;
      rateJumpBtn.style.textDecoration = "none";
      rateJumpBtn.textContent = "★ Rate & Comment";
      printBtn.parentElement.appendChild(rateJumpBtn);
    }

    // 2. Mount Interactive 5-Star Rating Bar right below the action button bar (or below <h1>)
    const bar = document.createElement("div");
    bar.className = "mm-rating-bar";
    const actionContainer = printBtn ? printBtn.parentElement : null;
    if (actionContainer && actionContainer.parentElement) {
      actionContainer.insertAdjacentElement("afterend", bar);
    } else {
      h1.insertAdjacentElement("afterend", bar);
    }

    // 3. Mount Ratings & Cook's Comments section inside <article> / <main>
    const container = h1.closest("article") || document.querySelector("main") || h1.parentElement;
    const reviewsBox = document.createElement("section");
    reviewsBox.id = "mm-reviews";
    reviewsBox.className = "mm-reviews-section";
    container.appendChild(reviewsBox);

    function renderAll(statusMsg) {
      const summary = getRecipeReviewSummary(slug);
      const barActiveStars = summary.count > 0 ? Math.round(parseFloat(summary.avg)) : 0;

      let barStarsHtml = "";
      for (let i = 1; i <= 5; i++) {
        barStarsHtml += '<button type="button" class="mm-star-btn' + (i <= barActiveStars ? " is-active" : "") + '" data-quick-star="' + i + '" aria-label="Rate ' + i + ' out of 5 stars">★</button>';
      }

      bar.innerHTML =
        "<div>" +
          '<div class="mm-rating-summary">' +
            (summary.count > 0
              ? "★ " + summary.avg + ' / 5 <span style="font-weight:500;opacity:0.85;">(' + summary.count + " rating" + (summary.count === 1 ? "" : "s") + ")</span>"
              : "☆☆☆☆☆ No ratings yet") +
          "</div>" +
          '<div class="mm-rating-note">' +
            (statusMsg || (summary.count > 0 ? "Tap a star to update your rating or add a comment below" : "Be the first to rate this recipe or leave a cooking note")) +
          "</div>" +
        "</div>" +
        '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">' +
          '<div class="mm-rating-stars" role="group" aria-label="Rate this recipe">' + barStarsHtml + "</div>" +
          '<a href="#mm-reviews" style="font-size:0.84rem;font-weight:700;text-decoration:underline;">Comments (' + summary.comments.length + ") ↓</a>" +
        "</div>";

      let formStarsHtml = "";
      for (let i = 1; i <= 5; i++) {
        formStarsHtml += '<button type="button" class="mm-star-btn' + (i <= selectedFormStars ? " is-active" : "") + '" data-form-star="' + i + '" aria-label="Select ' + i + ' stars">★</button>';
      }

      const commentsHtml = summary.comments.length === 0
        ? '<p style="margin:12px 0 0;font-size:0.9rem;">No comments yet. Share how your dish turned out, spice adjustments, or ingredient swaps!</p>'
        : summary.comments.map((c) => {
            const starsLabel = c.stars > 0 ? '<span style="color:#f5b942;">' + "★".repeat(c.stars) + "☆".repeat(5 - c.stars) + "</span> " : "";
            return (
              '<div class="mm-review-item">' +
                '<div class="mm-review-item-top">' +
                  '<span class="mm-review-author">' + starsLabel + escapeHtml(c.author) + "</span>" +
                  '<span class="mm-review-meta"><span>' + escapeHtml(c.date) + '</span><button type="button" class="mm-review-delete" data-delete-review="' + escapeHtml(c.id) + '">Delete</button></span>' +
                "</div>" +
                '<p class="mm-review-body">' + escapeHtml(c.text) + "</p>" +
              "</div>"
            );
          }).join("");

      reviewsBox.innerHTML =
        '<div class="mm-reviews-head">' +
          "<h2>Ratings &amp; Cook's Comments (" + summary.comments.length + ")</h2>" +
          '<span style="font-size:0.84rem;font-weight:600;">' + (summary.count > 0 ? "★ " + summary.avg + " average (" + summary.count + ")" : "Unrated") + "</span>" +
        "</div>" +
        '<form class="mm-review-form" id="mm-review-form">' +
          '<div class="mm-review-form-row">' +
            '<span style="font-size:0.88rem;font-weight:600;">Your Rating:</span>' +
            '<div class="mm-rating-stars" role="group" aria-label="Select rating">' + formStarsHtml + "</div>" +
          "</div>" +
          '<input type="text" id="mm-review-author" class="mm-review-input" placeholder="Your name (optional, e.g., Priya)" maxlength="60" />' +
          '<textarea id="mm-review-text" class="mm-review-textarea" placeholder="Write your comment, spice tweak, or serving tip..." required maxlength="1000"></textarea>' +
          '<button type="submit" class="mm-review-submit">Post Rating &amp; Comment</button>' +
        "</form>" +
        '<div class="mm-review-list">' + commentsHtml + "</div>";
    }

    renderAll("");

    if (window.location.hash === "#mm-reviews") {
      setTimeout(() => reviewsBox.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    }

    bar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-quick-star]");
      if (!btn) return;
      const val = parseInt(btn.dataset.quickStar, 10);
      selectedFormStars = val;
      addQuickRating(slug, val);
      renderAll("Thanks! Saved your " + val + "-star rating.");
    });

    reviewsBox.addEventListener("click", (e) => {
      const starBtn = e.target.closest("[data-form-star]");
      if (starBtn) {
        selectedFormStars = parseInt(starBtn.dataset.formStar, 10);
        renderAll("");
        return;
      }
      const delBtn = e.target.closest("[data-delete-review]");
      if (delBtn) {
        deleteCommentReview(slug, delBtn.dataset.deleteReview);
        renderAll("Comment removed.");
      }
    });

    reviewsBox.addEventListener("submit", (e) => {
      if (e.target.id !== "mm-review-form") return;
      e.preventDefault();
      const authorEl = document.getElementById("mm-review-author");
      const textEl = document.getElementById("mm-review-text");
      if (!textEl || !textEl.value.trim()) return;
      addCommentReview(slug, selectedFormStars, authorEl ? authorEl.value : "", textEl.value);
      selectedFormStars = 0;
      renderAll("Thanks! Your rating & comment have been posted.");
    });
  }

  let darkPolishTimer = null;

  function parseRgba(str) {
    if (!str) return null;
    const m = str.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!m) return null;
    const a = m[4] !== undefined ? parseFloat(m[4]) : 1;
    return { r: parseInt(m[1], 10), g: parseInt(m[2], 10), b: parseInt(m[3], 10), a };
  }

  function relLuminance(r, g, b) {
    const toLin = (c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  }

  function effectiveBgLuminance(el) {
    let cur = el;
    while (cur && cur !== document.documentElement) {
      const c = parseRgba(window.getComputedStyle(cur).backgroundColor);
      if (c && c.a >= 0.4) {
        return relLuminance(c.r, c.g, c.b);
      }
      cur = cur.parentElement;
    }
    return 0.012;
  }

  function polishDarkModeSurfaces() {
    if (!document.documentElement.classList.contains("dark")) return;
    if (!document.body) return;
    const siteHeader = getSiteHeader();

    // Pass 1: Convert ANY light surface or gradient container/pill/card (any height) into dark charcoal
    const allEls = document.body.querySelectorAll(
      "header, nav, main, article, section, aside, footer, div, ul, ol, li, dl, dt, dd, form, fieldset, table, tr, td, th, blockquote, p, span, a, button, label, small"
    );

    for (const el of allEls) {
      if (siteHeader && siteHeader.contains(el)) continue;
      if (el.closest(".mm-hero-banner, .mm-visitor-pill, .mm-nav-ig, .mm-mobile-drawer, svg, picture")) continue;

      const style = window.getComputedStyle(el);
      const bg = parseRgba(style.backgroundColor);
      const bgImg = style.backgroundImage || "";
      const hasGradient = bgImg.includes("gradient");
      const isRecipeThumb =
        el.parentElement &&
        el.parentElement.tagName === "A" &&
        (el.parentElement.getAttribute("href") || "").includes("/recipes/") &&
        el === el.parentElement.firstElementChild;

      if (isRecipeThumb) continue;

      let shouldConvert = false;
      if (bg && bg.a >= 0.06) {
        const lum = relLuminance(bg.r, bg.g, bg.b);
        const maxC = Math.max(bg.r, bg.g, bg.b);
        const minC = Math.min(bg.r, bg.g, bg.b);
        const isSaturatedBadge =
          (maxC - minC > 95 && bg.r > 170 && bg.g > 105 && bg.b < 70) ||
          (bg.r > 160 && bg.g < 65 && bg.b < 85);
        if (lum > 0.16 && !isSaturatedBadge) {
          shouldConvert = true;
        }
      } else if (hasGradient) {
        // Catch cream/warm gradients where computed backgroundColor is transparent
        if (!bgImg.includes("13, 148, 136") && !bgImg.includes("15, 118, 110") && !bgImg.includes("#0d9488")) {
          shouldConvert = true;
        }
      }

      if (shouldConvert) {
        const isPillOrControl =
          el.tagName === "BUTTON" ||
          el.tagName === "SPAN" ||
          el.tagName === "A" ||
          el.tagName === "LABEL" ||
          (el.offsetHeight > 0 && el.offsetHeight <= 54 && el.offsetWidth <= 560);

        if (isPillOrControl) {
          el.dataset.mmDarkPill = "true";
        } else {
          el.dataset.mmDarkSurface = "true";
        }
      }
    }

    // Pass 2: Verify every text-bearing element has >= 4.5:1 contrast against its effective background
    const textEls = document.body.querySelectorAll(
      "h1, h2, h3, h4, h5, h6, p, li, dt, dd, td, th, label, small, strong, b, em, span, a, button, blockquote"
    );

    for (const el of textEls) {
      if (siteHeader && siteHeader.contains(el)) continue;
      if (el.closest(".mm-visitor-pill, .mm-nav-ig, .mm-mobile-drawer, svg")) continue;
      if (el.closest(".mm-hero-banner") && el.tagName !== "A" && el.tagName !== "BUTTON") continue;
      if (el.classList.contains("mm-star-filled") || el.classList.contains("mm-star-empty")) continue;
      if (!el.textContent || !el.textContent.trim()) continue;

      const style = window.getComputedStyle(el);
      const fg = parseRgba(style.color);
      if (!fg) continue;

      const bgLum = effectiveBgLuminance(el);
      const fgLum = relLuminance(fg.r, fg.g, fg.b);
      const contrast = (Math.max(bgLum, fgLum) + 0.05) / (Math.min(bgLum, fgLum) + 0.05);

      if (contrast < 4.5) {
        if (bgLum < 0.28) {
          if (el.tagName === "A" && !el.dataset.mmDarkPill) {
            el.dataset.mmContrast = "link";
          } else if (el.tagName === "SMALL" || el.tagName === "LABEL") {
            el.dataset.mmContrast = "muted";
          } else {
            el.dataset.mmContrast = "light";
          }
        } else {
          el.dataset.mmContrast = "dark";
        }
      }
    }
  }

  function scheduleDarkPolish() {
    if (!document.documentElement.classList.contains("dark")) return;
    clearTimeout(darkPolishTimer);
    darkPolishTimer = setTimeout(polishDarkModeSurfaces, 50);
  }



  // Sync global ratings & comments from Cloudflare KV (/api/reviews)
  function syncGlobalReviews() {
    const pathMatch = window.location.pathname.match(/\/(?:recipes?|dishes?)\/([^/?#]+)/);
    if (pathMatch) {
      const slug = normalizeSlug(pathMatch[1]);
      fetch("/api/reviews?slug=" + encodeURIComponent(slug))
        .then((r) => (r.ok ? r.json() : null))
        .then((remote) => {
          if (!remote || (!Array.isArray(remote.ratings) && !Array.isArray(remote.comments))) return;
          const all = getAllReviews();
          all[slug] = { ratings: remote.ratings || [], comments: remote.comments || [] };
          saveAllReviews(all);
          document.querySelector(".mm-rating-bar")?.remove();
          document.getElementById("mm-reviews")?.remove();
          addRecipeDetailRatingAndComments();
        })
        .catch(() => {});
    } else if (!isRecipeDetailPage()) {
      fetch("/api/reviews")
        .then((r) => (r.ok ? r.json() : null))
        .then((index) => {
          if (!index || typeof index !== "object") return;
          const all = getAllReviews();
          let changed = false;
          for (const [slug, stats] of Object.entries(index)) {
            if (stats && stats.count > 0 && (!all[slug] || all[slug].ratings.length < stats.count)) {
              const avgNum = parseFloat(stats.avg) || 5;
              all[slug] = all[slug] || { ratings: [], comments: [] };
              all[slug].ratings = Array.from({ length: stats.count }, () => avgNum);
              changed = true;
            }
          }
          if (changed) {
            saveAllReviews(all);
            document.querySelectorAll(".mm-card-stars").forEach((el) => el.remove());
            addCardStarRatings();
          }
        })
        .catch(() => {});
    }
  }

  function boot() {
    initTheme();
    markHeroBanner();
    mountHeaderControls();
    addVisitorBadge();
    addCardStarRatings();
    addRecipeDetailRatingAndComments();
    polishDarkModeSurfaces();
    syncGlobalReviews();
  }

  initTheme();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  document.addEventListener("astro:page-load", boot);
  document.addEventListener("astro:after-swap", () => {
    setDrawerOpen(false);
    boot();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) setDrawerOpen(false);
    hydrateMobileDrawer();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setDrawerOpen(false);
  });

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-theme-toggle]")) {
      window.__mmToggleTheme();
      scheduleDarkPolish();
      return;
    }
    if (e.target.closest("[data-mobile-menu-toggle]")) {
      setDrawerOpen(!document.getElementById("mm-mobile-drawer")?.classList.contains("is-open"));
      return;
    }
    const drawer = document.getElementById("mm-mobile-drawer");
    if (drawer && drawer.classList.contains("is-open")) {
      if (e.target.closest("#mm-mobile-drawer a") || !e.target.closest("#mm-mobile-drawer")) {
        setDrawerOpen(false);
      }
    }
  });
  if (typeof MutationObserver !== "undefined") {
    const mo = new MutationObserver(() => scheduleDarkPolish());
    document.addEventListener("DOMContentLoaded", () => {
      if (document.body) mo.observe(document.body, { childList: true, subtree: true });
    });
  }
})();

/* === v23 Universal All-Recipes Micro-Animations (/recipes/*) === */
(() => {
  const normPath = window.location.pathname.replace(/\/$/, "");
  if (!normPath.startsWith("/recipes/") || normPath === "/recipes") return;

  function formatSeconds(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m + ":" + String(s).padStart(2, "0");
  }

  function attachSteamToHero() {
    const dishImg = document.querySelector(
      'main img[src*="/images/recipes/"], article img[src*="/images/recipes/"], img[src*="/images/recipes/"]'
    );

    let hostBox = null;
    if (dishImg && dishImg.parentElement) {
      if (dishImg.parentElement.classList.contains("mm-hero-anim-wrap")) {
        hostBox = dishImg.parentElement;
      } else {
        const wrap = document.createElement("div");
        wrap.className = "mm-hero-anim-wrap";
        dishImg.parentNode.insertBefore(wrap, dishImg);
        wrap.appendChild(dishImg);
        hostBox = wrap;
      }
    } else {
      const largeSvg = Array.from(document.querySelectorAll("main svg, article svg")).find((svg) => {
        if (svg.classList.contains("mm-steam-svg")) return false;
        const vb = (svg.getAttribute("viewBox") || "").split(/\s+/).map(Number);
        return (vb.length === 4 && vb[2] >= 300) || svg.getBoundingClientRect().width >= 180;
      });
      if (largeSvg && largeSvg.parentElement) {
        if (window.getComputedStyle(largeSvg.parentElement).position === "static") {
          largeSvg.parentElement.style.position = "relative";
        }
        hostBox = largeSvg.parentElement;
      }
    }

    if (!hostBox || hostBox.querySelector(".mm-demo-steam-layer")) return;

    const steamLayer = document.createElement("div");
    steamLayer.className = "mm-demo-steam-layer";
    steamLayer.innerHTML = [
      '<svg class="mm-steam-svg" viewBox="0 0 180 110" aria-hidden="true">',
      '  <g class="mm-steam-group">',
      '    <path class="mm-steam-halo" d="M54 92 C44 72, 64 54, 52 28" />',
      '    <path class="mm-steam-core" d="M54 92 C44 72, 64 54, 52 28" />',
      '  </g>',
      '  <g class="mm-steam-group">',
      '    <path class="mm-steam-halo" d="M90 96 C78 72, 102 50, 88 22" />',
      '    <path class="mm-steam-core" d="M90 96 C78 72, 102 50, 88 22" />',
      '  </g>',
      '  <g class="mm-steam-group">',
      '    <path class="mm-steam-halo" d="M126 92 C116 72, 136 54, 124 28" />',
      '    <path class="mm-steam-core" d="M126 92 C116 72, 136 54, 124 28" />',
      '  </g>',
      '</svg>',
      '<span class="mm-spice-mote" style="left:41%;top:46%;--dx:-12px;animation-delay:0.35s;"></span>',
      '<span class="mm-spice-mote" style="left:51%;top:41%;--dx:14px;animation-delay:1.4s;background:#ea580c;"></span>',
      '<span class="mm-spice-mote" style="left:59%;top:48%;--dx:-8px;animation-delay:2.3s;background:#65a30d;"></span>'
    ].join("");
    hostBox.appendChild(steamLayer);
  }

  function injectInlineTimers() {
    const candidates = document.querySelectorAll(
      "main p, main li, article p, article li, [data-step] p, [data-step] div, [class*='step'] p, [class*='step'] div"
    );

    candidates.forEach((el) => {
      if (el.closest("header, footer, nav, .mm-reviews-section, .mm-local-finder")) return;
      if (el.querySelector(".mm-inline-timer")) return;
      // Skip wrapper divs that contain child paragraphs or list items
      if (el.tagName === "DIV" && el.querySelector("p, li, div, ol, ul")) return;

      const txt = el.textContent || "";
      if (!/\b\d+\s*(?:(?:-|–|—|to)\s*\d+\s*)?(?:minutes?|mins?|seconds?|secs?)\b/i.test(txt)) return;

      el.innerHTML = el.innerHTML.replace(
        /(<[^>]+>)|\b(\d+)\s*(?:(?:-|–|—|to)\s*(\d+)\s*)?(minutes?|mins?|seconds?|secs?)\b/gi,
        (match, tag, firstNum, secondNum, unit) => {
          if (tag) return tag;
          const val = parseInt(secondNum || firstNum, 10);
          if (!Number.isFinite(val) || val <= 0) return match;
          const isSec = /^sec/i.test(unit);
          const totalSec = isSec ? val : val * 60;
          return (
            '<button type="button" class="mm-inline-timer" data-seconds="' +
            totalSec +
            '" title="Click to start or pause step timer">⏱ ' +
            formatSeconds(totalSec) +
            "</button>"
          );
        }
      );
    });
  }

  function initRecipeAnimations() {
    if (!document.querySelector(".mm-demo-progress-wrap")) {
      const barWrap = document.createElement("div");
      barWrap.className = "mm-demo-progress-wrap";
      barWrap.innerHTML = '<div class="mm-demo-progress-bar"></div>';
      document.body.appendChild(barWrap);
    }
    const barEl = document.querySelector(".mm-demo-progress-bar");

    attachSteamToHero();
    injectInlineTimers();
    const stepNodes = Array.from(document.querySelectorAll('[data-step], [class*="step-card"], [class*="instruction-step"], ol > li'))
      .filter((el) => !el.closest('header, footer, nav, .mm-reviews-section'));
    stepNodes.forEach((el, idx) => {
      if (!el.id) el.id = 'step-' + (idx + 1);
      el.dataset.mmStepAnchorAssigned = '1';
    });

    if (!window.__mmTimersBound) {
      window.__mmTimersBound = true;
      document.addEventListener(
        "click",
        (e) => {
          const btn = e.target.closest(".mm-inline-timer");
          if (!btn) return;
          e.preventDefault();
          e.stopPropagation();

          if (btn._interval) {
            clearInterval(btn._interval);
            btn._interval = null;
            btn.classList.remove("is-running");
            return;
          }

          let remaining = parseInt(btn.dataset.remaining || btn.dataset.seconds || "60", 10);
          if (remaining <= 0) {
            remaining = parseInt(btn.dataset.seconds || "60", 10);
            btn.classList.remove("is-done");
          }

          btn.classList.add("is-running");
          btn.textContent = "⏸ " + formatSeconds(remaining);

          btn._interval = setInterval(() => {
            remaining -= 1;
            btn.dataset.remaining = String(remaining);
            if (remaining <= 0) {
              clearInterval(btn._interval);
              btn._interval = null;
              btn.classList.remove("is-running");
              btn.classList.add("is-done");
              btn.textContent = "✓ Done!";
            } else {
              btn.textContent = "⏸ " + formatSeconds(remaining);
            }
          }, 1000);
        },
        true
      );
    }

    function syncStepProgress(triggerEl) {
      if (!barEl) return;
      const stepBtns = Array.from(document.querySelectorAll("main button, article button")).filter((b) =>
        /mark done|^done\b|completed/i.test((b.textContent || "").trim())
      );

      let total = 0;
      let done = 0;

      if (stepBtns.length > 0) {
        total = stepBtns.length;
        done = stepBtns.filter((b) => {
          const txt = (b.textContent || "").trim();
          const card = b.closest('[data-step], [class*="step"], li, article > div');
          return (
            /^done\b|completed|✓/i.test(txt) ||
            b.getAttribute("aria-pressed") === "true" ||
            b.dataset.done === "true" ||
            (card && /done|completed/i.test(card.className + " " + (card.dataset.done || "")))
          );
        }).length;
      } else {
        const checkboxes = Array.from(document.querySelectorAll('main input[type="checkbox"], article input[type="checkbox"]'))
          .filter((cb) => cb.closest('[data-step], [class*="step"], ol, [class*="instruction"]'));
        if (checkboxes.length > 0) {
          total = checkboxes.length;
          done = checkboxes.filter((cb) => cb.checked).length;
        }
      }

      if (total > 0) {
        barEl.style.width = Math.round((done / total) * 100) + "%";
      }

      if (triggerEl) {
        triggerEl.classList.remove("mm-step-burst");
        void triggerEl.offsetWidth;
        triggerEl.classList.add("mm-step-burst");
      }
    }

    document.addEventListener("click", (e) => {
      if (e.target.closest(".mm-inline-timer")) return;
      const stepTarget = e.target.closest('[data-step], [class*="step"], li');
      if (stepTarget && stepTarget.closest("main, article")) {
        setTimeout(() => syncStepProgress(stepTarget), 40);
      }
    });

    const mainEl = document.querySelector("main") || document.body;
    const obs = new MutationObserver(() => {
      attachSteamToHero();
      injectInlineTimers();
      syncStepProgress(null);
    });
    obs.observe(mainEl, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "aria-pressed", "data-done", "checked"]
    });
    syncStepProgress(null);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRecipeAnimations);
  } else {
    initRecipeAnimations();
  }
})();
