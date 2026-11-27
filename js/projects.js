// Project case studies. Facts come from the live sites and their repositories.
const shot = (name) => new URL(`../images/projects/${name}`, import.meta.url).href;

export const projects = {
  "ai-engineering": {
    title: "AI Engineering: Building with LLMs",
    accent: "#087f6a",
    name: "AI Engineering: Building with LLMs",
    subtitle: "A hands-on course that goes from a first LLM API call to production-style agents.",
    screenshot: shot("ai-engineering.png"),
    url: "https://humpreycogay.github.io/AiEngineering101/",
    action: "Start the course",
    facts: [["49", "lectures"], ["10", "modules"], ["About 55", "hours"]],
    problem: "Most LLM tutorials stop at a demo. This course is for people who are comfortable in a terminal and want to build and run real applications. It needs only a little Python to start.",
    built: [
      "A lecture site in plain HTML, CSS and JavaScript that works offline",
      "An exercise folder for every lecture with a starter, a solution, a stretch task and an automated check",
      "A quiz at the end of each lecture; checks run offline against fake models or live against a real one",
      "Covers streaming, structured output, tool calling, RAG, LangGraph agents, MCP, memory, guardrails, evaluation and running in production"
    ],
    stack: ["Python", "uv", "OpenAI SDK", "LangChain", "LangGraph", "Chroma", "MCP", "Streamlit", "Ollama", "GitHub Actions"]
  },
  classification: {
    title: "Text Classification: Benchmark and Guide",
    accent: "#b4520c",
    name: "Text Classification Benchmark and Guide",
    subtitle: "44 text classifiers compared on the same news and banking data, with guides to run, train and fine-tune them.",
    screenshot: shot("classification.png"),
    url: "https://humpreycogay.github.io/Classification/",
    action: "Explore the benchmark",
    facts: [["44", "classifiers"], ["2", "test sets"], ["95%", "best accuracy on AG News"]],
    problem: "Which text classifier should you actually use? This benchmark runs many of them on the same two test sets, AG News and Banking77, and explains what each one needs and how to call it from Python.",
    built: [
      "A 12-section guide covering zero-shot models, classical baselines, models trained from scratch and fine-tuned encoders",
      "Report pages with accuracy, 95% confidence intervals, latency, memory and a speed against accuracy chart",
      "A finding worth knowing: TF-IDF with a linear SVM scored 94% on AG News, one point behind the best fine-tuned model",
      "Time per article ranged from 23 microseconds to 4.9 seconds across the models"
    ],
    stack: ["Python", "PyTorch", "MLX", "scikit-learn", "Ollama", "llama.cpp"]
  },
  precis: {
    title: "Precis: Daily Tech Brief",
    accent: "#8a5d0a",
    name: "Precis",
    subtitle: "Today's AI and cybersecurity news, ranked, tagged and summarised in one daily edition.",
    screenshot: shot("precis.png"),
    url: "https://precisnews.vercel.app/",
    action: "Read today's brief",
    facts: [["About 120", "sources"], ["Daily", "edition"]],
    problem: "Keeping up with AI and security news means checking dozens of sites. Precis reads about 120 sources and turns them into one edition a day. Every story links to the original.",
    built: [
      "A short digest grouped by theme",
      "A trending view of the companies, products and vulnerabilities that the most sources are writing about",
      "A searchable threat feed of new CVEs, exploits and advisories, with severity and affected products",
      "Filters by topic, source and tag, plus rising tags over 24 hours, 7 days and 30 days"
    ],
    stack: ["React", "Vite", "Node", "Express", "PostgreSQL", "Supabase", "Vercel"]
  },
  speculo: {
    title: "Speculo: Text Workbench",
    accent: "#6d4bc3",
    name: "Speculo",
    subtitle: "A private Markdown editor with built-in text and developer tools.",
    screenshot: shot("speculo.png"),
    url: "https://speculo.vercel.app/",
    action: "Open Speculo",
    facts: [["250+", "tools"], ["In the browser", "where your text is processed"]],
    problem: "Pasting text into an online converter means handing it to someone else's server. Speculo keeps the editor and the tools in one place, and transformations run locally in your browser.",
    built: [
      "A Markdown editor with developer text and data tools built in",
      "Tools grouped by job, such as validating, formatting, tables and structured data",
      "Installs as an app and opens in its own window"
    ],
    stack: []
  },
  scapesaur: {
    title: "Scapesaur: Dino Runner",
    accent: "#397a35",
    name: "Scapesaur",
    subtitle: "A colourful dinosaur runner with bosses, costumes and two-player races.",
    screenshot: shot("scapesaur.png"),
    url: "https://scapesaur.vercel.app/",
    action: "Play Scapesaur",
    playable: true,
    facts: [["4", "game modes"], ["3", "difficulty levels"], ["1 button", "is enough to play"]],
    problem: "A browser game that anyone can pick up, on a keyboard or a phone: jump, duck and outrun the boss.",
    built: [
      "Adventure worlds with a boss in each, plus endless run, boss rush and Grand Prix",
      "Stars, a sticker book, unlockable costumes, and save codes that carry your progress",
      "Two players on one device: take turns, or race on a split screen",
      "Accessibility options including one-button mode, gentle mode, less movement and left-hand controls"
    ],
    stack: ["JavaScript", "Canvas 2D", "Service worker", "Vercel"]
  },
  numero: {
    title: "Numero: Instant Analytics",
    accent: "#2a78d6",
    name: "Numero",
    subtitle: "Drop in a CSV, JSON or Excel file and get a dashboard. Your data stays on your device.",
    screenshot: shot("numero.png?v=52"),
    url: "https://humpreycogay.github.io/numero/",
    action: "Open Numero",
    facts: [["15", "chart types"], ["1M rows", "imported in about 3 seconds"]],
    problem: "A first look at a spreadsheet usually means uploading it somewhere or opening a heavy BI tool. Numero builds the dashboard in the browser, so nothing is uploaded.",
    built: [
      "Imports CSV, JSON, Excel and more, or a pasted link, and lists what it assumed about the data",
      "Suggests KPIs, trends, rankings, distributions, maps and heatmaps, with cross-filtering and drill-down",
      "Forecasts, anomaly flags, pivot tables, and questions in plain language answered by a local parser rather than an AI service",
      "Exports to PNG, PDF, CSV and Excel"
    ],
    stack: ["React", "TypeScript", "Vite", "Tailwind", "ECharts", "Web Workers", "IndexedDB", "Playwright"]
  },
  photokamo: {
    title: "PhotoKamo: Camera and Film Looks",
    accent: "#1f8f86",
    name: "PhotoKamo",
    subtitle: "A private photo editor in the browser for film looks, adjustments, frames and collages.",
    screenshot: shot("photokamo.png"),
    url: "https://humpreycogay.github.io/photokamo/",
    action: "Open PhotoKamo",
    facts: [["81", "film looks"], ["17", "basic looks"], ["Up to 9", "photos in a collage"]],
    problem: "Giving a photo a film look usually means installing an app or uploading it to a service. PhotoKamo does the editing in the browser: no account, no backend, and no image leaves your device.",
    built: [
      "Kamo, my own film engine: 20 calibrated colour stocks, lab and cinema pairings, push and pull, plus black and white, instant and creative looks",
      "Manual adjustments for light, colour and character, with crop, straighten, rotate and ten aspect ratios",
      "Print frames drawn into the exported image, and collages, contact sheets and scrapbook layouts",
      "Several photos at once with per-photo undo, hold to compare, saved looks, and export to JPEG, PNG or WebP"
    ],
    stack: ["JavaScript", "ES modules", "Web Workers", "No dependencies", "GitHub Pages"]
  }
};

