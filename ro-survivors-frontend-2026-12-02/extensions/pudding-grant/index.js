// Pudding Grant （創造 MOD): a test-creation panel for oorz0121's own
// single-player fork. Generate equipment, edit affixes / refine / quality /
// cards on existing pieces, and add Kafra Points, dust, ores and
// cards — everything a
// tester needs without farming. It only edits the local guest save in this
// browser and reloads so the game picks the changes up.
// Disable the whole MOD any time with ?nomod=pudding-grant in the URL.

const ACCOUNT_KEY = "ro-survivors.account.v1";
const ORES = [
  [1010, "強化武器金屬-級數一"], [1011, "強化武器金屬-級數二"],
  [984, "神之金屬"], [985, "鋁"],
  [7620, "濃縮神之金屬"], [7619, "濃縮鋁"],
];
const PRESET_ITEMS = [
  [1163, "十字巨劍（武器）"], [1105, "武器 1105"], [1116, "武器 1116"],
  [1117, "武器 1117"], [1252, "武器 1252"], [1806, "武器 1806"],
  [2103, "盾牌 2103"], [2104, "盾牌 2104"],
  [2311, "防具 2311"], [2303, "防具 2303"], [2235, "防具 2235"],
  [2404, "長靴（鞋子）"], [2609, "飾品 2609"],
  [5038, "頭飾 5038"], [5528, "頭飾 5528"],
];
const PRESET_CARDS = [4001, 4003, 4004, 4115, 4168];
const AFFIX_STATS = ["str", "agi", "vit", "int", "dex", "luk",
  "basic", "cd", "skill"];

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
const readAccount = () => {
  const account = readJson(ACCOUNT_KEY, {});
  account.inventory = Array.isArray(account.inventory) ? account.inventory : [];
  account.cards ??= {};
  account.materials ??= {};
  return account;
};
const panelStyle = [
  "position:fixed", "left:1em", "top:1em", "z-index:9999",
  "color:#fff7e6", "background:rgba(43,30,18,.94)",
  "border:1px solid rgba(255,205,120,.8)", "border-radius:12px",
  "padding:.6em .8em", "font:600 13px/1.7 system-ui,sans-serif",
  "text-shadow:0 1px 2px #000", "max-width:19em",
  "max-height:92vh", "overflow:auto",
].join(";");
const btnStyle = [
  "color:#fff7e6", "background:rgba(120,72,30,.9)",
  "border:1px solid rgba(255,205,120,.7)", "border-radius:8px",
  "padding:.15em .55em", "font:700 13px/1.5 system-ui,sans-serif",
  "cursor:pointer",
].join(";");
const inputStyle = "width:5.2em";

