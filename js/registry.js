// Everything on the machine: apps, projects and links. The desktop icons, the launcher,
// the terminal and search all read from this list, so an item is only ever described once.

const glyphs = {
  ai: '<circle cx="6" cy="7" r="2.2"/><circle cx="18" cy="7" r="2.2"/><circle cx="12" cy="17" r="2.2"/><path d="M8.2 7h7.6M7 9l3.9 6.2M17 9l-3.9 6.2"/>',
  classification: '<path d="M4 7h9M4 12h12M4 17h6"/><path d="M14.5 16.5l2.2 2.2 4.3-4.4"/>',
  precis: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 9.5h8M8 13h5M8 16h3"/>',
  speculo: '<path d="M4 18V6l4.5 5.5L13 6v12"/><path d="M18 7v10m-2.6-2.6L18 17l2.6-2.6"/>',
  numero: '<path d="M6 19v-6M12 19V5M18 19v-9"/>',
  film: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 5v14M16 5v14M4 9.7h4M4 14.3h4M16 9.7h4M16 14.3h4"/>',
  gallery: '<path d="M3 13c3-8 6 8 9 0s6 8 9 0"/>',
  about: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
  quicklook: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
  terminal: '<path d="M5 8l4 4-4 4M12 16h7"/>',
  specimens: '<ellipse cx="12" cy="14" rx="4.6" ry="6"/><path d="M12 8v12M9.2 8a2.8 2.8 0 015.6 0M7.5 12L4 10.5M16.5 12l3.5-1.5M7.6 16.5L4.5 18M16.4 16.5l3.1 1.5M10.5 5.2L9 3M13.5 5.2L15 3"/>',
  contact: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3.6 7.6L12 13l8.4-5.4"/>',
  photos: '<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13.3" r="3.3"/>',
  settings: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.4"/><circle cx="8" cy="17" r="2.4"/>',
  calculator: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>',
  weather: '<circle cx="9" cy="8.5" r="2.8"/><path d="M9 3v1.2M3.5 8.5h1.2M5 4.5l.9.9M13 4.5l-.9.9M8.5 19.5h8.7a3.3 3.3 0 000-6.6 4.8 4.8 0 00-9.1 1.4 2.7 2.7 0 00.4 5.2z"/>',
  linkedin: '<path class="fill" d="M6.4 8.6H3.2V20h3.2V8.6zM4.8 3.5a1.9 1.9 0 100 3.8 1.9 1.9 0 000-3.8zM20.8 13.4c0-3.1-1.7-4.9-4.1-4.9-1.6 0-2.7.8-3.3 1.8V8.6h-3.2V20h3.2v-5.9c0-1.4.5-2.7 2.1-2.7s2 1.4 2 2.8V20h3.3v-6.6z"/>',
  instagram: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.6 7.4h.01"/>',
  blog: '<path d="M8.5 7L4 12l4.5 5M15.5 7L20 12l-4.5 5M13.6 4.5l-3.2 15"/>',
  substack: '<path class="fill" d="M4 3h16v2.6H4zM4 8h16v2.6H4zM4 13h16v8l-8-4.5L4 21z"/>',
  theme: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
  wallpaper: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 16l5-4.5 4 3.2 3-2.2 5 3.8"/>',
  note: '<path d="M5 4h14v10l-5 6H5z"/><path d="M14 20v-6h5"/>',
  replay: '<path d="M5 12a7 7 0 107-7H7.5M10 2L7 5l3 3"/>',
  tidy: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  sound: '<path d="M4 10v4h3.5L12 18V6L7.5 10zM15.5 9a4.2 4.2 0 010 6M18 6.5a7.6 7.6 0 010 11"/>'
};

