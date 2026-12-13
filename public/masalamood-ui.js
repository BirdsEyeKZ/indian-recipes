(function () {
  const IG_URL = "https://www.instagram.com/itsmasalamood/";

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

  function hydrateMobileDrawer() {
    const drawer = document.getElementById("mm-mobile-drawer");
    const list = document.getElementById("mm-mobile-links");
    const header = document.querySelector("header");
    if (!drawer || !list || !header) return;

    drawer.style.top = header.offsetHeight + "px";
    const links = Array.from(header.querySelectorAll("nav a:not(.mm-nav-ig)"));
    const currentPath = window.location.pathname.replace(/\/$/, "") || "/";

    list.innerHTML = links
      .map((a) => {
        const href = a.getAttribute("href") || "/";
        const normHref = href.replace(/\/$/, "") || "/";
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

  applySavedTheme();

  document.addEventListener("DOMContentLoaded", () => {
    applySavedTheme();
    hydrateMobileDrawer();
  });

  document.addEventListener("astro:after-swap", () => {
    applySavedTheme();
    hydrateMobileDrawer();
    setDrawerOpen(false);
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
