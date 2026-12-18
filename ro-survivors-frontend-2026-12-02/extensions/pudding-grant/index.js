// Pudding Grant: test-supply panel for oorz0121's own single-player fork.
// One click adds 100 refinable test pieces and 10,000,000 Kafra Points to
// the local guest save so refining (and anything else) can be verified
// without farming first. Test pieces carry a "pudding-test-" uid prefix and
// can be removed again with the cleanup button. This only touches the
// local save in this browser; disable with ?nomod=pudding-grant.

const ACCOUNT_KEY = "ro-survivors.account.v1";
const ITEM_IDS = [1101, 1105, 1163, 1234, 2301, 2404];
const GRANT_COUNT = 100;
const GRANT_KAFRA = 10_000_000;

function readAccount() {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNT_KEY)) ?? {};
  } catch {
    return {};
  }
}

function writeAccount(account) {
  localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
}

const panelStyle = [
  "position:fixed",
  "left:1em",
  "top:1em",
  "z-index:9999",
  "color:#fff7e6",
  "background:rgba(43,30,18,.88)",
  "border:1px solid rgba(255,205,120,.8)",
  "border-radius:12px",
  "padding:.6em .8em",
  "font:600 13px/1.6 system-ui,sans-serif",
  "text-shadow:0 1px 2px #000",
  "display:flex",
  "flex-direction:column",
  "gap:.35em",
  "max-width:16em",
].join(";");

const btnStyle = [
  "color:#fff7e6",
  "background:rgba(120,72,30,.9)",
  "border:1px solid rgba(255,205,120,.7)",
  "border-radius:8px",
  "padding:.25em .6em",
  "font:700 13px/1.5 system-ui,sans-serif",
  "cursor:pointer",
].join(";");

export const puddingGrant = {
  id: "pudding-grant",
  apiVersion: 1,
  hooks: {
    ready() {
      const panel = document.createElement("div");
      panel.id = "pudding-grant-panel";
      panel.style.cssText = panelStyle;
      panel.innerHTML =
        "<b>🍮 測試生成</b>" +
        '<button type="button" id="pudding-grant-go">' +
        "生成 100 件裝備＋1000 萬卡普拉</button>" +
        '<button type="button" id="pudding-grant-clear">清除測試裝備</button>' +
        '<span id="pudding-grant-status"></span>';
      for (const button of panel.querySelectorAll("button")) {
        button.style.cssText = btnStyle;
      }
      document.body.append(panel);
      const status = text => {
        panel.querySelector("#pudding-grant-status").textContent = text;
      };

      let armed = false;
      panel.querySelector("#pudding-grant-go")
        .addEventListener("click", event => {
          if (!armed) {
            armed = true;
            event.currentTarget.textContent = "確定生成？再點一次";
            status("將生成 100 件裝備＋1000 萬卡普拉並重新整理");
            setTimeout(() => { armed = false; }, 8000);
            return;
          }
          const account = readAccount();
          account.inventory = Array.isArray(account.inventory)
            ? account.inventory : [];
          account.cards ??= {};
          account.materials ??= {};
          account.kafra = (Number(account.kafra) || 0) + GRANT_KAFRA;
          const stamp = Date.now();
          for (let i = 0; i < GRANT_COUNT; i += 1) {
            account.inventory.push({
              uid: `pudding-test-${stamp}-${i}`,
              itemId: ITEM_IDS[i % ITEM_IDS.length],
              tier: (i % 4) + 1,
              quality: 3,
              refine: 0,
              affixes: [],
              cards: [null, null, null],
            });
          }
          writeAccount(account);
          status("已生成，重新整理中…");
          setTimeout(() => location.reload(), 600);
        });

      panel.querySelector("#pudding-grant-clear")
        .addEventListener("click", () => {
          const account = readAccount();
          const before = account.inventory?.length ?? 0;
          account.inventory = (account.inventory ?? [])
            .filter(item => !String(item.uid).startsWith("pudding-test-"));
          writeAccount(account);
          status(`已清除 ${before - account.inventory.length} 件測試裝備，重新整理中…`);
          setTimeout(() => location.reload(), 600);
        });

      return () => panel.remove();
    },
  },
};