export const puddingGrant = {
  id: "pudding-grant",
  apiVersion: 1,
  hooks: {
    ready() {
      const panel = document.createElement("div");
      panel.id = "pudding-grant-panel";
      panel.style.cssText = panelStyle;
      const num = (id, value, min = 0) =>
        `<input id="${id}" type="number" value="${value}" min="${min}" style="${inputStyle}">`;
      const sel = (id, options, selected) =>
        `<select id="${id}">` + options.map(([value, label]) =>
          `<option value="${value}"${value === selected ? " selected" : ""}>${label}</option>`)
          .join("") + "</select>";
      const counts = [1, 3, 5, 10, 20, 50, 100].map(n => [n, `${n} 件`]);
      const tiers = [1, 2, 3, 4].map(n => [n, `T${n}`]);
      const qualities = [0, 1, 2, 3, 4, 5].map(n => [n, `品質${n}`]);
      const refines = Array.from({ length: 11 }, (_, n) => [n, `+${n}`]);
      const affixValues = [1, 2, 3, 5, 10, 20, 50, 99].map(n => [n, `+${n}`])
        .concat([0.05, 0.1, 0.15, 0.2, 0.5].map(n => [n, `${n * 100}%`]));
      const cardOptions = [[0, "空"]]
        .concat(PRESET_CARDS.map(id => [id, `卡片 ${id}`]));
      panel.innerHTML =
        '<button type="button" id="pg-toggle">🍮 創造 MOD（點開）</button>' +
        '<div id="pg-body" style="display:none;flex-direction:column;gap:.3em">' +
        "<b>裝備生成</b>" +
        '<label>種類 <select id="pg-item">' +
        PRESET_ITEMS.map(([id, name]) =>
          `<option value="${id}">${name}</option>`).join("") +
        '</select></label>' +
        `<label>自訂 itemId ${num("pg-item-custom", 0)}（0=用上面）</label>` +
        `<label>數量 ${sel("pg-count", counts, 1)} 階級 ${sel("pg-tier", tiers, 4)}</label>` +
        `<label>品質 ${sel("pg-quality", qualities, 4)} 精煉 ${sel("pg-refine", refines, 0)}</label>` +
        '<label>附帶詞條 <select id="pg-affix-stat">' +
        '<option value="">無</option>' +
        AFFIX_STATS.map(stat => `<option value="${stat}">${stat}</option>`).join("") +
        `</select> 數值 ${sel("pg-affix-value", affixValues, 10)}</label>` +
        '<button type="button" id="pg-create">生成裝備</button>' +
        '<button type="button" id="pg-quick">快速：100 件裝備＋1000 萬卡普拉</button>' +
        '<button type="button" id="pg-clear">清除測試裝備</button>' +
        "<b>裝備修改</b>" +
        '<label>選擇裝備 <select id="pg-edit-item" style="max-width:16em"></select></label>' +
        '<button type="button" id="pg-refresh-items">重新整理裝備清單</button>' +
        `<label>精煉 ${sel("pg-edit-refine", refines, 10)} 品質 ${sel("pg-edit-quality", qualities, 4)}` +
        ` 階級 ${sel("pg-edit-tier", tiers, 4)}</label>` +
        '<button type="button" id="pg-apply-gear">套用精煉/品質/階級</button>' +
        '<label>詞條 <select id="pg-edit-stat">' +
        AFFIX_STATS.map(stat => `<option value="${stat}">${stat}</option>`).join("") +
        `</select> 數值 ${sel("pg-edit-value", affixValues, 10)}</label>` +
        '<label>技能詞條用 skill id <input id="pg-edit-skill" type="text" placeholder="bash" style="width:7em"></label>' +
        '<button type="button" id="pg-add-affix">新增詞條到所選裝備</button>' +
        '<button type="button" id="pg-clear-affix">清空所選裝備詞條</button>' +
        `<label>卡片插槽 ${sel("pg-card1", cardOptions, 0)} ${sel("pg-card2", cardOptions, 0)} ${sel("pg-card3", cardOptions, 0)}</label>` +
        '<button type="button" id="pg-apply-cards">套用卡片插槽</button>' +
        '<button type="button" id="pg-duplicate">複製所選裝備</button>' +
        '<button type="button" id="pg-delete">刪除所選裝備</button>' +
        "<b>金錢與材料</b>" +
        `<label>卡普拉點數 +${sel("pg-kafra", [[100000,"10萬"],[1000000,"100萬"],[10000000,"1000萬"],[100000000,"1億"]], 10000000)}</label>` +
        '<button type="button" id="pg-add-kafra">增加卡普拉</button>' +
        `<label>粉塵 dust +${sel("pg-dust", [100,1000,10000,100000].map(n=>[n,n]), 10000)}</label>` +
        '<button type="button" id="pg-add-dust">增加粉塵</button>' +
        `<label>每種礦石 +${sel("pg-ore", [50,100,500,1000].map(n=>[n,n]), 500)}</label>` +
        '<button type="button" id="pg-add-ore">增加全部礦石</button>' +
        `<label>卡片 ${sel("pg-card-id", PRESET_CARDS.map(id=>[id,`卡片 ${id}`]), 4001)} 數量 +${sel("pg-card-count", [1,5,10,50,100].map(n=>[n,n]), 10)}</label>` +
        '<button type="button" id="pg-add-card">增加卡片</button>' +
        '<label><input type="checkbox" id="pg-reload" checked> 套用後自動重新整理</label>' +
        '<span id="pg-status"></span>' +
        "</div>";
      for (const button of panel.querySelectorAll("button")) {
        button.style.cssText = btnStyle;
      }
      document.body.append(panel);

      const $ = id => panel.querySelector(`#${id}`);
      const val = id => Number($(id).value) || 0;
      const status = text => { $("pg-status").textContent = text; };
      const save = account => {
        localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
        if ($("pg-reload").checked) {
          status("已套用，重新整理中…");
          setTimeout(() => location.reload(), 500);
        } else {
          status("已寫入存檔（未重新整理，遊玩前請手動重新整理）");
          refreshLists();
        }
      };
      const twoClick = (button, label, run) => {
        let armed = false;
        button.addEventListener("click", () => {
          if (!armed) {
            armed = true;
            button.textContent = `確定${label}？再點一次`;
            setTimeout(() => { armed = false; }, 15000);
            return;
          }
          armed = false;
          run();
        });
      };

      function refreshLists() {
        const account = readAccount();
        $("pg-edit-item").innerHTML = account.inventory.map((item, index) =>
          `<option value="${index}">#${index} itemId ${item.itemId}` +
          ` +${item.refine ?? 0} T${item.tier ?? "-"} Q${item.quality ?? "-"}` +
          ` 詞條${item.affixes?.length ?? 0}</option>`).join("");
      }
      const pickedItem = account =>
        account.inventory[Number($("pg-edit-item").value)];

      $("pg-toggle").addEventListener("click", () => {
        const body = $("pg-body");
        const open = body.style.display === "none";
        body.style.display = open ? "flex" : "none";
        $("pg-toggle").textContent = open ? "🍮 創造 MOD（點收合）" : "🍮 創造 MOD（點開）";
        if (open) refreshLists();
      });

      const makeGear = (itemId, tier, quality, refine, affixes) => ({
        uid: `pudding-test-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        itemId, tier, quality, refine, affixes, cards: [null, null, null],
      });
      $("pg-create").addEventListener("click", () => {
        const account = readAccount();
        const itemId = val("pg-item-custom") || Number($("pg-item").value);
        const stat = $("pg-affix-stat").value;
        const affixes = stat
          ? [{ stat, value: val("pg-affix-value") }] : [];
        for (let i = 0; i < Math.max(1, val("pg-count")); i += 1) {
          account.inventory.push(makeGear(itemId, val("pg-tier"),
            val("pg-quality"), val("pg-refine"), structuredClone(affixes)));
        }
        save(account);
      });
      twoClick($("pg-quick"), "生成", () => {
        const account = readAccount();
        account.kafra = (Number(account.kafra) || 0) + 10_000_000;
        const ids = [1105, 1163, 2404];
        for (let i = 0; i < 100; i += 1) {
          account.inventory.push(makeGear(ids[i % ids.length],
            (i % 4) + 1, 3, 0, []));
        }
        save(account);
      });
      twoClick($("pg-clear"), "清除", () => {
        const account = readAccount();
        account.inventory = account.inventory
          .filter(item => !String(item.uid).startsWith("pudding-test-"));
        save(account);
      });

      $("pg-refresh-items").addEventListener("click", refreshLists);
      $("pg-apply-gear").addEventListener("click", () => {
        const account = readAccount();
        const item = pickedItem(account);
        if (!item) return status("沒有可修改的裝備");
        item.refine = val("pg-edit-refine");
        item.quality = val("pg-edit-quality");
        item.tier = val("pg-edit-tier");
        save(account);
      });
      $("pg-add-affix").addEventListener("click", () => {
        const account = readAccount();
        const item = pickedItem(account);
        if (!item) return status("沒有可修改的裝備");
        const stat = $("pg-edit-stat").value;
        const affix = { stat, value: val("pg-edit-value") };
        if (stat === "skill") affix.skill = $("pg-edit-skill").value || "bash";
        item.affixes = [...(item.affixes ?? []), affix];
        save(account);
      });
      $("pg-clear-affix").addEventListener("click", () => {
        const account = readAccount();
        const item = pickedItem(account);
        if (!item) return status("沒有可修改的裝備");
        item.affixes = [];
        save(account);
      });
      $("pg-apply-cards").addEventListener("click", () => {
        const account = readAccount();
        const item = pickedItem(account);
        if (!item) return status("沒有可修改的裝備");
        item.cards = [val("pg-card1") || null, val("pg-card2") || null,
          val("pg-card3") || null];
        save(account);
      });
      $("pg-duplicate").addEventListener("click", () => {
        const account = readAccount();
        const item = pickedItem(account);
        if (!item) return status("沒有可修改的裝備");
        const copy = structuredClone(item);
        copy.uid = `pudding-test-${Date.now()}-copy`;
        account.inventory.push(copy);
        save(account);
      });
      twoClick($("pg-delete"), "刪除", () => {
        const account = readAccount();
        account.inventory.splice(Number($("pg-edit-item").value), 1);
        save(account);
      });

      $("pg-add-kafra").addEventListener("click", () => {
        const account = readAccount();
        account.kafra = (Number(account.kafra) || 0) + val("pg-kafra");
        save(account);
      });
      $("pg-add-dust").addEventListener("click", () => {
        const account = readAccount();
        account.dust = (Number(account.dust) || 0) + val("pg-dust");
        save(account);
      });
      $("pg-add-ore").addEventListener("click", () => {
        const account = readAccount();
        for (const [id] of ORES) {
          account.materials[id] = (account.materials[id] || 0) + val("pg-ore");
        }
        save(account);
      });
      $("pg-add-card").addEventListener("click", () => {
        const account = readAccount();
        const id = val("pg-card-id");
        account.cards[id] = (account.cards[id] || 0) + val("pg-card-count");
        save(account);
      });

      refreshLists();
      return () => panel.remove();
    },
  },
};
