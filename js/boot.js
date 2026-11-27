// Startup sequence. Every load plays a randomly chosen line prelude, then the name, then the
// name flies to the desktop heading. `?intro=<id>` picks a specific prelude. Only
// `?view=plain` (the Quick look link) uses the short version.
import { store } from "./store.js?v=52";

const INTRO_MIN = 5450; // long enough for a prelude and the name sequence to play once
const INTRO_MAX = 7000; // never wait much longer than this for assets
const QUICK = 650;
const statusSteps = [[0, "Starting up"], [.25, "Loading projects"], [.55, "Preparing workspace"], [.85, "Almost there"], [1, "Ready"]];

export function runBoot({ onReady }) {
  const startup = document.querySelector("#startup");
  const desktop = document.querySelector("#desktop");
  const skipIntro = document.querySelector("#startup-skip");
  const introStatus = startup.querySelector(".startup-status");
  const introName = document.querySelector("#startup-name");
  const introCount = document.querySelector("#startup-count");
  const introProgress = document.querySelector("#startup-progress");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const params = new URLSearchParams(location.search);
  // Every load plays one of the three preludes. Only the plain Quick look link skips it.
  const quick = !params.has("intro") && params.get("view") === "plain";

  // Loaded dynamically so a broken prelude can never block the desktop.
  const introModule = quick ? Promise.resolve(null) : import("./intros.js?v=52").catch((error) => {
    console.error("Intro prelude failed to load; continuing without it.", error);
    return null;
  });
  let introTimer; let introDeadline; let introFrame; let revealTimer;
  let stopIntroLines = () => {};
  let pageLoaded = document.readyState === "complete";
  window.addEventListener("load", () => { pageLoaded = true; }, { once: true });

  function setIntroProgress(value) {
    value = Math.min(Math.max(value, 0), 1);
    const percent = Math.round(value * 100);
    startup.style.setProperty("--p", value.toFixed(4));
    if (introCount.textContent !== String(percent)) {
      introCount.textContent = percent;
      introProgress.setAttribute("aria-valuenow", percent);
    }
    const status = statusSteps.findLast(([at]) => value >= at)[1];
    if (introStatus.textContent !== status) introStatus.textContent = status;
  }

  function revealName() {
    clearTimeout(revealTimer);
    startup.classList.add("is-revealed");
  }

  function startIntro() {
    startup.classList.add("is-running");
    // Always release the desktop even if an animation frame, asset, or optional module stalls.
    introDeadline = setTimeout(finishIntro, INTRO_MAX + 1000);
    if (reducedMotion) {
      revealName();
      setIntroProgress(1);
      introTimer = setTimeout(finishIntro, quick ? 250 : 800);
      return;
    }
    if (quick) { startup.classList.add("is-quick"); revealName(); pace(QUICK); return; }
    introModule.then((module) => runIntro(module?.pickIntro()));
  }

  function runIntro(intro) {
    if (startup.classList.contains("is-leaving")) return; // skipped while the prelude was loading
    try {
      if (!intro) throw new Error("No intro prelude available");
      startup.dataset.intro = intro.id;
      stopIntroLines = intro.play(document.querySelector("#startup-lines"), [...introName.querySelectorAll(".startup-name-line")]);
      revealTimer = setTimeout(revealName, intro.revealAt);
    } catch (error) {
      // Without a prelude the name still shows and the progress bar still completes.
      if (intro) console.error(`Intro prelude "${intro.id}" failed; continuing without it.`, error);
      stopIntroLines();
      revealName();
    }
    pace(intro?.duration ?? INTRO_MIN);
  }

  function pace(minDuration) {
    const maxWait = Math.max(INTRO_MAX, minDuration + 1500);
    const startedAt = performance.now();
    let shown = 0;
    const tick = (now) => {
      const elapsed = Math.max(0, now - startedAt); // the first frame's timestamp can predate startedAt
      const paced = 1 - Math.pow(1 - Math.min(elapsed / minDuration, 1), 3);
      // Hold just short of done until the page's assets have actually loaded.
      const target = Math.min(paced, pageLoaded || elapsed > maxWait ? 1 : .92);
      shown += (target - shown) * (quick ? .3 : .14);
      if (target - shown < .002) shown = target;
      setIntroProgress(shown);
      if (shown >= 1) { introTimer = setTimeout(finishIntro, quick ? 60 : 320); return; }
      introFrame = requestAnimationFrame(tick);
    };
    introFrame = requestAnimationFrame(tick);
  }

  // Move the loader's name onto the desktop heading so the two screens share one element.
  function flyNameToHeading() {
    const heading = document.querySelector(".desktop-heading h1");
    if (reducedMotion || !heading || !heading.offsetParent || !introName.animate) return null;
    const from = introName.getBoundingClientRect();
    // Layout offsets ignore the transforms the desktop is still wearing during its entrance.
    let x = 0; let y = 0;
    for (let node = heading; node && node !== desktop; node = node.offsetParent) { x += node.offsetLeft; y += node.offsetTop; }
    const scale = parseFloat(getComputedStyle(heading).fontSize) / parseFloat(getComputedStyle(introName).fontSize);
    return introName.animate(
      [{ transform: "none" }, { transform: `translate(${x - from.left}px, ${y - from.top}px) scale(${scale})` }],
      { duration: quick ? 520 : 850, easing: "cubic-bezier(.65,0,.2,1)", fill: "forwards" }
    );
  }

  function hideStartup() {
    if (startup.hidden) return;
    startup.hidden = true;
    document.body.classList.remove("intro-flying");
    desktop.focus({ preventScroll: true });
  }

  function finishIntro() {
    if (startup.classList.contains("is-leaving")) return;
    clearTimeout(introTimer);
    clearTimeout(introDeadline);
    cancelAnimationFrame(introFrame);
    stopIntroLines();
    revealName(); // skipping mid-prelude still needs the name on screen for its flight
    const flight = flyNameToHeading();
    if (flight) {
      startup.classList.add("is-handoff");
      document.body.classList.add("intro-handoff", "intro-flying");
      flight.finished.then(hideStartup, hideStartup);
    }
    startup.classList.add("is-leaving");
    document.body.classList.add("desktop-entering");
    document.body.classList.remove("intro-active");
    desktop.removeAttribute("inert");
    setTimeout(hideStartup, reducedMotion ? 50 : 950);
    setTimeout(() => {
      document.body.classList.remove("desktop-entering", "intro-handoff");
      document.body.classList.add("desktop-ready");
      store.set("visited", true);
      onReady({ returning: quick });
    }, reducedMotion ? 50 : 1450);
  }

  if (!reducedMotion) {
    startup.addEventListener("pointermove", (event) => {
      startup.style.setProperty("--mx", (event.clientX / innerWidth - .5).toFixed(3));
      startup.style.setProperty("--my", (event.clientY / innerHeight - .5).toFixed(3));
    });
  }
  skipIntro.addEventListener("click", finishIntro);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !startup.hidden) finishIntro();
  });
  startIntro();
  skipIntro.focus();
}
