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

      // Controls live inside the game's own smith window footer, in the
      // blank space between the close and refine buttons, styled with the
      // game's ro-btn classes. Progress + status get their own slim row
      // just above the footer.
      const panel = document.createElement("span");
      panel.id = "pudding-refine-panel";
      panel.style.cssText =
        "display:inline-flex;align-items:center;gap:.4em;flex-wrap:wrap";
      panel.innerHTML =
        '<label>🍮 目標 <select id="pudding-refine-target">' +
        Array.from({ length: 10 }, (_, i) =>
          `<option value="${i + 1}"${i + 1 === 4 ? " selected" : ""}>+${i + 1}</option>`)
          .join("") +
        "</select></label>" +
        '<button type="button" class="ro-btn small" id="pudding-refine-single">一鍵精煉</button>' +
        '<button type="button" class="ro-btn small" id="pudding-refine-multi">多選：OFF</button>' +
        '<button type="button" class="ro-btn small" id="pudding-refine-all">全選</button>' +
        '<button type="button" class="ro-btn small" id="pudding-refine-batch">批次精煉（0 件）</button>' +
        '<button type="button" class="ro-btn small" id="pudding-refine-stop">停止</button>';
      const statusRow = document.createElement("div");
      statusRow.id = "pudding-refine-status-row";
      statusRow.style.cssText =
        "display:none;align-items:center;gap:.6em;padding:.2em 1em";
      statusRow.innerHTML =
        '<div style="flex:1;height:.7em;background:rgba(0,0,0,.25);' +
        'border-radius:6px;overflow:hidden;display:none" ' +
        'id="pudding-refine-bar-wrap">' +
        '<div id="pudding-refine-bar" style="height:100%;width:0%;' +
        'background:linear-gradient(90deg,#ffb347,#ff7b54);' +
        'transition:width .15s linear"></div></div>' +
        '<span id="pudding-refine-status"></span>';
      const goButton = document.getElementById("smith-go");
      const footer = goButton?.parentElement;
      if (footer) {
        const spacer = footer.querySelector(".spacer");
        footer.insertBefore(panel, spacer ?? goButton);
        footer.parentElement.insertBefore(statusRow, footer);
      } else {
        document.body.append(panel, statusRow);
      }

      const $ = id => document.getElementById(id);
      const status = text => {
        statusRow.style.display = text ? "flex" : "none";
        $("pudding-refine-status").textContent = text;
      };
      const progress = fraction => {
        const wrap = $("pudding-refine-bar-wrap");
        statusRow.style.display = "flex";
        wrap.style.display = fraction === null ? "none" : "block";
        if (fraction !== null) {
          $("pudding-refine-bar").style.width =
            `${Math.round(Math.min(1, Math.max(0, fraction)) * 100)}%`;
        }
      };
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
          `批次精煉（${selected.size} 件）`;
        $("pudding-refine-multi").textContent =
          `多選：${multiMode ? "ON" : "OFF"}`;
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

      async function refineOne(uid, goal, onLevel) {
        // Returns "done" | "broken" | "no-ore" | "stopped" | "missing".
        // Local refining resolves synchronously, so attempts run back to
        // back with only a frame yield for the progress bar and the stop
        // button; the batch reads as one loading bar, then the result.
        const row = rowOf(uid);
        if (!row) return "missing";
        row.click();
        let attempts = 0;
        while (!stopRequested && attempts < 40) {
          const level = currentRefine(uid);
          onLevel?.(level);
          if (level >= goal) return "done";
          const go = document.getElementById("smith-go");
          if (!go) return "missing";
          if (go.disabled) return "no-ore";
          attempts += 1;
          go.click();
          // The game asks once per risky attempt; the user already
          // confirmed the whole batch, so accept it here.
          const dialog = document.getElementById("npc-dialog");
          if (dialog && !dialog.classList.contains("hidden")
              && dialog.textContent.includes("%")) {
            dialog.querySelector("#npc-options button.primary")?.click();
          }
          if (!rowOf(uid)) return "broken";
          if (currentRefine(uid) === level
              && document.getElementById("smith-go")?.disabled) {
            // Online mode resolves asynchronously: wait for it to settle.
            for (let waited = 0; waited < 40; waited += 1) {
              await sleep(100);
              if (!rowOf(uid)) return "broken";
              if (currentRefine(uid) > level) break;
              if (!document.getElementById("smith-go")?.disabled) break;
            }
            if (!rowOf(uid)) return "broken";
            if (currentRefine(uid) === level) return "broken";
          }
          await sleep(0);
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
        progress(0);
        for (const [index, uid] of uids.entries()) {
          if (stopRequested) { halted = "已手動停止"; break; }
          status(`精煉中 ${index + 1}/${uids.length} 件 → +${goal}`);
          const result = await refineOne(uid, goal, level =>
            progress((index + Math.min(level, goal) / goal) / uids.length));
          progress((index + 1) / uids.length);
          if (result === "done") tally.done += 1;
          else if (result === "broken") tally.broken += 1;
          else if (result === "missing") tally.missing += 1;
          else if (result === "no-ore") { halted = "礦石不足，批次停止"; break; }
          else if (result === "stopped") { halted = "已手動停止"; break; }
          selected.delete(uid);
          refreshMarks();
        }
        running = false;
        progress(halted ? null : 1);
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
        if (smithOpen()) refreshMarks();
      }, 400);
      refreshMarks();

      return () => {
        clearInterval(timer);
        document.removeEventListener("click", onListClick, true);
        panel.remove();
        statusRow.remove();
        style.remove();
      };
    },
  },
};
