// The smaller apps: whoami.txt, Quick look, Contact, Photos, Settings and the embedded gallery.
import { byId, tileHTML } from "./registry.js?v=54";
import { projects } from "./projects.js?v=54";
import { wallpapers } from "./wallpaper.js?v=54";

export function aboutMarkup() {
  return `
    <article class="about-file">
      <header><span>whoami.txt</span><span>Plain text</span></header>
      <div class="about-copy">
        <h3>I'm Humprey Cogay. I manage data engineering by day and build with AI the rest of the time.</h3>
        <p class="about-lead">New here? Open Quick look for the 30-second version, or start with any project on the desktop.</p>
        <p>I lead a team that delivers enterprise data platform management and data engineering services across cloud, database and analytics technologies.</p>
        <p>Outside that role I design and build my own tools and applications. Most of it is AI engineering and LLM applications, with some cybersecurity, web development and creative coding. I like knowing how systems work under the hood, from data pipelines to graphics.</p>
        <p>The projects here range from practical tools to experiments and learning exercises. Together they show how I learn: by building, testing ideas, and shipping something that works.</p>
        <p>Away from the keyboard I photograph insects up close. Slowing down for details most people walk past is a habit I bring to my work too, and it is why a few bugs live on this desktop. Catch one and it goes in your Specimen Box.</p>
        <div class="about-actions">
          <button class="button button-primary" type="button" data-open="quicklook">Open Quick look</button>
          <button class="button" type="button" data-open="contact">Get in touch</button>
          <button class="button" type="button" data-open="photos">See the photos</button>
        </div>
      </div>
    </article>`;
}

export function quicklookMarkup() {
  const featured = [["ai-engineering", "49 lectures"], ["classification", "44 classifiers"], ["numero", "1M rows in ~5 s"]];
  const others = ["photokamo", "precis", "speculo", "scapesaur"];
  const row = (id, stat) => `<li><button type="button" data-open="${id}">${tileHTML(byId[id])}<span><strong>${projects[id].name}</strong><small>${projects[id].subtitle}</small></span>${stat ? `<em>${stat}</em>` : ""}</button></li>`;
  return `
    <article class="app-pad quicklook">
      <p class="quicklook-role">Data engineering manager and AI builder</p>
      <h3 class="app-title">Humprey Cogay</h3>
      <p class="app-lede">I lead a data engineering team that runs enterprise data platforms, and I build and ship my own AI tools, courses and experiments.</p>
      <h4>Start with these three</h4>
      <ul class="quicklook-projects">${featured.map(([id, stat]) => row(id, stat)).join("")}</ul>
      <h4>Also here</h4>
      <ul class="quicklook-projects">${others.map((id) => row(id)).join("")}</ul>
      <h4>What I work with</h4>
      <ul class="tags">
        ${["Data platforms", "Cloud and databases", "Analytics", "LLM applications", "RAG", "Agents and tool calling", "Model evaluation", "Python", "TypeScript and React", "Canvas and creative coding"].map((skill) => `<li class="tag">${skill}</li>`).join("")}
      </ul>
      <div class="quicklook-actions">
        <a class="button button-primary" href="https://www.linkedin.com/in/manghumps" target="_blank" rel="noopener noreferrer">Connect on LinkedIn</a>
        <button class="button" type="button" data-open="about">Read whoami.txt</button>
        <button class="button" type="button" data-quicklook="print">Print this page</button>
      </div>
    </article>`;
}

export function initQuicklook(root) {
  root.querySelector('[data-quicklook="print"]').addEventListener("click", () => {
    document.body.classList.add("is-printing-quicklook");
    window.addEventListener("afterprint", () => document.body.classList.remove("is-printing-quicklook"), { once: true });
    window.print();
  });
}

export function contactMarkup() {
  const row = (id, note) => {
    const item = byId[id];
    return `<li>${tileHTML(item)}<span><strong>${item.title}</strong><small>${note}</small></span>
      <button class="button" type="button" data-copy="${item.href}">Copy link</button>
      <a class="button button-primary" href="${item.href}" target="_blank" rel="noopener noreferrer" aria-label="Open ${item.title} in a new tab">Open</a></li>`;
  };
  return `
    <div class="app-pad">
      <h3 class="app-title">Get in touch</h3>
      <p class="app-lede">LinkedIn is the quickest way to reach me. The rest is where I write, build and post photos.</p>
      <ul class="contact-list">
        ${row("linkedin", "Best for work and messages")}
        ${row("substack", "Writing on AI, LLMs and NLP")}
        ${row("blog", "Small things I build each week")}
        ${row("instagram", "Insects, sport and portraits")}
      </ul>
    </div>`;
}