export function projectMarkup(project) {
  const domain = new URL(project.url).hostname.replace(/^www\./, "");
  const facts = project.facts.map(([value, label]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("");
  const built = project.built.map((line) => `<li>${line}</li>`).join("");
  const stack = project.stack.length
    ? `<h4>Built with</h4><ul class="tags">${project.stack.map((name) => `<li class="tag">${name}</li>`).join("")}</ul>`
    : "";
  return `
    <article class="project" style="--project-accent:${project.accent}">
      <div class="project-copy">
        <header class="project-heading">
          <h3>${project.name}</h3>
          <p>${project.subtitle}</p>
        </header>
        <div class="project-actions">
          ${project.playable ? `<button class="button" type="button" data-play="${project.url}">Play in this window</button>` : ""}
          <a class="button button-primary" href="${project.url}" target="_blank" rel="noopener noreferrer">${project.action}</a>
        </div>
      </div>
      <dl class="project-facts">${facts}</dl>
      <div class="project-body">
        <div class="project-story">
          <h4>The problem</h4>
          <p>${project.problem}</p>
          <h4>What I built</h4>
          <ul>${built}</ul>
          ${stack}
        </div>
        <a class="project-screenshot" href="${project.url}" target="_blank" rel="noopener noreferrer" aria-label="Open ${project.name} in a new tab">
          <span class="project-browser-bar" aria-hidden="true">
            <span class="project-browser-controls"><i></i><i></i><i></i></span>
            <span class="project-browser-address">${domain}</span>
          </span>
          <span class="project-image-wrap">
            <img src="${project.screenshot}" alt="Screenshot of ${project.name}" width="1440" height="900" loading="lazy">
          </span>
        </a>
      </div>
    </article>`;
}

// Projects that can run inside their own window (the game) swap the screenshot for the live page.
export function initProject(root) {
  root.addEventListener("click", (event) => {
    const button = event.target.closest("[data-play]");
    if (!button) return;
    const frame = document.createElement("iframe");
    frame.className = "project-play";
    frame.src = button.dataset.play;
    frame.title = "Scapesaur, playable";
    frame.allow = "fullscreen; gamepad";
    root.querySelector(".project-screenshot").replaceWith(frame);
    root.querySelector(".project-body").classList.add("is-playing");
    button.remove();
    frame.addEventListener("load", () => frame.focus(), { once: true });
    frame.scrollIntoView({ block: "nearest" });
  });
}
