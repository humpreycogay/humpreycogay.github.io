// The name on the desktop reacts to the cursor: letters near the pointer get heavier,
// using the weight axis of the variable display font. Mouse only, and off with reduced motion.
const REST = 650;
const PEAK = 800;
const REACH = 260;

export function initNameFx(heading) {
  // Wrap each letter once. The accessible name stays on the heading itself.
  const label = heading.textContent.replace(/\s+/g, " ").trim();
  heading.setAttribute("aria-label", label);
  const chars = [];
  const wrap = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const fragment = document.createDocumentFragment();
        [...child.textContent].forEach((letter) => {
          if (!letter.trim()) { fragment.append(letter); return; }
          const span = document.createElement("span");
          span.className = "name-char";
          span.setAttribute("aria-hidden", "true");
          span.textContent = letter;
          fragment.append(span);
          chars.push(span);
        });
        child.replaceWith(fragment);
      } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== "BR") wrap(child);
    });
  };
  wrap(heading);

  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let centres = [];
  let frame = 0;
  let pointer = null;
  const measure = () => { centres = chars.map((span) => { const rect = span.getBoundingClientRect(); return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }; }); };
  const update = () => {
    frame = 0;
    if (!centres.length) measure();
    chars.forEach((span, index) => {
      const near = pointer ? Math.max(0, 1 - Math.hypot(pointer.x - centres[index].x, pointer.y - centres[index].y) / REACH) : 0;
      const weight = Math.round(REST + (PEAK - REST) * near ** 1.4);
      if (span.dataset.weight !== String(weight)) { span.dataset.weight = weight; span.style.fontWeight = weight; }
    });
  };
  const request = () => { frame ||= requestAnimationFrame(update); };
  window.addEventListener("pointermove", (event) => { if (event.pointerType !== "mouse") return; pointer = { x: event.clientX, y: event.clientY }; request(); }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { pointer = null; request(); });
  window.addEventListener("resize", () => { centres = []; });
  // Positions shift a little as weights change, so re-measure now and then while idle.
  setInterval(() => { if (!pointer) centres = []; }, 4000);
}