export function initContact(root, _window, os) {
  root.addEventListener("click", (event) => {
    const button = event.target.closest("[data-copy]");
    if (!button) return;
    navigator.clipboard?.writeText(button.dataset.copy).then(() => os.toast("Link copied."), () => os.toast("Copying is blocked in this browser. Use Open instead."));
  });
}

const photos = [
  { key: "mantis", title: "Wedding Singer", subject: "Praying mantis", set: "macro" },
  { key: "shield-bug", title: "One two potato", subject: "Shield bug", set: "macro" },
  { key: "treehopper", title: "Devil", subject: "Treehopper", set: "macro" },
  { key: "bee", title: "Bee, face on", subject: "Bee", set: "macro" },
  { key: "hoverfly", title: "Hoverfly at a flower", subject: "Hoverfly", set: "macro" },
  { key: "spider", title: "Green spider on a leaf", subject: "Spider", set: "macro" },
  { key: "choco-1", title: "Choco 1", subject: "A bug guarding its eggs", set: "macro" },
  { key: "choco-2", title: "Choco 2", subject: "A bug guarding its eggs", set: "macro" },
  { key: "choco-3", title: "Choco 3", subject: "A bug guarding its eggs", set: "macro" },
  { key: "ride-1", title: "Airborne 1", subject: "Mountain biking", set: "sport" },
  { key: "ride-2", title: "Airborne 2", subject: "Mountain biking", set: "sport" },
  { key: "ride-3", title: "Airborne 3", subject: "Mountain biking", set: "sport" }
];
const photoSrc = (key) => `images/photos/${key}.jpg`;

export function photosMarkup() {
  const grid = (set) => `<div class="photos-grid">${photos.map((photo, index) => photo.set === set
    ? `<button class="photo-thumb" type="button" data-photo-index="${index}" aria-label="View ${photo.title}"><img src="${photoSrc(photo.key)}" alt="${photo.subject}" loading="lazy"></button>` : "").join("")}</div>`;
  return `
    <div class="app-pad photos">
      <h3 class="app-title">Photos</h3>
      <p class="app-lede">I'm a hobby photographer. Mostly insects up close, plus some sport. More on <a href="https://www.instagram.com/humpreycogay/" target="_blank" rel="noopener noreferrer">Instagram</a>.</p>
      <h4>Macro</h4>
      ${grid("macro")}
      <h4>Sport</h4>
      ${grid("sport")}
    </div>`;
}

export function initPhotos(root, windowElement) {
  let viewer = null;
  let index = 0;
  const show = (next) => {
    index = (next + photos.length) % photos.length;
    const photo = photos[index];
    if (!viewer) {
      viewer = document.createElement("div");
      viewer.className = "photo-viewer";
      viewer.setAttribute("role", "dialog");
      viewer.setAttribute("aria-label", "Photo viewer");
      viewer.innerHTML = `<img alt=""><div class="photo-viewer-bar"><p></p><div>
        <button type="button" data-viewer="prev" aria-label="Previous photo">←</button>
        <button type="button" data-viewer="next" aria-label="Next photo">→</button>
        <button type="button" data-viewer="close">Close</button></div></div>`;
      windowElement.append(viewer);
      viewer.addEventListener("click", (event) => {
        const action = event.target.closest("[data-viewer]")?.dataset.viewer;
        if (action === "close" || event.target === viewer) hide();
        else if (action) show(index + (action === "next" ? 1 : -1));
      });
    }
    viewer.querySelector("img").src = photoSrc(photo.key);
    viewer.querySelector("img").alt = photo.subject;
    viewer.querySelector("p").innerHTML = `${photo.title}<small>${photo.subject}</small>`;
    viewer.querySelector('[data-viewer="next"]').focus({ preventScroll: true });
  };
  const hide = () => { if (!viewer) return; viewer.remove(); viewer = null; windowElement.focus({ preventScroll: true }); };
  root.addEventListener("click", (event) => {
    const thumb = event.target.closest("[data-photo-index]");
    if (thumb) show(Number(thumb.dataset.photoIndex));
  });
  // Escape closes the viewer before it closes the window; arrow keys page through.
  windowElement.addEventListener("keydown", (event) => {
    if (!viewer || event.altKey) return;
    if (event.key === "Escape") { event.preventDefault(); hide(); }
    else if (event.key === "ArrowRight") show(index + 1);
    else if (event.key === "ArrowLeft") show(index - 1);
  });
  windowElement.showPhoto = (key) => { const found = photos.findIndex((photo) => photo.key === key); if (found >= 0) show(found); };
}

