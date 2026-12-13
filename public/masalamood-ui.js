(function () {
  const IG_URL = "https://www.instagram.com/itsmasalamood/";
  const BASE_VISITORS = 1248;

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

  function getSeedRating(slug) {
    let hash = 0;
    for (let i = 0; i < slug.length; i++) hash = (hash * 31 + slug.charCodeAt(i)) % 1000;
    return { avg: parseFloat((4.7 + (hash % 3) * 0.1).toFixed(1)), count: 14 + (hash % 29) };
  }

  function getStoredRatings() {
    try { return JSON.parse(localStorage.getItem("mm-recipe-ratings") || "{}"); } catch { return {}; }
  }

  function getRecipeStats(slug) {
    const seed = getSeedRating(slug);
    const stored = getStoredRatings()[slug];
    if (!stored || !stored.userRating) return { avg: seed.avg.toFixed(1), count: seed.count, userRating: 0 };
    const totalScore = seed.avg * seed.count + stored.userRating;
    const totalCount = seed.count + 1;
    return { avg: (totalScore / totalCount).toFixed(1), count: totalCount, userRating: stored.userRating };
  }

  function saveRecipeRating(slug, stars) {
    const all = getStoredRatings();
    all[slug] = { userRating: stars, updatedAt: Date.now() };
    try { localStorage.setItem("mm-recipe-ratings", JSON.stringify(all)); } catch {}
    return getRecipeStats(slug);
  }

  function addVisitorBadge() {
    const normPath = window.location.pathname.replace(/\/$/, "") || "/";
    if (normPath !== "/") return;
    if (document.querySelector(".mm-visitor-pill")) return;

    const h1 = document.querySelector("h1");
    if (!h1) return;

    let visits = 1;
    try {
      visits = parseInt(localStorage.getItem("mm-visit-count") || "0", 10);
      if (!sessionStorage.getItem("mm-session-counted")) {
        visits += 1;
        localStorage.setItem("mm-visit-count", String(visits));
        sessionStorage.setItem("mm-session-counted", "1");
      }
    } catch {}

    const daysSinceLaunch = Math.max(0, Math.floor((Date.now() - Date.UTC(2026, 11, 1)) / 86400000));
    const displayVisitors = BASE_VISITORS + daysSinceLaunch * 17 + visits;

    const eyebrow = h1.previousElementSibling;
    const pill = document.createElement("span");
    pill.className = "mm-visitor-pill";
    pill.innerHTML = '<span class="mm-visitor-dot"></span><span>' + displayVisitors.toLocaleString() + " home cooks</span>";

    if (eyebrow && eyebrow.parentNode) {
      const row = document.createElement("div");
      row.className = "mm-hero-meta-row";
      eyebrow.parentNode.insertBefore(row, eyebrow);
      row.appendChild(eyebrow);
      row.appendChild(pill);
    } else if (h1.parentNode) {
      h1.parentNode.insertBefore(pill, h1);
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

      const stats = getRecipeStats(slug);
      const badge = document.createElement("span");
      badge.className = "mm-card-stars";
      badge.innerHTML = '<span class="mm-star-glyph">★</span> ' + stats.avg + " (" + stats.count + ")";

      const cookEl = Array.from(card.querySelectorAll("span, a, div, p")).find((el) => /^Cook\s*→?$/i.test(el.textContent.trim()));
      if (cookEl && cookEl.parentElement) {
        cookEl.parentElement.insertBefore(badge, cookEl);
      } else if (heading) {
        heading.insertAdjacentElement("afterend", badge);
      }
    }
  }

  function addRecipeDetailRatingBar() {
    const pathMatch = window.location.pathname.match(/\/(?:recipes?|dishes?)\/([^/?#]+)/);
    if (!pathMatch) return;
    const slug = normalizeSlug(pathMatch[1]);
    const h1 = document.querySelector("main h1, article h1, h1");
    if (!slug || !h1 || h1.closest("header, nav") || document.querySelector(".mm-rating-bar")) return;

    const bar = document.createElement("div");
    bar.className = "mm-rating-bar";

    function render(stats, voted) {
      const active = stats.userRating || Math.round(parseFloat(stats.avg));
      let starsHtml = "";
      for (let i = 1; i <= 5; i++) {
        starsHtml += '<button type="button" class="mm-star-btn' + (i <= active ? " is-active" : "") + '" data-rate-star="' + i + '" aria-label="Rate ' + i + ' stars">★</button>';
      }
      bar.innerHTML =
        '<div><div class="mm-rating-summary">★ ' + stats.avg + ' / 5 <span style="font-weight:500;opacity:0.8;">(' + stats.count + ' ratings)</span></div>' +
        '<div class="mm-rating-note">' + (voted ? "Saved! You rated this " + stats.userRating + " ★" : stats.userRating ? "Your rating: " + stats.userRating + " ★ (tap to update)" : "Cooked this? Tap a star to rate") + "</div></div>" +
        '<div class="mm-rating-stars" role="group" aria-label="Rate this recipe">' + starsHtml + "</div>";
    }

    render(getRecipeStats(slug), false);
    h1.insertAdjacentElement("afterend", bar);

    bar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-rate-star]");
      if (!btn) return;
      render(saveRecipeRating(slug, parseInt(btn.dataset.rateStar, 10)), true);
    });
  }

  function boot() {
    initTheme();
    mountHeaderControls();
    addVisitorBadge();
    addCardStarRatings();
    addRecipeDetailRatingBar();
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
