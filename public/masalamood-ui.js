(function () {
  const IG_URL = "https://www.instagram.com/itsmasalamood/";
  const BASE_VISITORS = 0;
  const STORAGE_KEY = "mm-recipe-reviews-v1";

  function setTheme(isDark) {
    const root = document.documentElement;
    root.classList.toggle("dark", isDark);
    root.setAttribute("data-theme", isDark ? "dark" : "light");
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-checked", String(isDark));
    });
  }

  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem("mm-theme"); } catch {}
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setTheme(saved ? saved === "dark" : prefersDark);
  }

  window.__mmSetTheme = setTheme;
  window.__mmToggleTheme = function () {
    const nextDark = !document.documentElement.classList.contains("dark");
    setTheme(nextDark);
    try { localStorage.setItem("mm-theme", nextDark ? "dark" : "light"); } catch {}
  };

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
    const header = document.querySelector("header");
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
    const header = document.querySelector("header");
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

  // Honest Empty-Start Ratings & Reviews Store (Zero Fake Seeded Data)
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
    return getRecipeReviewSummary(slug);
  }

  function addVisitorBadge() {
    const normPath = window.location.pathname.replace(/\/$/, "") || "/";
    if (normPath !== "/") return;
    if (document.querySelector(".mm-visitor-pill")) return;

    const h1 = document.querySelector("h1");
    if (!h1) return;

    let visits = 0;
    try {
      localStorage.removeItem("mm-visit-count");
      sessionStorage.removeItem("mm-session-counted");
      const raw = localStorage.getItem("mm-visit-count-v2");
      if (raw === null) {
        visits = 0;
        localStorage.setItem("mm-visit-count-v2", "0");
        sessionStorage.setItem("mm-session-counted-v2", "1");
      } else {
        visits = parseInt(raw, 10) || 0;
        if (!sessionStorage.getItem("mm-session-counted-v2")) {
          visits += 1;
          localStorage.setItem("mm-visit-count-v2", String(visits));
          sessionStorage.setItem("mm-session-counted-v2", "1");
        }
      }
    } catch {}

    const displayVisitors = BASE_VISITORS + visits;
    const label = displayVisitors === 1 ? " home cook" : " home cooks";

    const eyebrow = h1.previousElementSibling;
    const pill = document.createElement("span");
    pill.className = "mm-visitor-pill";
    pill.innerHTML = '<span class="mm-visitor-dot"></span><span>' + displayVisitors.toLocaleString() + label + "</span>";

    if (eyebrow && eyebrow.parentNode) {
      const row = document.createElement("div");
      row.className = "mm-hero-meta-row";
      eyebrow.parentNode.insertBefore(row, eyebrow);
      row.appendChild(eyebrow);
      row.appendChild(pill);
    }
  }

  function addCardStarRatings() {
    const cards = new Set([
      ...document.querySelectorAll("article"),
      ...Array.from(document.querySelectorAll('a[href*="/recipes/"]')).map((a) => a.closest("article, li, [class*='card']") || a)
    ]);

    for (const card of cards) {
      if (!card || card.closest("header, nav, footer") || card.querySelector(".mm-card-stars")) continue;
      const link = card.matches("a") ? card : card.querySelector("a[href]");
      const heading = card.querySelector("h2, h3, h4");
      const slug = normalizeSlug((link && link.getAttribute("href")) || (heading && heading.textContent) || "");
      if (!slug) continue;

      const summary = getRecipeReviewSummary(slug);
      const badge = document.createElement("span");
      badge.className = "mm-card-stars" + (summary.count > 0 ? " has-votes" : "");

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

  function addRecipeDetailRatingAndComments() {
    const pathMatch = window.location.pathname.match(/\/(?:recipes?|dishes?)\/([^/?#]+)/);
    if (!pathMatch) return;
    const slug = normalizeSlug(pathMatch[1]);
    const h1 = document.querySelector("main h1, article h1, h1");
    if (!slug || !h1 || h1.closest("header, nav") || document.querySelector(".mm-rating-bar")) return;

    let selectedFormStars = 0;

    // 1. Top Rating Bar (Starts at 0 / empty stars)
    const bar = document.createElement("div");
    bar.className = "mm-rating-bar";
    h1.insertAdjacentElement("afterend", bar);

    // 2. Bottom Comments & Reviews Section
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
            (statusMsg || (summary.count > 0 ? "Tap a star to update your rating or leave a note below" : "Be the first to rate this recipe or add a cooking note")) +
          "</div>" +
        "</div>" +
        '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">' +
          '<div class="mm-rating-stars" role="group" aria-label="Rate this recipe">' + barStarsHtml + "</div>" +
          '<a href="#mm-reviews" style="font-size:0.82rem;font-weight:600;text-decoration:underline;">Add Comment (' + summary.comments.length + ")</a>" +
        "</div>";

      let formStarsHtml = "";
      for (let i = 1; i <= 5; i++) {
        formStarsHtml += '<button type="button" class="mm-star-btn' + (i <= selectedFormStars ? " is-active" : "") + '" data-form-star="' + i + '" aria-label="Select ' + i + ' stars">★</button>';
      }

      const commentsHtml = summary.comments.length === 0
        ? '<p style="margin:12px 0 0;font-size:0.88rem;opacity:0.8;">No comments yet. Share how your dish turned out, spice adjustments, or ingredient swaps!</p>'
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
          "<h2>Ratings &amp; Cook's Notes (" + summary.comments.length + ")</h2>" +
          '<span style="font-size:0.84rem;font-weight:600;">' + (summary.count > 0 ? "★ " + summary.avg + " average (" + summary.count + ")" : "Unrated") + "</span>" +
        "</div>" +
        '<form class="mm-review-form" id="mm-review-form">' +
          '<div class="mm-review-form-row">' +
            '<span style="font-size:0.86rem;font-weight:600;">Your Rating:</span>' +
            '<div class="mm-rating-stars" role="group" aria-label="Select rating">' + formStarsHtml + "</div>" +
          "</div>" +
          '<input type="text" id="mm-review-author" class="mm-review-input" placeholder="Your name (optional, e.g., Priya)" maxlength="60" />' +
          '<textarea id="mm-review-text" class="mm-review-textarea" placeholder="Add a comment, spice tweak, or serving tip..." required maxlength="1000"></textarea>' +
          '<button type="submit" class="mm-review-submit">Post Rating &amp; Comment</button>' +
        "</form>" +
        '<div class="mm-review-list">' + commentsHtml + "</div>";
    }

    renderAll("");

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
        renderAll("Review removed.");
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
      renderAll("Thanks! Your comment has been posted.");
    });
  }

  function boot() {
    initTheme();
    markHeroBanner();
    mountHeaderControls();
    addVisitorBadge();
    addCardStarRatings();
    addRecipeDetailRatingAndComments();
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
})();
