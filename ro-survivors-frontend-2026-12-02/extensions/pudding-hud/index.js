// Pudding HUD: a small proof-of-life MOD for oorz0121's own fork.
// Shows a badge on the home page and a battle stats panel (time, kills,
// level, kills per minute). It never touches saves or game balance.
// Disable it any time with ?nomod=pudding-hud in the URL.

function formatTime(totalSeconds) {
  const seconds = Math.max(0, Math.floor(totalSeconds || 0));
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

const panelStyle = [
  "position:fixed",
  "z-index:9999",
  "color:#fff7e6",
  "background:rgba(43,30,18,.82)",
  "border:1px solid rgba(255,205,120,.65)",
  "border-radius:10px",
  "padding:.35em .7em",
  "font:600 13px/1.5 system-ui,sans-serif",
  "pointer-events:none",
  "text-shadow:0 1px 2px #000",
].join(";");

export const puddingHud = {
  id: "pudding-hud",
  apiVersion: 1,
  hooks: {
    ready() {
      const badge = document.createElement("output");
      badge.id = "pudding-hud-badge";
      badge.textContent = "🍮 布丁 MOD 已啟用";
      badge.style.cssText = `${panelStyle};right:1em;bottom:1em`;
      document.body.append(badge);
      return () => badge.remove();
    },
    battle({ stats }) {
      const panel = document.createElement("output");
      panel.id = "pudding-hud-panel";
      panel.style.cssText = `${panelStyle};left:1em;bottom:1em;white-space:pre-line`;
      const update = () => {
        const { time = 0, kills = 0, level = 0 } = stats() || {};
        const perMinute = time > 0 ? Math.round((kills / time) * 60) : 0;
        panel.textContent =
          `🍮 時間 ${formatTime(time)}　等級 ${level}\n` +
          `擊倒 ${kills}　約 ${perMinute}/分鐘`;
      };
      document.body.append(panel);
      update();
      const timer = setInterval(update, 500);
      return () => {
        clearInterval(timer);
        panel.remove();
      };
    },
  },
};
