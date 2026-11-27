# HumpsOS: Humprey Cogay's desktop portfolio

A portfolio built as a small operating system you can play with. Plain HTML, CSS and
JavaScript: no dependencies, no build step, no third-party assets.

## What is in it

- **Windows** that grow from the icon you clicked, shrink back to the dock, snap to the
  screen edges, glide when thrown, resize from any edge, and remember where you left them.
- **Launcher and search**: press `/` or `Ctrl/Cmd+K`, or use the dock. Finds projects,
  apps, links and commands.
- **Project case studies** for AI Engineering, Text Classification, Precis, Speculo,
  Scapesaur (playable in its window) and Numero.
- **Quick look**: the 30-second version, also at `?view=plain`, printable.
- **Bug hunt**: one small insect at a time wanders the desktop and runs from the cursor.
  Catch all 12 for the Specimen Box. Some only appear after an action.
- **Terminal** with commands for opening apps, theme, wallpaper, weather and bugs. Tab
  completes; arrow keys recall history.
- **Wallpapers**: three quiet live versions of studies from the animation gallery (Orbit
  ring, which is the default, Mesh ribbon and Neural brain), a still grid for no motion,
  and a screensaver after two idle minutes.
- **Photos**, **Animations** gallery in a window, sticky notes, a right-click desktop
  menu, Settings, Contact, Calculator, Calendar and live Weather.
- **Light and dark themes** from one "beetle shell" palette, following the system setting
  until the visitor chooses.
- **Phone layout**: a home screen with apps that open as sheets and swipe down to close.
- Keyboard access throughout, reduced-motion support, and optional sounds (off by default).

## Keyboard

| Keys | Action |
|------|--------|
| `/` or `Ctrl/Cmd+K` | Open search |
| `Esc` | Close the focused window, menu or launcher |
| `Alt+Arrow` | Move the focused window |
| `Alt+Shift+Arrow` | Resize the focused window |
| ``Alt+` `` | Switch between open windows |
| `Tab`, then `Enter` on the bug | Catch it without a mouse |

## Run locally

```bash
python3 -m http.server 4173
```

Open <http://localhost:4173>. A local server is needed because the scripts are ES modules.
Each load plays one of three intros at random; add `?intro=lissajous`, `tracers` or
`orbits` to pick one.

## Deploy

Deploy the directory as it is to GitHub Pages, Vercel, Netlify, Cloudflare Pages or any
static host. Before each deploy, bump the cache-busting number shared by every file:

```bash
node tools/stamp-version.mjs
```

## Where things live

| Path | Contents |
|------|----------|
| `css/tokens.css` | Fonts and every colour, for both themes |
| `css/intro.css`, `desktop.css`, `windows.css`, `apps.css` | Startup, desktop surface, window chrome, app content |
| `js/registry.js` | The one list of apps, projects and links, with their icons |
| `js/projects.js` | Case-study text for each project |
| `js/bugs.js` | The insects, their notes, and the Specimen Box |
| `js/window-manager.js` | Window behaviour |
| `js/app.js` | Wires everything together |
| `fonts/` | Self-hosted fonts and their licences |
| `images/photos/` | Photographs used by Photos and the Specimen Box |

To add a project: add an entry to `js/registry.js` and `js/projects.js`, and a screenshot
to `images/projects/`.

## Data and privacy

Weather comes from the free Open-Meteo APIs and needs no key. Location is only requested
when a visitor presses "Use my location" in the Weather app. Theme, window positions,
notes, caught bugs and weather preferences are stored in the visitor's own browser.
