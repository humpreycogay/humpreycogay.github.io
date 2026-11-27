// Optional interface sounds, off by default. Tones are synthesised, so no audio files load.
import { store } from "./store.js?v=52";

let context;
let enabled = store.get("sound", false);

const tones = {
  open: [[420, 0, .07], [630, .06, .09]],
  close: [[520, 0, .06], [340, .05, .09]],
  click: [[700, 0, .035]],
  catch: [[660, 0, .09], [880, .09, .09], [1320, .18, .16]]
};

export const sound = {
  get enabled() { return enabled; },
  setEnabled(value) { enabled = Boolean(value); store.set("sound", enabled); if (enabled) this.play("click"); },
  play(name) {
    if (!enabled || !tones[name]) return;
    try {
      context ??= new (window.AudioContext || window.webkitAudioContext)();
      if (context.state === "suspended") context.resume();
      const now = context.currentTime;
      tones[name].forEach(([frequency, at, length]) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0, now + at);
        gain.gain.linearRampToValueAtTime(.06, now + at + .012);
        gain.gain.exponentialRampToValueAtTime(.0001, now + at + length);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(now + at);
        oscillator.stop(now + at + length + .02);
      });
    } catch { /* audio unavailable */ }
  }
};
