# Portfolio desktop: redesign plan

Goal: make the desktop portfolio more professional, more playful, and something
visitors want to keep poking at, with a new colour theme in light and dark.

Status: built and tested on 2026-11-28. Ticked boxes are done; unticked boxes are still
open, each with a note saying why. See "What is still open" at the end.

Effort key: S = under an hour, M = a few hours, L = a day or more.

---

## 1. Where the site is today

Based on a read of the code (`index.html`, `css/`, `js/`). I did not view it
rendered in a browser, so visual notes below come from the CSS, not screenshots.

What already works well and should be kept:

- No build step, no dependencies, plain ES modules.
- Real window manager: drag, resize from all edges, minimise, maximise, taskbar.
- Three random intro preludes, with skip, a hard timeout, and reduced-motion handling.
- Circular-reveal theme switch that follows the system setting until the visitor picks.
- Live weather, calendar, calculator, draggable icon groups that remember their spot.
- A full gallery of your own animation studies (`animations/`).

What holds it back:

| # | Finding | Where | Why it matters |
|---|---------|-------|----------------|
| 1 | Command Prompt has no launcher. Nothing in the HTML opens `command-line`, yet `whoami.txt` tells visitors to open it. | `index.html`, `js/app.js:15` | The most playful app is unreachable. |
| 2 | Terminal banner prints "Microsoft Windows … (c) Microsoft Corporation". | `js/desktop-apps.js` | Reads as a clone and uses someone else's name. |
| 3 | The look is "Windows 11-inspired" rather than yours. | Start menu, titlebar glyphs, README | A recruiter remembers a Windows copy, not you. |
| 4 | `Manrope` is declared but never loaded, so every visitor gets their system font. | `css/styles.css:9` | No typographic identity. |
| 5 | Dark mode is near-black (`#141414`) with one orange accent; light is white with teal. The two feel like different brands. | `css/styles.css:563` | Common default look, and inconsistent. |
| 6 | Project windows are a screenshot, three tags, and a link out. | `js/projects.js` | Nothing shows how you think or what you did. |
| 7 | The intro runs at least 5.4 s on every visit. | `js/app.js` (`INTRO_MIN`) | Fine once, a tax on return visits. |
| 8 | Windows appear and vanish with no motion tied to where they came from. No snapping, no keyboard shortcuts. | `js/window-manager.js` | The desktop works but does not feel alive. |
| 9 | The animation gallery leaves the desktop for a separate page. | `animations.html` link | Your best interactive work sits outside the main experience. |
| 10 | The wallpaper is a static grid and two blurred circles. | `.desktop`, `.ambient` | The biggest surface on screen does nothing. |
| 11 | Colours are hard-coded all over `styles.css` (about 60 distinct hex values), with dark overrides in a separate block. | `css/styles.css` | Any retheme is slow and error-prone. |
| 12 | Small things: "10 pinned" is hard-coded, `v11162026` looks like debug output, cache-busting `?v=` numbers are bumped by hand, each rule is on one very long line. | `index.html`, CSS | Polish and maintainability. |
| 13 | On phones the desktop is squeezed down; dragging and resizing are switched off. | `@media (max-width: 720px)` | Phone visitors get the least interactive version. |

---

## 2. Design direction

### The idea: your own OS, built around the things only you have

Three facts from `whoami.txt` drive the design, because nobody else's portfolio
has this combination:

1. You run data engineering and build with AI.
2. You shoot macro photographs of insects.
3. You already have a body of generative animation studies.

So: stop borrowing Windows. The desktop becomes **HumpsOS**, a small original
operating system with its own chrome, and the wallpaper becomes a living thing.

### The one bold move: bugs on the desktop

A single small insect, drawn in line art, sits somewhere on the wallpaper. Move
the cursor close and it scurries off. Click it and it is "caught" and pinned
into a **Specimen Box** app, where each catch reveals a short note: a real fact
about you, a project detail, or a debugging story.

