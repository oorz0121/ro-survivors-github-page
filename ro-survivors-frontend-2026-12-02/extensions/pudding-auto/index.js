// Pudding Auto: a small auto-play MOD for oorz0121's own fork, written
// from scratch. When ON, the character keeps moving in a slow kiting loop
// (synthetic WASD key events, the same input the game already listens to)
// and the game's own auto-pick / auto-chest / auto-deity switches are
// turned on. The ON/OFF state is remembered across page reloads.
// Disable the whole MOD any time with ?nomod=pudding-auto in the URL.

const STORAGE_KEY = "pudding-auto:enabled";
const DIRECTIONS = [
  ["d"], ["d", "s"], ["s"], ["s", "a"],
  ["a"], ["a", "w"], ["w"], ["w", "d"],
];
const STEP_MS = 2200;
const TICK_MS = 500;
const AUTO_SWITCHES = ["autoPick", "autoChest", "autoDeity"];

let enabled = false;
try {
  enabled = localStorage.getItem(STORAGE_KEY) === "1";
} catch { /* storage unavailable: start OFF */ }

const listeners = new Set();
function setEnabled(next) {
  enabled = next;
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
  } catch { /* session-only state */ }
  for (const listener of listeners) listener(enabled);
}

function press(key, down) {
  window.dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", {
    key, code: `Key${key.toUpperCase()}`, bubbles: true,
  }));
}

const buttonStyle = [
  "position:fixed",
  "right:1em",
  "bottom:3.6em",
  "z-index:9999",
  "color:#fff7e6",
  "background:rgba(43,30,18,.88)",
  "border:1px solid rgba(255,205,120,.8)",
  "border-radius:10px",
  "padding:.4em .8em",
  "font:700 13px/1.5 system-ui,sans-serif",
  "cursor:pointer",
  "text-shadow:0 1px 2px #000",
].join(";");

export const puddingAuto = {
  id: "pudding-auto",
  apiVersion: 1,
  hooks: {
    ready() {
      const button = document.createElement("button");
      button.type = "button";
      button.id = "pudding-auto-toggle";
      button.style.cssText = buttonStyle;
      const render = () => {
        button.textContent = enabled ? "🍮 自動通關：ON" : "🍮 自動通關：OFF";
        button.setAttribute("aria-pressed", String(enabled));
      };
      const onToggle = () => setEnabled(!enabled);
      button.addEventListener("click", onToggle);
      listeners.add(render);
      render();
      document.body.append(button);
      return () => {
        listeners.delete(render);
        button.removeEventListener("click", onToggle);
        button.remove();
      };
    },
    battle() {
      let step = 0;
      let held = [];
      let stepStarted = 0;
      const releaseAll = () => {
        for (const key of held) press(key, false);
        held = [];
      };
      const ensureAutoSwitches = () => {
        for (const name of AUTO_SWITCHES) {
          const button = document.querySelector(
            `[data-battle-control="${name}"]`);
          if (button && button.getAttribute("aria-pressed") !== "true"
              && !button.disabled) {
            button.click();
          }
        }
      };
      const tick = () => {
        if (!enabled) {
          releaseAll();
          return;
        }
        ensureAutoSwitches();
        const now = Date.now();
        if (!held.length || now - stepStarted >= STEP_MS) {
          releaseAll();
          held = DIRECTIONS[step % DIRECTIONS.length];
          step += 1;
          stepStarted = now;
        }
        // Re-press regularly: the game clears held keys on blur, and a
        // level-up picker may swallow a keyup.
        for (const key of held) press(key, true);
      };
      const timer = setInterval(tick, TICK_MS);
      tick();
      return () => {
        clearInterval(timer);
        releaseAll();
      };
    },
  },
};
