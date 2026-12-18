// Pudding Refine: one-click / multi-select batch refining for oorz0121's
// own fork, written from scratch. It drives the game's own blacksmith UI:
// pick a target (+1..+10), optionally tick several pieces, press start once.
// Each piece is refined repeatedly until it reaches the target or breaks
// (the game's rule: a failed refine destroys the piece with its cards).
// A broken piece never stops the batch; only running out of ore or the
// stop button does. The game's per-attempt risk dialog is auto-confirmed
// after one up-front confirmation here.
// Disable the whole MOD any time with ?nomod=pudding-refine in the URL.

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const panelStyle = [
  "position:fixed",
  "right:1em",
  "bottom:7.2em",
  "z-index:9999",
  "color:#fff7e6",
  "background:rgba(43,30,18,.92)",
  "border:1px solid rgba(255,205,120,.8)",
  "border-radius:12px",
  "padding:.6em .8em",
  "font:600 13px/1.6 system-ui,sans-serif",
  "text-shadow:0 1px 2px #000",
  "display:none",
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

export const puddingRefine = {
  id: "pudding-refine",
  apiVersion: 1,
  hooks: {
    ready() {
      const selected = new Set();
      let multiMode = false;
      let running = false;
      let stopRequested = false;
      let armedKey = "";
      let armedAt = 0;

      const style = document.createElement("style");
      style.textContent =
        ".pudding-refine-picked{outline:3px solid #ffb347 !important;" +
        "outline-offset:-3px}";
      document.head.append(style);

      const panel = document.createElement("div");
      panel.id = "pudding-refine-panel";
      panel.style.cssText = panelStyle;
      panel.innerHTML =
        "<b>🍮 一鍵精煉</b>" +
        '<label>目標 <select id="pudding-refine-target">' +
        Array.from({ length: 10 }, (_, i) =>
          `<option value="${i + 1}"${i + 1 === 4 ? " selected" : ""}>+${i + 1}</option>`)
          .join("") +
        "</select></label>" +
        '<button type="button" id="pudding-refine-single">精煉目前裝備</button>' +
        '<button type="button" id="pudding-refine-multi">多選模式：OFF</button>' +
        '<button type="button" id="pudding-refine-all">全選可精煉裝備</button>' +
        '<button type="button" id="pudding-refine-batch">開始批次精煉（0 件）</button>' +
        '<button type="button" id="pudding-refine-stop">停止</button>' +
        '<span id="pudding-refine-status"></span>';
      for (const button of panel.querySelectorAll("button")) {
        button.style.cssText = btnStyle;
      }
      document.body.append(panel);

      const $ = id => panel.querySelector(`#${id}`);
      const status = text => { $("pudding-refine-status").textContent = text; };
      const target = () => Number($("pudding-refine-target").value);
      const rows = () =>
        [...document.querySelectorAll("#smith-list .cand[data-uid]")];
      const rowOf = uid =>
        document.querySelector(`#smith-list .cand[data-uid="${uid}"]`);
      const smithOpen = () => {
        const smith = document.getElementById("smith");
        return !!smith && !smith.classList.contains("hidden")
          && !!document.getElementById("smith-go");
      };
      const currentRefine = uid => {
        const detail = document.getElementById("smith-detail");
        if (detail) {
          const done = [...detail.querySelectorAll("span.done")]
            .filter(span => /^\+\d+/.test(span.textContent.trim()));
          if (done.length) return done.length;
        }
        const name = rowOf(uid)?.querySelector(".cand-info b")?.textContent ?? "";
        const match = name.match(/\+(\d+)/);
        return match ? Number(match[1]) : 0;
      };
      const refreshMarks = () => {
        for (const row of rows()) {
          row.classList.toggle("pudding-refine-picked",
            selected.has(row.dataset.uid));
        }
        $("pudding-refine-batch").textContent =
          `開始批次精煉（${selected.size} 件）`;
        $("pudding-refine-multi").textContent =
          `多選模式：${multiMode ? "ON（點裝備勾選）" : "OFF"}`;
      };

      const onListClick = event => {
        if (!multiMode || running) return;
        const row = event.target.closest?.("#smith-list .cand[data-uid]");
        if (!row) return;
        event.preventDefault();
        event.stopPropagation();
        const uid = row.dataset.uid;
        if (selected.has(uid)) selected.delete(uid); else selected.add(uid);
        refreshMarks();
      };
      document.addEventListener("click", onListClick, true);

      async function refineOne(uid, goal) {
        // Returns "done" | "broken" | "no-ore" | "stopped" | "missing".
        let row = rowOf(uid);
        if (!row) return "missing";
        row.click();
        await sleep(200);
        let attempts = 0;
        while (!stopRequested && attempts < 40) {
          const level = currentRefine(uid);
          if (level >= goal) return "done";
          const go = document.getElementById("smith-go");
          if (!go) return "missing";
          if (go.disabled) return "no-ore";
          attempts += 1;
          status(`精煉中：+${level} → +${goal}（第 ${attempts} 次）`);
          go.click();
          await sleep(250);
          // The game asks once per risky attempt; the user already
          // confirmed the whole batch, so accept it here.
          const dialog = document.getElementById("npc-dialog");
          if (dialog && !dialog.classList.contains("hidden")
              && dialog.textContent.includes("%")) {
            dialog.querySelector("#npc-options button.primary")?.click();
          }
          // Wait for the attempt to settle: level up, piece gone, or the
          // refine button usable again with a failure note.
          for (let waited = 0; waited < 30; waited += 1) {
            await sleep(150);
            row = rowOf(uid);
            if (!row) return "broken";
            if (currentRefine(uid) > level) break;
            const detail = document.getElementById("smith-detail");
            if (detail?.querySelector(".ref-result.fail")) return "broken";
            if (waited > 4 && !document.getElementById("smith-go")?.disabled
                && currentRefine(uid) === level) break;
          }
          if (!rowOf(uid)) return "broken";
        }
        return stopRequested ? "stopped" : "done";
      }

      async function runBatch(uids) {
        if (running || !uids.length) return;
        const goal = target();
        const warning = goal > 4
          ? " 注意：+5 以上失敗裝備會連卡片一起損毀，批次不會因此停下。"
          : "";
        const key = `${goal}:${uids.join(",")}`;
        if (armedKey !== key || Date.now() - armedAt > 15000) {
          armedKey = key;
          armedAt = Date.now();
          status(`再按一次開始，確認精煉 ${uids.length} 件到 +${goal}。${warning}`);
          return;
        }
        armedKey = "";
        running = true;
        stopRequested = false;
        const tally = { done: 0, broken: 0, missing: 0 };
        let halted = "";
        for (const [index, uid] of uids.entries()) {
          if (stopRequested) { halted = "已手動停止"; break; }
          status(`批次 ${index + 1}/${uids.length}：精煉到 +${goal}`);
          const result = await refineOne(uid, goal);
          if (result === "done") tally.done += 1;
          else if (result === "broken") tally.broken += 1;
          else if (result === "missing") tally.missing += 1;
          else if (result === "no-ore") { halted = "礦石不足，批次停止"; break; }
          else if (result === "stopped") { halted = "已手動停止"; break; }
          selected.delete(uid);
          refreshMarks();
        }
        running = false;
        status(`完成：達成 +${goal} ${tally.done} 件、損毀 ${tally.broken} 件` +
          (tally.missing ? `、找不到 ${tally.missing} 件` : "") +
          (halted ? `（${halted}）` : ""));
        refreshMarks();
      }

      $("pudding-refine-single").addEventListener("click", () => {
        const uid = document.querySelector("#smith-list .cand.sel")?.dataset.uid;
        if (!uid) { status("先在清單點選一件裝備"); return; }
        runBatch([uid]);
      });
      $("pudding-refine-multi").addEventListener("click", () => {
        multiMode = !multiMode;
        refreshMarks();
      });
      $("pudding-refine-all").addEventListener("click", () => {
        for (const row of rows()) selected.add(row.dataset.uid);
        refreshMarks();
        status(`已全選 ${selected.size} 件`);
      });
      $("pudding-refine-batch").addEventListener("click", () => {
        if (!selected.size) { status("先開多選模式勾選裝備，或按全選"); return; }
        runBatch(rows().map(row => row.dataset.uid)
          .filter(uid => selected.has(uid)));
      });
      $("pudding-refine-stop").addEventListener("click", () => {
        stopRequested = true;
        if (running) status("停止中…");
      });

      const timer = setInterval(() => {
        panel.style.display = smithOpen() ? "flex" : "none";
        if (smithOpen()) refreshMarks();
      }, 400);
      refreshMarks();

      return () => {
        clearInterval(timer);
        document.removeEventListener("click", onListClick, true);
        panel.remove();
        style.remove();
      };
    },
  },
};