export function settingsMarkup() {
  const choice = (name, value, label) => `<label class="settings-choice"><input type="radio" name="${name}" value="${value}"><span>${label}</span></label>`;
  return `
    <form class="app-pad settings">
      <h3 class="app-title">Settings</h3>
      <fieldset>
        <legend>Theme</legend>
        <div class="settings-choices">${choice("theme", "light", "Light")}${choice("theme", "dark", "Dark")}${choice("theme", "system", "Match my system")}</div>
      </fieldset>
      <fieldset>
        <legend>Wallpaper</legend>
        <div class="settings-choices">${wallpapers.map((item) => choice("wallpaper", item.id, item.name)).join("")}</div>
      </fieldset>
      <fieldset>
        <legend>Extras</legend>
        <label class="settings-switch"><span>Bugs on the desktop<small>Insects wander around and can be caught.</small></span><input type="checkbox" name="bugs"></label>
        <label class="settings-switch"><span>Interface sounds<small>Short tones when windows open and bugs are caught.</small></span><input type="checkbox" name="sound"></label>
      </fieldset>
      <fieldset>
        <legend>Reset</legend>
        <div class="settings-actions">
          <button class="button" type="button" data-settings="tidy">Tidy the desktop</button>
          <button class="button" type="button" data-settings="bugs">Release all caught bugs</button>
          <button class="button" type="button" data-settings="intro">Replay the intro</button>
        </div>
      </fieldset>
      <p class="settings-about">HumpsOS, built by Humprey Cogay with plain HTML, CSS and JavaScript. Fonts: Bricolage Grotesque, Atkinson Hyperlegible Next and Commit Mono.</p>
    </form>`;
}

export function initSettings(root, _window, os) {
  const form = root.querySelector("form");
  const sync = () => {
    if (!form.isConnected) { document.removeEventListener("themechange", sync); document.removeEventListener("humpsos:wallpaper", sync); return; }
    form.elements.theme.value = os.themeChoice();
    form.elements.wallpaper.value = os.wallpaper.current;
    form.elements.bugs.checked = os.bugs.enabled;
    form.elements.sound.checked = os.sound.enabled;
  };
  document.addEventListener("themechange", sync);
  document.addEventListener("humpsos:wallpaper", sync);
  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("change", (event) => {
    const { name, value, checked } = event.target;
    if (name === "theme") os.setTheme(value);
    else if (name === "wallpaper") os.wallpaper.set(value);
    else if (name === "bugs") os.bugs.setEnabled(checked);
    else if (name === "sound") os.sound.setEnabled(checked);
  });
  form.addEventListener("click", (event) => {
    const action = event.target.closest("[data-settings]")?.dataset.settings;
    if (action === "tidy") { os.tidy(); os.toast("Desktop tidied."); }
    else if (action === "bugs") { os.bugs.reset(); os.toast("Your Specimen Box is empty again."); }
    else if (action === "intro") os.replayIntro();
  });
  sync();
}

export function galleryMarkup() {
  return `
    <div class="embed">
      <div class="embed-bar">
        <button class="button" type="button" data-embed="home">All studies</button>
        <span>31 interactive animation and graphics studies</span>
        <a class="button" href="animations.html" target="_blank" rel="noopener">Open in a new tab</a>
      </div>
      <iframe src="animations.html?embed=1" title="Animations and graphics gallery" loading="lazy"></iframe>
    </div>`;
}

export function initGallery(root) {
  const frame = root.querySelector("iframe");
  root.querySelector('[data-embed="home"]').addEventListener("click", () => { frame.src = "animations.html?embed=1"; });
}
