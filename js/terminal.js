// HumpsOS terminal. Commands can open apps, change the theme and wallpaper, check the
// weather and catch bugs. Tab completes, the arrow keys walk through history.
import { items, byId } from "./registry.js?v=53";
import { wallpapers } from "./wallpaper.js?v=53";
import { weatherConditions } from "./weather.js?v=53";

const PROMPT = "humprey@humpsos ~ %";

export function terminalMarkup() {
  return `
    <div class="terminal-app" aria-label="Terminal">
      <div class="terminal-output">
        <div class="terminal-banner">
          <p><strong>HumpsOS</strong> terminal</p>
          <p>Type <span class="terminal-signal">help</span> to see what you can do. Tab completes a command.</p>
        </div>
        <div class="terminal-history" aria-live="polite"></div>
        <form class="terminal-prompt">
          <label for="terminal-input">${PROMPT}</label>
          <input id="terminal-input" name="command" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Enter a command">
        </form>
      </div>
    </div>`;
}

export function initTerminal(root, windowElement, os) {
  const history = root.querySelector(".terminal-history");
  const form = root.querySelector(".terminal-prompt");
  const input = root.querySelector("input");
  const output = root.querySelector(".terminal-output");
  const past = [];
  let cursor = 0;

  const apps = items.filter((item) => item.kind === "app");
  const projects = apps.filter((item) => item.group === "projects");
  const el = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node; };
  const line = (block, text, className = "") => { block.append(el("p", className, text)); };
  const links = (block, list) => {
    const wrap = el("div", "terminal-links");
    list.forEach((item) => {
      const button = el("button");
      button.type = "button";
      if (item.kind === "link") button.addEventListener("click", () => window.open(item.href, "_blank", "noopener"));
      else button.dataset.open = item.id;
      button.append(el("strong", "", item.id), el("span", "", item.hint));
      wrap.append(button);
    });
    block.append(wrap);
  };
  const findItem = (name) => {
    const key = name.replace(/\.txt$/, "").toLowerCase();
    return byId[key] ?? items.find((item) => item.title.toLowerCase() === name.toLowerCase() || item.title.toLowerCase().startsWith(key))
      ?? (key === "whoami" ? byId.about : null);
  };

  const commands = {
    help: {
      about: "List the commands",
      run(block) {
        const list = el("dl", "terminal-list");
        Object.entries(commands).filter(([, command]) => command.about).forEach(([name, command]) => {
          list.append(el("dt", "", command.usage ?? name), el("dd", "", command.about));
        });
        block.append(list);
      }
    },
    ls: { about: "List everything on this machine", run(block) { links(block, items); } },
    projects: { about: "List my projects", run(block) { links(block, projects); } },
    open: {
      usage: "open <name>", about: "Open an app, project or link",
      run(block, args) {
        const item = args[0] && findItem(args.join(" "));
        if (!item) { line(block, args[0] ? `Nothing here is called “${args.join(" ")}”. Type ls to see the names.` : "Open what? Try: open numero"); return; }
        line(block, `Opening ${item.title}.`);
        if (item.kind === "link") window.open(item.href, "_blank", "noopener"); else os.open(item.id);
      }
    },
    cat: {
      usage: "cat whoami.txt", about: "Read a file",
      run(block, args) {
        if (!/^whoami(\.txt)?$/i.test(args[0] ?? "")) { line(block, "The only file here is whoami.txt."); return; }
        line(block, "Humprey Cogay. Data engineering manager and AI builder.");
        line(block, "I lead a team that runs enterprise data platforms. Outside work I build tools with LLMs, write, and photograph insects.", "terminal-dim");
        line(block, "Opening the full file.");
        os.open("about");
      }
    },
    whoami: { about: "Who is this?", run(block) { line(block, "A visitor, and a welcome one. Type cat whoami.txt to read about me instead."); } },
    contact: {
      about: "Ways to reach me",
      run(block) { links(block, items.filter((item) => item.kind === "link")); os.open("contact"); }
    },
    theme: {
      usage: "theme light|dark|system", about: "Change the colour theme",
      run(block, args) {
        const choice = (args[0] ?? "").toLowerCase();
        if (!["light", "dark", "system"].includes(choice)) { line(block, `Theme is ${document.documentElement.dataset.theme}. Try: theme dark`); return; }
        os.setTheme(choice);
        line(block, choice === "system" ? "Theme now follows your system setting." : `Theme set to ${choice}.`);
      }
    },
    wallpaper: {
      usage: "wallpaper <name>", about: `Change the wallpaper (${wallpapers.map((item) => item.id).join(", ")})`,
      run(block, args) {
        if (!args[0]) { line(block, `Wallpaper is ${os.wallpaper.current}. Options: ${wallpapers.map((item) => item.id).join(", ")}.`); return; }
        line(block, os.wallpaper.set(args[0].toLowerCase()) ? `Wallpaper set to ${args[0].toLowerCase()}.` : `No wallpaper called “${args[0]}”. Options: ${wallpapers.map((item) => item.id).join(", ")}.`);
      }
    },
    weather: {
      usage: "weather <city>", about: "Current weather for a city",
      async run(block, args) {
        const query = args.join(" ") || "Manila";
        const status = el("p", "terminal-dim", `Looking up ${query}…`);
        block.append(status);
        try {
          const place = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`, { signal: AbortSignal.timeout(10000) })).json();
          const found = place.results?.[0];
          if (!found) { status.textContent = `No city found for “${query}”. Check the spelling and try again.`; return; }
          const params = new URLSearchParams({ latitude: found.latitude, longitude: found.longitude, current: "temperature_2m,weather_code,wind_speed_10m", timezone: "auto" });
          const data = await (await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal: AbortSignal.timeout(10000) })).json();
          const [label, icon] = weatherConditions[data.current.weather_code] ?? ["Current conditions", ""];
          status.className = "";
          status.textContent = `${found.name}${found.country_code ? `, ${found.country_code}` : ""}: ${Math.round(data.current.temperature_2m)}°C, ${label.toLowerCase()} ${icon} Wind ${Math.round(data.current.wind_speed_10m)} km/h.`;
        } catch {
          status.textContent = "The weather service did not answer. Check your connection and try again.";
        }
        scrollToPrompt();
      }
    },
    bugs: {
      about: "Bug hunt progress",
      run(block) {
        const { count, total } = os.bugs.summary();
        const now = os.bugs.current();
        line(block, `${count} of ${total} caught.`);
        line(block, !os.bugs.enabled ? "Bugs are switched off in Settings." : now ? "Something is crawling on the desktop right now. Type catch." : count === total ? "The desktop is clean." : "Nothing in sight. Give it a moment.", "terminal-dim");
      }
    },
    catch: {
      about: "Catch the bug on the desktop",
      run(block) {
        const caught = os.bugs.catchCurrent();
        line(block, caught ? `Caught the ${caught.name.toLowerCase()}.` : "Nothing to catch right now. Watch the desktop and try again.", caught ? "terminal-signal" : "");
      }
    },
    neofetch: {
      about: "System card",
      run(block) {
        const { count, total } = os.bugs.summary();
        const card = el("div", "neofetch");
        const logo = el("pre", "", " _   _  ____\n| | | |/ ___|\n| |_| | |\n|  _  | |___\n|_| |_|\\____|");
        const info = el("pre");
        [["os", "HumpsOS (build-free, dependency-free)"], ["host", "Humprey Cogay"], ["role", "Data engineering manager, AI builder"], ["shell", "vanilla JavaScript"],
          ["theme", `beetle shell (${document.documentElement.dataset.theme})`], ["wallpaper", os.wallpaper.current], ["apps", String(apps.length)], ["bugs", `${count}/${total} caught`]]
          .forEach(([key, value]) => { const row = el("span", "", `${value}\n`); row.prepend(el("span", "terminal-violet", `${key.padEnd(10)}`)); info.append(row); });
        card.append(logo, info);
        block.append(card);
      }
    },
    history: { about: "Commands you have typed", run(block) { line(block, past.length ? past.map((entry, index) => `${String(index + 1).padStart(3)}  ${entry}`).join("\n") : "Nothing yet."); } },
    date: { run(block) { line(block, new Date().toString()); } },
    echo: { run(block, args) { line(block, args.join(" ")); } },
    clear: { about: "Clear the screen", run() { history.replaceChildren(); root.querySelector(".terminal-banner").hidden = true; } },
    exit: { about: "Close the terminal", run() { os.close("terminal"); } },
    // Small surprises. They are not listed in help.
    sudo: { run(block) { line(block, "Nice try. You already have all the permissions a visitor needs."); } },
    rm: { run(block, args) { line(block, args.join(" ").includes("-rf") ? "Deleting everything… only joking. The projects are safe." : "Nothing was removed."); } },
    make: { run(block, args) { line(block, args[0] === "coffee" ? "No coffee target here. I run on it, though." : `No rule to make “${args.join(" ")}”.`); } },
    sugar: {
      run(block) {
        const released = os.bugs.release("ant", "sugar");
        line(block, released ? "You spill a little sugar. Something on the desktop has noticed." : os.bugs.summary().caught.ant ? "The sugar is gone, and so is the ant." : "You spill a little sugar. Check the desktop in a moment.", "terminal-signal");
      }
    }
  };
  commands.about = { run: (block) => commands.cat.run(block, ["whoami.txt"]) };

  function scrollToPrompt() { requestAnimationFrame(() => { output.scrollTop = output.scrollHeight; }); }

  function run(raw) {
    const value = raw.trim();
    if (!value) return;
    past.push(value);
    cursor = past.length;
    const [name, ...args] = value.split(/\s+/);
    const command = commands[name.toLowerCase()];
    if (name.toLowerCase() === "clear") { command.run(); scrollToPrompt(); return; }
    const block = el("section", "terminal-result");
    const echo = el("p", "terminal-command");
    echo.append(el("b", "", `${PROMPT} `), value);
    block.append(echo);
    history.append(block);
    if (command) command.run(block, args);
    else line(block, `Unknown command: ${name}. Type help to see the list.`);
    scrollToPrompt();
  }

  function complete() {
    const parts = input.value.split(/\s+/);
    const pool = parts.length === 1
      ? Object.keys(commands).filter((name) => commands[name].about)
      : parts[0] === "open" ? items.map((item) => item.id) : parts[0] === "wallpaper" ? wallpapers.map((item) => item.id) : parts[0] === "theme" ? ["light", "dark", "system"] : parts[0] === "cat" ? ["whoami.txt"] : [];
    const stem = parts.at(-1).toLowerCase();
    const matches = pool.filter((name) => name.startsWith(stem));
    if (matches.length === 1) { parts[parts.length - 1] = matches[0]; input.value = `${parts.join(" ")} `; }
    else if (matches.length > 1) {
      const block = el("section", "terminal-result");
      line(block, matches.join("   "), "terminal-dim");
      history.append(block);
      scrollToPrompt();
    }
  }

  form.addEventListener("submit", (event) => { event.preventDefault(); run(input.value); input.value = ""; input.focus(); });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Tab" && input.value.trim()) { event.preventDefault(); complete(); }
    else if (event.key === "ArrowUp" && past.length) { event.preventDefault(); cursor = Math.max(0, cursor - 1); input.value = past[cursor]; }
    else if (event.key === "ArrowDown" && past.length) { event.preventDefault(); cursor = Math.min(past.length, cursor + 1); input.value = past[cursor] ?? ""; }
  });
  windowElement.addEventListener("click", (event) => { if (!event.target.closest("button, input, a") && !getSelection().toString()) input.focus({ preventScroll: true }); });
  windowElement.addEventListener("focus", () => input.focus({ preventScroll: true }));
  requestAnimationFrame(() => requestAnimationFrame(() => input.focus({ preventScroll: true })));
}
