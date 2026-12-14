// The key of the first design, so readers keep the theme they have already chosen
export const THEME_KEY = "nextjs-blog-starter-theme";

/** Runs in <head> before anything is drawn, so a dark page never starts white. Same rule as applyTheme in theme-toggle.tsx. */
export const themeScript = `(() => {
  let theme = null;
  try { theme = localStorage.getItem("${THEME_KEY}"); } catch {}
  const dark = theme === "dark" || (theme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
})()`;
