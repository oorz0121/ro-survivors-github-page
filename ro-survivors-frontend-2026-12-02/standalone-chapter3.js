// Chapter 3 「暗黑之地」 (Pudding expansion, written from scratch).
// Four stages reusing existing dark maps/monsters/bosses, each in 1-6 laps
// （周目）. Higher laps scale monster HP/attack; gear tier is T8 in every lap.
// Cards dropped in lap N are grade N-1 variants （原版/改1..改5) via the
// shared cardGrade mechanism registered for chapter 2.
import { GLAST_HEIM_WAVES } from "./standalone-glast-heim.js";
import { PYRAMID_WAVES } from "./standalone-pyramid.js";
import { LABYRINTH_WAVES } from "./standalone-labyrinth.js";

export const CHAPTER3_LAPS = Object.freeze([1, 2, 3, 4, 5, 6].map(lap =>
  Object.freeze({
    lap,
    hpMult: 1.18 ** (lap - 1),
    atkMult: 1.10 ** (lap - 1),
    tier: 8,
    cardGrade: lap - 1,
    gsBonus: (lap - 1) * 150,
  })));

// T8 set bonus design (parameters only this batch; the engine has no set
// system yet, so the stat effect lands next batch after a safe hook point
// in the stat calculation is verified — saves are not touched).
export const CHAPTER3_SET_BONUS = Object.freeze({
  name: "暗黑之地套裝",
  minTier: 8,
  pieces: Object.freeze([
    Object.freeze({ count: 3, atkPct: 5, hpPct: 5 }),
    Object.freeze({ count: 5, atkPct: 12, hpPct: 12, critPct: 5 }),
  ]),
});

const LAP_NAMES = ["一週目", "二週目", "三週目", "四週目", "五週目", "六週目"];

const ramp = { hp: .104, damage: .3, gems: .25, full: 450, early: { hp: .24, until: 60 } };
const curve = mult => ({ like: "payon_cave", mult: 1.3 * 1.15 * 1.1 * 1.12 ** mult, hpMult: 1.1 });
const baseParams = {
  runLength: 720, mvpTime: 180, jobCap: 100, jobExp: 4.5, ramp,
  climb: 2.059, hpClimb: 2.091, mobHp: .791, mobAtk: .857, mobDmg: .75, gemExp: 1.5,
};

const STAGE_DEFS = [
  {
    key: "ch3_outer", name: "暗黑神殿外圍", place: "第三章・暗黑之地",
    levels: "90–92", gsMin: 1600, scale: 1.8,
    script: {
      ...baseParams, map: "gl_chyard", bgm: "glast_heim", mobExp: 3.1,
      waves: GLAST_HEIM_WAVES, mobCurve: curve(10),
      bosses: [
        { t: 180, id: "ghostring" }, { t: 360, id: "deviling" },
        { t: 540, id: "dark_lord" },
      ],
    },
  },
  {
    key: "ch3_temple", name: "暗黑神殿", place: "第三章・暗黑之地",
    levels: "93–95", gsMin: 1750, scale: 2.0,
    script: {
      ...baseParams, map: "pyramid", bgm: "glast", mobExp: 3.25,
      waves: PYRAMID_WAVES, mobCurve: curve(11),
      bosses: [
        { t: 180, id: "deviling" }, { t: 360, id: "ghostring" },
        { t: 540, id: "osiris" },
      ],
    },
  },
  {
    key: "ch3_demon", name: "魔神殿", place: "第三章・暗黑之地",
    levels: "96–98", gsMin: 1900, scale: 2.2,
    script: {
      ...baseParams, map: "lhz_dun01", bgm: "glast_heim", mobExp: 3.4,
      waves: GLAST_HEIM_WAVES, mobCurve: curve(12),
      bosses: [
        { t: 180, id: "abysmal_knight" }, { t: 360, id: "doppelganger" },
        { t: 540, id: "baphomet" },
      ],
    },
  },
  {
    key: "ch3_morroc", name: "夢羅克魔王城", place: "第三章・暗黑之地",
    levels: "99", gsMin: 2050, scale: 2.45,
    script: {
      ...baseParams, map: "prt_maze02", bgm: "labyrinth", mobExp: 3.6,
      waves: LABYRINTH_WAVES, mobCurve: curve(13),
      bosses: [
        { t: 180, id: "doppelganger" }, { t: 360, id: "dark_lord" },
        { t: 540, id: "baphomet" },
      ],
    },
  },
];

function scaledScript(def, lapInfo) {
  const base = def.script;
  const hp = def.scale * lapInfo.hpMult;
  const atk = def.scale * lapInfo.atkMult;
  const script = {
    ...base, chapter: 3, lap: lapInfo.lap, cardGrade: lapInfo.cardGrade,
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
export const CHAPTER3_SCRIPTS = {};
// Menu entries in unlock order (lap by lap, stage by stage).
export const CHAPTER3_STAGE_ENTRIES = [];
for (const lapInfo of CHAPTER3_LAPS) {
  for (const def of STAGE_DEFS) {
    const id = `${def.key}_lap${lapInfo.lap}`;
    CHAPTER3_SCRIPTS[id] = scaledScript(def, lapInfo);
    CHAPTER3_STAGE_ENTRIES.push(Object.freeze({
      id,
      name: `${def.name}・${LAP_NAMES[lapInfo.lap - 1]}`,
      place: def.place,
      levels: def.levels,
      tier: lapInfo.tier,
      gsMin: def.gsMin + lapInfo.gsBonus,
      chapter: 3,
      lap: lapInfo.lap,
      cardGrade: lapInfo.cardGrade,
      // First stage of lap 1: GS gate only (no MVP prerequisite), same as
      // chapter 2. Menu placement still chains after chapter 2 via `after`.
      ...(lapInfo.lap === 1 && def === STAGE_DEFS[0] ? { prereq: null } : {}),
    }));
  }
}

// Chinese display names for chapter 3 bosses.
export const CHAPTER3_BOSS_NAMES = Object.freeze({
  ghostring: "幽靈波利", deviling: "小惡魔", dark_lord: "黑暗之王",
  osiris: "歐西里斯", abysmal_knight: "深淵騎士",
  doppelganger: "死靈", baphomet: "巴風特",
});

// Stage-specific boss display names (see chapter 5 file for why): keyed by
// stage key without the _lapN suffix; stage-select UI checks here first.
export const CHAPTER3_STAGE_BOSS_NAMES = Object.freeze({
  ch3_outer: Object.freeze({
    ghostring: "神殿外圍幽影", deviling: "神殿外圍小惡魔",
    dark_lord: "暗黑神殿外圍・黑暗之王",
  }),
  ch3_temple: Object.freeze({
    deviling: "暗黑神殿祭司魔", ghostring: "暗黑神殿幽影",
    osiris: "暗黑神殿・歐西里斯",
  }),
  ch3_demon: Object.freeze({
    abysmal_knight: "魔神殿深淵騎士", doppelganger: "魔神殿死靈",
    baphomet: "魔神殿・巴風特",
  }),
  ch3_morroc: Object.freeze({
    doppelganger: "魔王城死靈", dark_lord: "魔王城黑暗之王",
    baphomet: "夢羅克魔王城・巴風特",
  }),
});