It works because it means two things at once: the insects you photograph and
the bugs every engineer chases. It gives visitors a reason to stay ("3 of 12
caught"), and it is quiet enough not to bother a recruiter who just wants the
projects. Everything else in the design stays calm so this stands out.

### Colour: "beetle shell"

Both themes share one family of hues taken from a jewel beetle: deep green ink,
a green accent, a violet second accent, and a pollen yellow used only for
signals (catches, notifications, focus). Light and dark become the same brand
at different times of day.

| Role | Light ("daylight") | Dark ("moth light") |
|------|--------------------|---------------------|
| Desktop base | `#F1F5F0` lichen | `#0E1A1C` night teal |
| Window surface | `#FFFFFF` | `#16272A` |
| Text | `#14241F` moss ink | `#E6EFEA` |
| Secondary text | `#5C6B64` | `#8FA39D` |
| Accent (links, active, focus) | `#087F6A` beetle green | `#3FD9A8` |
| Second accent (selection, highlights) | `#5B3FD1` elytra violet | `#A990FF` |
| Signal (catches, badges) | `#F2B705` pollen | `#FFCF4A` |

Notes:

- `#087F6A` is your current light accent and favicon colour, so the brand carries over.
- Dark mode drops the orange. The dark base is a tinted teal, not grey-black.
- Per-project accent colours stay, but only inside each project's own window.
- Every text and background pair must be checked for 4.5:1 contrast before shipping (see phase 1).

### Type

Self-hosted `woff2` files, so the "no third-party assets" rule in the README still holds.

- **Bricolage Grotesque** (variable, open licence) for the name, window titles, and headings. It has weight and width axes, so the big "Humprey Cogay" heading can respond to the cursor: letters near the pointer get heavier and wider.
- **Atkinson Hyperlegible Next** for all interface and body text.
- A monospace face (**Commit Mono**) only inside the terminal.

Confirm each font's licence and axes when downloading; swap in a similar face if one does not fit.

### Layout

Desktop keeps its current structure. Changes: the taskbar becomes a floating
dock, a search field sits in it, and the wallpaper is an active layer.

```
+--------------------------------------------------------------+
|  Humprey                                   [ date ] [weather]|
|  Cogay.            (name reacts to cursor)                   |
|  one-line intro                                              |
|                                                    . <- bug  |
|  [Projects folder]        +---------------------+            |
|   o  o  o  o              | window              |            |
|   o  o  o                 |                     |            |
|  [Across the web]         +---------------------+            |
|   o  o  o  o                                    [sticky note]|
|                                                              |
|      ( H )  [ Search or type a command ]  apps..  (sun) 9:41 |
+--------------------------------------------------------------+
```

Phone gets its own layout in phase 5: a home screen of app icons, with apps
opening as full-height sheets you swipe down to close.

### Principles

1. Original chrome. Nothing should be recognisable as Windows or macOS.
2. One loud thing (the bugs); everything else is quiet.
3. Motion answers an action. Windows grow from the icon that was clicked and shrink back to the dock. Nothing loops for decoration except the wallpaper, and that pauses when the tab is hidden.
4. A visitor in a hurry can get the facts in 30 seconds without playing.
5. Stay dependency-free and build-free.

### What I changed after reviewing this against the brief

- First draft had a dark theme of near-black with one bright accent. That is what the site already has and what most portfolios have, so it became the tinted teal base with two accents.
- First draft made the play layer a set of mini-games. Games are fun but say nothing about you; the bug hunt replaced them because it comes from your photography and your job.

---

## 3. Phased checklist

Each phase leaves the site shippable. Do them in order; phases 3 and 4 can swap.

### Phase 0: fixes and foundations (S to M)

- [x] Add a Command Prompt launcher: desktop icon, Start menu entry, dock shortcut.
- [x] Replace the Microsoft banner with a HumpsOS banner (`js/desktop-apps.js`).
- [x] Rename the prompt from `C:\Users\Humprey\Portfolio>` to something of your own, such as `humprey@humpsos ~ %`.
- [x] Compute the "pinned" count from the DOM, or remove it.
- [x] Replace `v11162026` with a readable build date, or move it into an About dialog.
- [x] Intro: one of the three preludes plays at random on every load (the short version for returning visitors was built, then removed at your request). Only `?view=plain` skips it.
- [x] Move every colour in `css/styles.css` to custom properties in one `:root` block and one `[data-theme="dark"]` block. No hex values outside those blocks except per-project accents.
- [x] Reformat `css/styles.css` to one declaration per line and split it: `tokens.css`, `desktop.css`, `windows.css`, `apps.css`, `intro.css`.
- [x] Replace hand-bumped `?v=` numbers with a single version constant, or a tiny script that stamps them.
- [x] Update `README.md` to match.

### Phase 1: identity (M)

- [x] Download and self-host the three fonts under `fonts/`, with `font-display: swap` and preload for the display face.
- [x] Apply the beetle-shell tokens to both themes.
- [x] Check contrast for every text and background pair in both themes; adjust tokens until all pass 4.5:1 (3:1 for large text and icons).
- [x] Update `THEME_COLORS` in `js/theme.js`, the `theme-color` meta tag, and the theme-wave fallback colours in `css/theme.css`.
- [x] Redraw window chrome: own title bar, own control buttons (drawn SVG, not `―  □  ×` characters), consistent radius scale (small for controls, medium for windows).
- [x] Turn the taskbar into a floating dock with the HC mark, running apps, theme toggle, clock.
- [x] Redesign the Start menu as a launcher that does not copy the Windows 11 layout.
- [x] Redraw the icon set in one style (same stroke weight, same corner radius, same grid).
- [x] Restyle the three intro preludes to the new palette; remove the sepia filter hack used for dark mode.
- [x] New favicon and `images/social-preview.png` in the new palette.
- [x] Remove the uppercase "PORTFOLIO / 2026" label above the name, or replace it with something that carries information (for example your current role).

### Phase 2: make the desktop feel alive (M to L)

Windows (`js/window-manager.js`):

- [x] Open animation that grows from the clicked icon; close and minimise animations that shrink to the dock button.
- [x] Snap to left half, right half, and full screen when dragged to an edge, with a preview outline.
- [x] Throw inertia: a window released mid-drag glides a short distance and settles.
- [x] Remember each window's size and position in `localStorage`; restore open windows on return.
- [x] Keyboard: `Esc` closes the focused window, `Alt+Tab`-style cycling with a visible switcher, arrow-key move and resize for keyboard users.
- [x] Unfocused windows dim slightly so the active one is obvious.

Desktop:

- [x] Search field in the dock (`/` or `Ctrl/Cmd+K`): type to find projects, apps, links, and commands.
- [x] Right-click (long-press on touch) menu on the desktop: change wallpaper, tidy icons, new sticky note, switch theme.
- [x] Loose desktop icons drag one by one; the two icon groups move as blocks; rubber-band selection (Enter opens the selection).
- [x] Sticky notes: add, type, drag, delete; saved locally. Ship one pre-written note that says where to start.
- [x] Name heading responds to the cursor through the variable font axes (pointer devices only, off under reduced motion).
- [x] Small toast notifications for events ("Weather updated", "Bug caught").

Wallpaper:

- [x] Wallpaper picker in a Settings app: a still grid, plus three live ones based on your gallery (Orbit ring is the default for new visitors): Orbit ring (Orbit Breach without the attacks), Mesh ribbon (a new, lighter waving mesh) and Neural brain (the wiremesh brain, drawn faint). None reacts to the mouse.
- [x] Wallpapers follow the theme, cap at 30 frames per second, and pause when the tab is hidden or a window is maximised. They no longer react to the pointer, at your request.
- [x] Idle for two minutes starts a screensaver using the same studies; any input dismisses it.

### Phase 3: professional content (M, needs your input)

- [x] Rewrite each project window as a short case study, using facts from the live sites and repositories. Speculo's page could not be read in full, so its text is thinner and worth a look.
- [x] Add a "Quick look" view for visitors in a hurry: one window (also reachable at `?view=plain`) with role, three strongest projects, skills, and contact. Linked from the pre-written sticky note.
- [ ] Add a Resume app with a downloadable PDF. Not built: needs your PDF. Quick look is printable in the meantime.
- [x] Add a Contact app with LinkedIn, Substack, blog and Instagram, each with a copy-link button.
- [ ] Add your email address and location to Contact. Not added: neither is public on your sites.
- [x] Open the animation gallery inside a window (iframe of `animations.html`) instead of navigating away. Keep the standalone page working.
- [x] Add a Photos app: 12 photos taken from your public Instagram at 640 px.
- [ ] Replace them with original files at higher resolution, and confirm the subject names (identified by eye).
- [x] Add structured data (`Person` JSON-LD) and a new social preview image.
- [ ] Check the link preview with a validator after deploying.
- [x] Rewrite `whoami.txt` so the first two lines say who you are and what you want visitors to do next.

### Phase 4: the play layer (M to L)

Bug hunt:

- [x] Draw 12 insects as small SVGs. Seven match subjects in your photos and link to them.
- [x] One bug on the desktop at a time. It idles, flees the cursor, and hides behind windows and icons.
- [x] Click to catch: short pin animation, toast, counter in the dock.
- [x] Specimen Box app: grid of caught and still-hidden specimens; each caught card shows the note and, where you have one, your real photograph of that insect.
- [x] Some bugs appear only after an action: opening the terminal, switching to dark mode (a moth), visiting at night, finding a hidden command.
- [x] Progress saved locally; a reset option in Settings; a switch to turn bugs off.
- [x] Keyboard path: `catch` command in the terminal and a focusable bug, so the game is not pointer-only.

Terminal (`js/desktop-apps.js`):

- [x] New commands: `ls`, `open <app>`, `cat whoami.txt`, `theme light|dark`, `wallpaper <name>`, `weather <city>`, `neofetch`-style system card, `history`, `bugs`.
- [x] Tab completion, up and down arrow history, clickable results.
- [x] A few harmless surprises (`sudo`, `rm -rf /`, `make coffee`).

Extras, only if the above lands well:

- [x] Play Scapesaur inside its window.
- [x] Optional interface sounds, off by default, toggle in Settings.
- [x] Shareable result: a "Copy result" button once all 12 are caught (text, not an image card).

### Phase 5: phone experience (L)

- [x] Replace the squeezed desktop with a phone home screen: icon grid, dock of four, status bar with time and theme toggle.
- [x] Apps open as full-height sheets; swipe down or tap the handle to close; an app switcher for open sheets.
- [x] Bug hunt works by tap; wallpaper responds to touch.
- [ ] Wallpaper responding to device tilt. Not built.
- [x] Touch targets at least 44 px; no hover-only affordances.
- [x] Tested at 360, 390 and 430 px wide in portrait. A phone held sideways gets a compact desktop, not the phone layout.

### Phase 6: quality pass before shipping (M)

- [x] Reduced motion: every new animation has a still or instant alternative.
- [x] Keyboard only: reach, operate, and close everything; visible focus ring in both themes.
- [x] Screen reader support in the markup: windows are labelled dialogs, toasts use a polite live region, the bug is a labelled button.
- [ ] Test with a real screen reader (VoiceOver, NVDA). Not done.
- [ ] Performance on a mid-range phone. Not measured. On a desktop Chromium the page held 60 frames per second with the wallpaper running.
- [ ] Browser check in Safari, Firefox, iOS Safari and Android Chrome. Only Chromium was tested (desktop and phone emulation).
- [x] Works with `localStorage` blocked and with the weather API failing.
- [x] Final copy read-through: sentence case, plain verbs, no placeholder text.

---

## 4. Suggested order and size

| Step | Phase | Size | Visible result |
|------|-------|------|----------------|
| 1 | 0 | S to M | Terminal reachable, faster return visits, clean tokens |
| 2 | 1 | M | New colours, fonts, chrome in both themes |
| 3 | 2 | M to L | Windows and wallpaper feel alive |
| 4 | 4 (bug hunt, terminal) | M to L | The hook that keeps people playing |
| 5 | 3 | M | Case studies, quick look, resume, contact |
| 6 | 5 | L | Proper phone version |
| 7 | 6 | M | Checked and ready to ship |

If time is short, steps 1, 2, and the bug hunt alone change how the site is remembered.

---

## 5. Decisions needed from you

| Decision | My recommendation |
|----------|-------------------|
| Bugs on the desktop as the signature idea? | Yes. If it feels off-brand, the fallback is the live wallpaper studies as the main hook. |
| Name for the OS | "HumpsOS", keeping "MangHumps" as the brand mark. |
| Beetle-shell palette | Use as proposed, tune after seeing it on screen. |
| Keep the build-free setup | Yes. Nothing in this plan needs a bundler. |
| Phone layout rewrite | Do it, but last. |

Things only you can supply:

- Two to four sentences per project on the problem, your part, and the result.
- Resume PDF and the email address you want public.
- 8 to 12 macro photographs, and which insects they show.

---

## 6. What is still open

Needs something from you:

- Resume PDF, for a Resume app.
- A public email address and location, if you want them in Contact.
- Original photo files, and a check of the subject names in `js/apps-content.js` and `js/bugs.js`.
- A read of the six case studies in `js/projects.js`, Speculo especially.

Needs a device or tool that was not available here:

- Safari, Firefox and real phones.
- A screen reader pass.
- Performance on a mid-range phone.
- A link-preview validator after deploying.

Known limits:

- Icons inside the two groups move with their group, not one by one.
- A phone held sideways shows a compact desktop rather than the phone home screen.
- Twice during roughly 60 automated test loads the page did not finish starting. It could not be reproduced in 18 further tries and no error was captured, so the cause is unknown. `index.html` now shows a "reload" message after 10 seconds if the scripts never start.
- Changes from the plan: the accent is `#07755F`, slightly darker than `#087F6A`, so text passes 4.5:1 on the desktop background. The name reacts to the cursor through font weight only, not width.
