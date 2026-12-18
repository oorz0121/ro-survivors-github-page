// Dungeons 「惡魔古堡」/「龍之巢穴」 (Pudding expansion, from scratch).
// Two standalone dungeons reusing existing maps/monsters/bosses, each in
// 1-6 laps （周目） like the chapters: higher laps scale monster HP/attack,
// gear tier is fixed per dungeon (castle T6, dragon T8), and cards dropped
// in lap N are grade N-1 variants （原版/改1..改5) via the shared cardGrade
// mechanism. Stage ids use the dg_ prefix; entries are ordered dungeon by
// dungeon (all castle laps, then all dragon laps) so the unlock chain runs
// castle lap1..6 -> dragon lap1..6. The first entry is GS-gate only.
import { GLAST_HEIM_WAVES } from "./standalone-glast-heim.js";
import { LABYRINTH_WAVES } from "./standalone-labyrinth.js";

export const DUNGEON_LAPS = Object.freeze([1, 2, 3, 4, 5, 6].map(lap =>
  Object.freeze({
    lap,
    hpMult: 1.18 ** (lap - 1),
    atkMult: 1.10 ** (lap - 1),
    cardGrade: lap - 1,
  })));

const LAP_NAMES = ["一週目", "二週目", "三週目", "四週目", "五週目", "六週目"];

const ramp = { hp: .104, damage: .3, gems: .25, full: 450, early: { hp: .24, until: 60 } };
const curve = mult => ({ like: "payon_cave", mult: 1.3 * 1.15 * 1.1 * 1.12 ** mult, hpMult: 1.1 });
const baseParams = {
  runLength: 720, mvpTime: 180, jobCap: 100, jobExp: 4.2, ramp,
  climb: 2.059, hpClimb: 2.091, mobHp: .791, mobAtk: .857, mobDmg: .75, gemExp: 1.45,
};

const DUNGEON_DEFS = [
  {
    key: "dg_castle", name: "惡魔古堡", place: "副本・惡魔古堡",
    levels: "85–99", gsMin: 900, gsBonusPerLap: 120, scale: 1.7, tier: 6,
    script: {
      ...baseParams, map: "gl_chyard", bgm: "glast_heim", mobExp: 3,
      waves: GLAST_HEIM_WAVES, mobCurve: curve(9),
      bosses: [
        { t: 180, id: "ghostring" }, { t: 360, id: "deviling" },
        { t: 540, id: "dark_lord" },
      ],
    },
  },
  {
    key: "dg_dragon", name: "龍之巢穴", place: "副本・龍之巢穴",
    levels: "95–99", gsMin: 2600, gsBonusPerLap: 180, scale: 2.55, tier: 8,
    script: {
      ...baseParams, jobExp: 4.8, map: "prt_maze02", bgm: "labyrinth", mobExp: 3.8,
      waves: LABYRINTH_WAVES, mobCurve: curve(14),
      bosses: [
        { t: 180, id: "deviace" }, { t: 360, id: "strouf" },
        { t: 540, id: "kraken" },
      ],
    },
  },
];

function scaledScript(def, lapInfo) {
  const base = def.script;
  const hp = def.scale * lapInfo.hpMult;
  const atk = def.scale * lapInfo.atkMult;
  const script = {
    ...base, dungeon: def.key, lap: lapInfo.lap, cardGrade: lapInfo.cardGrade,
    mobHp: (base.mobHp ?? .791) * hp,
    mobAtk: (base.mobAtk ?? .857) * atk,
    mobExp: (base.mobExp ?? 2.5) * (1 + (lapInfo.lap - 1) * .15),
  };
  if (base.mobCurve) {
    script.mobCurve = { ...base.mobCurve, mult: base.mobCurve.mult * hp };
  }
  return script;
}

// Stage scripts keyed by stage id, merged into the game's stage table.
export const DUNGEON_SCRIPTS = {};
// Menu entries in unlock order (dungeon by dungeon, lap by lap): 12 total.
export const DUNGEON_STAGE_ENTRIES = [];
for (const def of DUNGEON_DEFS) {
  for (const lapInfo of DUNGEON_LAPS) {
    const id = `${def.key}_lap${lapInfo.lap}`;
    DUNGEON_SCRIPTS[id] = scaledScript(def, lapInfo);
    DUNGEON_STAGE_ENTRIES.push(Object.freeze({
      id,
      name: `${def.name}・${LAP_NAMES[lapInfo.lap - 1]}`,
      place: def.place,
      levels: def.levels,
      tier: def.tier,
      gsMin: def.gsMin + (lapInfo.lap - 1) * def.gsBonusPerLap,
      dungeon: true,
      lap: lapInfo.lap,
      cardGrade: lapInfo.cardGrade,
      // Very first dungeon entry: GS gate only (no MVP prerequisite), same
      // as each chapter's first stage. Menu placement chains after chapter
      // 5 via `after` in main; the rest chain entry by entry.
      ...(def === DUNGEON_DEFS[0] && lapInfo.lap === 1 ? { prereq: null } : {}),
    }));
  }
}

// Chinese display names for dungeon bosses (generic fallback).
export const DUNGEON_BOSS_NAMES = Object.freeze({
  ghostring: "幽靈波利", deviling: "小惡魔", dark_lord: "黑暗之王",
  deviace: "迪維亞斯", strouf: "斯托羅夫", kraken: "海怪克拉肯",
});

// Stage-specific boss display names, keyed by stage key without the _lapN
// suffix (same convention as chapters 3-5).
export const DUNGEON_STAGE_BOSS_NAMES = Object.freeze({
  dg_castle: Object.freeze({
    ghostring: "古堡幽影", deviling: "古堡小惡魔",
    dark_lord: "惡魔古堡・黑暗之王",
  }),
  dg_dragon: Object.freeze({
    deviace: "龍巢守衛", strouf: "龍巢深海獸",
    kraken: "龍之巢穴・海怪克拉肯",
  }),
});
