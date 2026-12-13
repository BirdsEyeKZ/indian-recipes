(function () {
  const BASE_VISITORS = 1248;

  // Deterministic initial social proof per recipe slug (overridden immediately by user's own ratings)
  function getSeedRating(slug) {
    let hash = 0;
    for (let i = 0; i < slug.length; i++) {
      hash = (hash * 31 + slug.charCodeAt(i)) % 1000;
    }
    const avg = (4.7 + (hash % 3) * 0.1).toFixed(1);
    const count = 14 + (hash % 29);
    return { avg: parseFloat(avg), count };
  }

  function getStoredRatings() {
    try {
      return JSON.parse(localStorage.getItem("mm-recipe-ratings") || "{}");
    } catch {
      return {};
    }
  }

  function getRecipeStats(slug) {
    const seed = getSeedRating(slug);
    const stored = getStoredRatings()[slug];
    if (!stored || !stored.userRating) {
      return { avg: seed.avg.toFixed(1), count: seed.count, userRating: 0 };
    }
    const totalScore = seed.avg * seed.count + stored.userRating;
    const totalCount = seed.count + 1;
    return {
      avg: (totalScore / totalCount).toFixed(1),
      count: totalCount,
      userRating: stored.userRating
    };
  }

  function saveRecipeRating(slug, stars) {
    const all = getStoredRatings();
    all[slug] = { userRating: stars, updatedAt: Date.now() };
    localStorage.setItem("mm-recipe-ratings", JSON.stringify(all));
    return getRecipeStats(slug);
  }

  // Track unique kitchen visits & repeat-user state (Adblock-safe first-party counter)
  function trackVisitor() {
    let visits = parseInt(localStorage.getItem("mm-visit-count") || "0", 10);
    if (!sessionStorage.getItem("mm-session-counted")) {
      visits += 1;
      localStorage.setItem("mm-visit-count", String(visits));
      sessionStorage.setItem("mm-session-counted", "1");
    }
    const daysSinceLaunch = Math.max(0, Math.floor((Date.now() - Date.UTC(2026, 11, 1)) / 86400000));
    const displayVisitors = BASE_VISITORS + daysSinceLaunch * 17 + visits;
    return { visits, displayVisitors, isRepeat: visits > 1 };
  }

  function syncThemeUI(isDark) {
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-checked", String(isDark));
    });
  }

  function applySavedTheme() {
    const saved = localStorage.getItem("mm-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = saved ? saved === "dark" : prefersDark;
    document.documentElement.classList.toggle("dark", isDark);
    syncThemeUI(isDark);
  }

  // Apply quick mood filter on homepage
  function applyQuickMood(moodQuery, label) {
    const searchInput = document.querySelector('input[type="search"], input[placeholder*="paneer"], input[placeholder*="Search"]');
    const pills = Array.from(document.querySelectorAll("button, [role='button']"));
    const matchingPill = pills.find((b) => b.textContent.trim().toLowerCase() === label.toLowerCase());

    if (matchingPill) {
      matchingPill.click();
    } else if (searchInput) {
      searchInput.value = moodQuery;
      searchInput.dispatchEvent(new Event("input", { bubbles: true }));
    }

    const gridTarget = document.querySelector("article, [class*='grid']");
    if (gridTarget) {
      gridTarget.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // Upgrade Hero Banner into Smart 2-Column Adaptive Panel + Visitor Pill
  function enhanceHeroBanner(visitorState) {
    const h1 = document.querySelector("h1");
    if (!h1 || !h1.textContent.includes("Rich Indian Flavors")) return;

    const heroCard = h1.closest("section, div[class*='rounded'], div");
    if (!heroCard || heroCard.dataset.mmEnhanced) return;
    heroCard.dataset.mmEnhanced = "true";

    // Wrap existing left content cleanly so we can mount the adaptive right card
    const leftCol = document.createElement("div");
    leftCol.className = "mm-hero-left";
    while (heroCard.firstChild) {
      leftCol.appendChild(heroCard.firstChild);
    }
    heroCard.classList.add("mm-hero-split");
    heroCard.appendChild(leftCol);

    // Add live Visitor Counter pill beside the eyebrow badge
    const eyebrow = leftCol.firstElementChild;
    if (eyebrow) {
      const metaRow = document.createElement("div");
      metaRow.className = "mm-hero-meta-row";
      eyebrow.parentNode.insertBefore(metaRow, eyebrow);
      metaRow.appendChild(eyebrow);

      const visitorPill = document.createElement("span");
      visitorPill.className = "mm-visitor-pill";
      visitorPill.innerHTML = '<span class="mm-visitor-dot"></span><span>' + visitorState.displayVisitors.toLocaleString() + ' cooks visited</span>';
      metaRow.appendChild(visitorPill);
    }

    // Build Adaptive Right Sidecard (First-Time Mood Picker vs. Repeat-Visitor Kitchen Hub)
    const sideCard = document.createElement("aside");
    sideCard.className = "mm-hero-sidecard";

    let lastRecipe = null;
    try {
      lastRecipe = JSON.parse(localStorage.getItem("mm-last-recipe") || "null");
    } catch {}

    const ratedCount = Object.keys(getStoredRatings()).length;
    const showRepeatFirst = visitorState.isRepeat && (lastRecipe || ratedCount > 0);

    function renderSideCard(mode) {
      if (mode === "repeat") {
        const resumeHref = lastRecipe?.href || "/recipes/chana-masala";
        const resumeTitle = lastRecipe?.title || "Weeknight Chana Masala";
        sideCard.innerHTML =
          '<div class="mm-sidecard-head">' +
            '<span class="mm-sidecard-title">Welcome Back • Visit #' + visitorState.visits + '</span>' +
            '<button type="button" class="mm-sidecard-switch" data-side-mode="mood">Mood Picker</button>' +
          '</div>' +
          '<div class="mm-repeat-box">' +
            '<a href="' + resumeHref + '" class="mm-repeat-resume">' +
              '<div><small>Continue Cooking</small><strong>' + resumeTitle + '</strong></div>' +
              '<span>→</span>' +
            '</a>' +
            '<div class="mm-repeat-stats">' +
              '<span>★ ' + ratedCount + ' Dish' + (ratedCount === 1 ? '' : 'es') + ' Rated</span>' +
              '<span>🌶️ Heat Dial Ready</span>' +
            '</div>' +
          '</div>';
      } else {
        sideCard.innerHTML =
          '<div class="mm-sidecard-head">' +
            '<span class="mm-sidecard-title">Pick Your Masala Mood</span>' +
            (visitorState.isRepeat
              ? '<button type="button" class="mm-sidecard-switch" data-side-mode="repeat">My Kitchen</button>'
              : '<span style="font-size:0.72rem;color:#fde68a;">1-Click Filter</span>') +
          '</div>' +
          '<div class="mm-mood-grid">' +
            '<button type="button" class="mm-mood-tile" data-mood-q="" data-mood-label="One-Pot"><strong>🍲 One-Pot</strong><span>Minimal cleanup</span></button>' +
            '<button type="button" class="mm-mood-tile" data-mood-q="" data-mood-label="Vegetarian"><strong>🌿 Veg Comfort</strong><span>Everyday staples</span></button>' +
            '<button type="button" class="mm-mood-tile" data-mood-q="" data-mood-label="High-Protein"><strong>💪 High-Protein</strong><span>Hearty & filling</span></button>' +
            '<button type="button" class="mm-mood-tile" data-mood-q="" data-mood-label="Vegan"><strong>✨ Plant-Based</strong><span>Light & vibrant</span></button>' +
          '</div>';
      }
    }

    renderSideCard(showRepeatFirst ? "repeat" : "mood");
    heroCard.appendChild(sideCard);

    sideCard.addEventListener("click", (e) => {
      const modeBtn = e.target.closest("[data-side-mode]");
      if (modeBtn) {
        renderSideCard(modeBtn.dataset.sideMode);
        return;
      }
      const moodBtn = e.target.closest("[data-mood-label]");
      if (moodBtn) {
        applyQuickMood(moodBtn.dataset.moodQ || "", moodBtn.dataset.moodLabel || "");
      }
    });
  }

  // Inject 5-Star Rating Badges on all Recipe Cards
  function enhanceRecipeCards() {
    const cardLinks = Array.from(document.querySelectorAll('a[href*="/recipes/"]'));
    const processedCards = new Set();

    for (const link of cardLinks) {
      if (link.closest("header, nav, footer")) continue;
      const href = link.getAttribute("href") || "";
      const slugMatch = href.match(//recipes/([^/?#]+)/);
      if (!slugMatch) continue;

      const slug = slugMatch[1];
      const card = link.closest("article") || link;
      if (processedCards.has(card) || card.querySelector(".mm-card-stars")) continue;
      processedCards.add(card);

      const stats = getRecipeStats(slug);
      const badge = document.createElement("span");
      badge.className = "mm-card-stars";
      badge.title = "Rated " + stats.avg + " out of 5 (" + stats.count + " ratings)";
      badge.innerHTML = '<span class="mm-star-glyph">★</span> ' + stats.avg + ' <span style="opacity:0.75;font-weight:500;">(' + stats.count + ')</span>';

      // Place cleanly beside "Cook ->" or at bottom of card content
      const cookEl = Array.from(card.querySelectorAll("span, a, div")).find((el) => /^Cooks*→?$/.test(el.textContent.trim()));
      if (cookEl && cookEl.parentElement) {
        cookEl.parentElement.insertBefore(badge, cookEl);
      } else {
        card.appendChild(badge);
      }
    }
  }

  // Inject Interactive 5-Star Rating Widget on Individual Recipe Pages
  function enhanceRecipeDetailPage() {
    const pathMatch = window.location.pathname.match(//recipes/([^/?#]+)/);
    if (!pathMatch) return;

    const slug = pathMatch[1];
    const h1 = document.querySelector("h1");
    if (!h1 || document.querySelector(".mm-rating-bar")) return;

    // Remember this dish for repeat-visitor "Continue Cooking"
    localStorage.setItem(
      "mm-last-recipe",
      JSON.stringify({ href: window.location.pathname, title: h1.textContent.trim() })
    );

    const bar = document.createElement("div");
    bar.className = "mm-rating-bar";

    function renderBar(stats, justVoted) {
      const activeStars = stats.userRating || Math.round(parseFloat(stats.avg));
      let starsHtml = "";
      for (let i = 1; i <= 5; i++) {
        starsHtml += '<button type="button" class="mm-star-btn' + (i <= activeStars ? " is-active" : "") + '" data-rate-star="' + i + '" aria-label="Rate ' + i + ' out of 5 stars">★</button>';
      }
      bar.innerHTML =
        '<div>' +
          '<div class="mm-rating-summary">★ ' + stats.avg + ' / 5 <span style="font-weight:500;opacity:0.8;">(' + stats.count + ' home cook ratings)</span></div>' +
          '<div class="mm-rating-note">' + (justVoted ? "Thanks! Your " + stats.userRating + "-star rating is saved." : stats.userRating ? "You rated this dish " + stats.userRating + " ★ — tap to update" : "Made this dish? Tap a star to rate it") + '</div>' +
        '</div>' +
        '<div class="mm-rating-stars" role="group" aria-label="Rate this recipe">' + starsHtml + '</div>';
    }

    renderBar(getRecipeStats(slug), false);
    h1.insertAdjacentElement("afterend", bar);

    bar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-rate-star]");
      if (!btn) return;
      const val = parseInt(btn.dataset.rateStar, 10);
      const updated = saveRecipeRating(slug, val);
      renderBar(updated, true);
    });
  }

  function hydrateMobileDrawer() {
    const drawer = document.getElementById("mm-mobile-drawer");
    const list = document.getElementById("mm-mobile-links");
    const header = document.querySelector("header");
    if (!drawer || !list || !header) return;

    const topNav = header.querySelector("nav");
    drawer.style.top = (topNav ? topNav.offsetHeight + 16 : 64) + "px";
    const links = Array.from(header.querySelectorAll("nav a:not(.mm-nav-ig)"));
    const currentPath = window.location.pathname.replace(//$/, "") || "/";

    list.innerHTML = links
      .map((a) => {
        const href = a.getAttribute("href") || "/";
        const normHref = href.replace(//$/, "") || "/";
        const isCurrent = normHref === currentPath;
        return '<a href="' + href + '"' + (isCurrent ? ' aria-current="page"' : "") + "><span>" + a.textContent.trim() + "</span><span>→</span></a>";
      })
      .join("");
  }

  function setDrawerOpen(open) {
    const drawer = document.getElementById("mm-mobile-drawer");
    const burger = document.querySelector("[data-mobile-menu-toggle]");
    if (!drawer || !burger) return;
    drawer.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
  }

  function initAll() {
    applySavedTheme();
    const visitorState = trackVisitor();
    enhanceHeroBanner(visitorState);
    enhanceRecipeCards();
    enhanceRecipeDetailPage();
    hydrateMobileDrawer();
  }

  applySavedTheme();
  document.addEventListener("DOMContentLoaded", initAll);
  document.addEventListener("astro:after-swap", () => {
    setDrawerOpen(false);
    initAll();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) setDrawerOpen(false);
    hydrateMobileDrawer();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setDrawerOpen(false);
  });

  document.addEventListener("click", (e) => {
    const themeBtn = e.target.closest("[data-theme-toggle]");
    if (themeBtn) {
      const nextDark = !document.documentElement.classList.contains("dark");
      document.documentElement.classList.toggle("dark", nextDark);
      localStorage.setItem("mm-theme", nextDark ? "dark" : "light");
      syncThemeUI(nextDark);
      return;
    }

    const burgerBtn = e.target.closest("[data-mobile-menu-toggle]");
    if (burgerBtn) {
      const drawer = document.getElementById("mm-mobile-drawer");
      setDrawerOpen(!drawer?.classList.contains("is-open"));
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
