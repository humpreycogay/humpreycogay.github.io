// Colours for the loading-screen preludes, read from the theme tokens so they match
// light and dark mode without filters. Index 0 accent, 1 violet, 2 pollen.
let cached;
document.addEventListener("themechange", () => { cached = null; });
export function introColor(index) {
  if (!cached) {
    const style = getComputedStyle(document.documentElement);
    cached = ["--accent", "--violet", "--signal"].map((name) => style.getPropertyValue(name).trim());
  }
  return cached[index];
}