export const svg = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${glyphs[name] ?? ""}</svg>`;

// kind: "app" opens a window, "link" opens a new tab.
// group: where the item sits on the desktop ("projects", "web", "desk") or "tools" for launcher only.
export const items = [
  { id: "ai-engineering", kind: "app", group: "projects", title: "AI Engineering", hint: "Hands-on LLM course", glyph: "ai", tile: "#07755f", keywords: "course llm lectures rag agents" },
  { id: "classification", kind: "app", group: "projects", title: "Text Classification", label: "Classifiers", hint: "Benchmark and guide", glyph: "classification", tile: "#b4520c", keywords: "classifier benchmark nlp models" },
  { id: "precis", kind: "app", group: "projects", title: "Precis", hint: "Daily tech brief", glyph: "precis", tile: "#8a5d0a", keywords: "news ai cybersecurity digest" },
  { id: "speculo", kind: "app", group: "projects", title: "Speculo", hint: "Private text workbench", glyph: "speculo", tile: "#6d4bc3", keywords: "markdown editor tools" },
  { id: "scapesaur", kind: "app", group: "projects", title: "Scapesaur", hint: "Dinosaur runner game", image: "images/scapesaur-icon.png", tile: "#4fb0f5", keywords: "game dino play" },
  { id: "numero", kind: "app", group: "projects", title: "Numero", hint: "Instant dashboards", glyph: "numero", tile: "#2a78d6", keywords: "analytics charts csv excel data" },
  { id: "photokamo", kind: "app", group: "projects", title: "PhotoKamo", hint: "Film looks for your photos", glyph: "film", tile: "#121210", glyphColor: "#7cf0e4", keywords: "photo editor film camera looks collage" },
  { id: "gallery", kind: "app", group: "projects", title: "Animations", hint: "31 interactive studies", glyph: "gallery", tile: "#134e5e", keywords: "graphics canvas experiments creative coding" },
  { id: "photos", kind: "app", group: "projects", title: "Photos", hint: "Macro and sport", glyph: "photos", tile: "#2f3e46", keywords: "photography insects macro pictures" },

  { id: "linkedin", kind: "link", group: "web", title: "LinkedIn", hint: "linkedin.com/in/manghumps", glyph: "linkedin", tile: "#0a66c2", href: "https://www.linkedin.com/in/manghumps", keywords: "contact hire" },
  { id: "instagram", kind: "link", group: "web", title: "Instagram", hint: "@humpreycogay", glyph: "instagram", tile: "#c13584", href: "https://www.instagram.com/humpreycogay/", keywords: "photos" },
  { id: "blog", kind: "link", group: "web", title: "Mini Project Blog", hint: "Something built every week", glyph: "blog", tile: "#172b46", glyphColor: "#70f0c4", href: "https://weekly-build.vercel.app/", keywords: "weekly build" },
  { id: "substack", kind: "link", group: "web", title: "Substack", hint: "Writing on AI and LLMs", glyph: "substack", tile: "#ff6719", href: "https://manghumps.substack.com/", keywords: "newsletter articles" },

  { id: "about", kind: "app", group: "desk", title: "whoami.txt", hint: "About me", glyph: "about", tile: "#e8efe8", glyphColor: "#07755f", keywords: "about bio humprey" },
  { id: "quicklook", kind: "app", group: "desk", title: "Quick look", hint: "The 30-second version", glyph: "quicklook", tile: "#f2b705", glyphColor: "#2a2000", keywords: "summary resume cv overview skills" },
  { id: "terminal", kind: "app", group: "desk", title: "Terminal", hint: "Type commands", glyph: "terminal", tile: "#0b1719", glyphColor: "#3fd9a8", keywords: "command line shell prompt" },
  { id: "specimens", kind: "app", group: "desk", title: "Specimen Box", hint: "Bugs you have caught", glyph: "specimens", tile: "#5b3fd1", keywords: "bugs insects hunt game collection" },
  { id: "contact", kind: "app", group: "desk", mobileOnly: true, title: "Contact", hint: "Ways to reach me", glyph: "contact", tile: "#1f6f8b", keywords: "email message hire linkedin" },
  { id: "settings", kind: "app", group: "desk", mobileOnly: true, title: "Settings", hint: "Theme, wallpaper, bugs, sound", glyph: "settings", tile: "#55645d", keywords: "preferences options dark light" },

  { id: "calculator", kind: "app", group: "tools", title: "Calculator", hint: "Quick sums", glyph: "calculator", tile: "#14241f", glyphColor: "#3fd9a8", keywords: "math" },
  { id: "calendar", kind: "app", group: "tools", title: "Calendar", hint: "Browse dates", glyph: "calendar", tile: "#c2304a", keywords: "date month" },
  { id: "weather", kind: "app", group: "tools", title: "Weather", hint: "Local forecast", glyph: "weather", tile: "#2a8fd4", keywords: "forecast temperature" }
];

export const byId = Object.fromEntries(items.map((item) => [item.id, item]));

export function tileHTML(item) {
  const style = `--tile:${item.tile};${item.glyphColor ? `--glyph:${item.glyphColor};` : ""}`;
  const inner = item.image ? `<img src="${item.image}" alt="">` : svg(item.glyph);
  return `<span class="icon-tile" style="${style}" aria-hidden="true">${inner}</span>`;
}

// A desktop icon: a button for apps, a link for external pages.
export function iconHTML(item, index = 0) {
  const classes = `desktop-icon${item.mobileOnly ? " is-mobile-only" : ""}`;
  const body = `${tileHTML(item)}<span class="icon-label">${item.label ?? item.title}</span>`;
  if (item.kind === "link") {
    return `<a class="${classes}" style="--i:${index}" href="${item.href}" target="_blank" rel="noopener noreferrer" data-item="${item.id}" aria-label="${item.title} (opens in a new tab)">${body}</a>`;
  }
  return `<button class="${classes}" style="--i:${index}" type="button" data-open="${item.id}" data-item="${item.id}" aria-label="${item.title}">${body}</button>`;
}
