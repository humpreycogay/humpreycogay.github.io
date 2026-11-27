// Short notifications at the top of the screen, announced politely to screen readers.
let region;

export function toast(message, { tone = "accent", action = null, duration = 4200 } = {}) {
  region ??= document.querySelector("#toasts");
  if (!region) return;
  const item = document.createElement("div");
  item.className = "toast";
  item.dataset.tone = tone;
  const dot = document.createElement("span");
  dot.className = "toast-dot";
  dot.setAttribute("aria-hidden", "true");
  const text = document.createElement("p");
  text.textContent = message;
  item.append(dot, text);
  const leave = () => {
    if (!item.isConnected) return;
    item.classList.add("is-leaving");
    setTimeout(() => item.remove(), 260);
  };
  if (action) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = action.label;
    button.addEventListener("click", () => { action.run(); leave(); });
    item.append(button);
  }
  region.append(item);
  while (region.children.length > 3) region.firstElementChild.remove();
  setTimeout(leave, duration);
}
