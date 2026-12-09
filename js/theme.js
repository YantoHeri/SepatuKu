(function () {
  const THEME_KEY = "sepatuKu_theme";

  function getSavedTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch (e) {
      // Ignore storage errors
    }
    return "light";
  }

  function applyTheme(theme) {
    const activeTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", activeTheme);

    const btn = document.getElementById("themeToggle");
    if (btn) {
      const isDark = activeTheme === "dark";
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute(
        "title",
        isDark ? "Beralih ke Classic Light Mode" : "Beralih ke Shining Dark Mode"
      );
      btn.innerHTML = isDark
        ? '<span class="theme-icon" aria-hidden="true">☀</span><span class="theme-label">Classic Light</span>'
        : '<span class="theme-icon" aria-hidden="true">✦</span><span class="theme-label">Shining Dark</span>';
    }
  }

  // Terapkan langsung sebelum render body agar tidak ada flicker warna
  applyTheme(getSavedTheme());

  document.addEventListener("DOMContentLoaded", function () {
    applyTheme(getSavedTheme());

    const toggleBtn = document.getElementById("themeToggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        const current = document.documentElement.getAttribute("data-theme") || "light";
        const next = current === "dark" ? "light" : "dark";
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch (e) {
          // Ignore storage errors
        }
        applyTheme(next);
      });
    }
  });
})();
