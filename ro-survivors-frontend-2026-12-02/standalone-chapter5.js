// Chapter 5 「古代遺跡與神域」 (Pudding expansion, written from scratch).
// Six stages reusing existing maps/monsters/bosses, each in 1-6 laps
// （周目）. Higher laps scale monster HP/attack; gear tier is T10 in every
// lap, with a small chance per gear drop to upgrade to the enhanced
// 「T10・第五章」 form (effective tier 11). Cards dropped in lap N are
// grade N-1 variants （原版/改1..改5) via the shared cardGrade mechanism.
import { GLAST_HEIM_WAVES } from "./standalone-glast-heim.js";
import { PYRAMID_WAVES } from "./standalone-pyramid.js";
import { LABYRINTH_WAVES } from "./standalone-labyrinth.js";
import { ORC_VILLAGE_WAVES } from "./standalone-orc-village.js";

export const CHAPTER5_LAPS = Object.freeze([1, 2, 3, 4, 5, 6].map(lap =>
  Object.freeze({
    lap,
    hpMult: 1.18 ** (lap - 1),
    atkMult: 1.10 ** (lap - 1),
    tier: 10,
    cardGrade: lap - 1,
    gsBonus: (lap - 1) * 250,
  })));

// Enhanced 「T10・第五章」 drops: design target is effective tier 11,
// whole piece x1.08 and extra affixes x1.3. Implemented as tier 11 at the
// gear-drop point (affixes are rolled with tier 11, base stats use the
// tier-11 row of the gear tier table: weaponMult x1.1 and mult 11/10 vs
// T10, close to the x1.08 target; exact affix x1.3 is not applied on top).
// Chance per gear drop rises with lap; no daily cap in this local version.
export const CHAPTER5_T10_ENHANCED = Object.freeze({
  name: "T10・第五章",
  effectiveTier: 11,
  wholeMult: 1.08,
  affixMult: 1.3,
  chanceByLap: Object.freeze([.005, .01, .015, .02, .03, .05]),
});

// Returns the enhanced tier when a chapter 5 gear drop rolls the upgrade,
// otherwise null. `roll` is a [0,1) random value supplied by the caller.
export function chapter5EnhancedTier(stageId, roll) {
  const match = /^ch5_.*_lap([1-6])$/.exec(stageId ?? "");
  if (!match) return null;
  const chance = CHAPTER5_T10_ENHANCED.chanceByLap[Number(match[1]) - 1];
  return roll < chance ? CHAPTER5_T10_ENHANCED.effectiveTier : null;
}

// T10 set bonus design (parameters only, same as chapters 3-4: the engine
// has no set system yet, so the stat effect waits for a verified hook
// point in the stat calculation — saves are not touched).
export const CHAPTER5_SET_BONUS = Object.freeze({
  name: "古代遺跡與神域套裝",
  minTier: 10,
  pieces: Object.freeze([
    Object.freeze({ count: 3, atkPct: 10, hpPct: 10 }),
    Object.freeze({ count: 5, atkPct: 22, hpPct: 22, critPct: 10 }),
  ]),
});

const LAP_NAMES = ["一週目", "二週目", "三週目", "四週目", "五週目", "六週目"];

const ramp = { hp: .104, damage: .3, gems: .25, full: 450, early: { hp: .24, until: 60 } };
const curve = mult => ({ like: "payon_cave", mult: 1.3 * 1.15 * 1.1 * 1.12 ** mult, hpMult: 1.1 });
const baseParams = {
  runLength: 720, mvpTime: 180, jobCap: 100, jobExp: 5.5, ramp,
  climb: 2.059, hpClimb: 2.091, mobHp: .791, mobAtk: .857, mobDmg: .75, gemExp: 1.7,
};

const STAGE_DEFS = [
  {
    key: "ch5_juno_lab", name: "朱諾中央研究所", place: "第五章・古代遺跡與神域",
    levels: "99", gsMin: 6000, scale: 4.4,
    script: {
      ...baseParams, map: "lhz_dun01", bgm: "glast_heim", mobExp: 4.8,
      waves: GLAST_HEIM_WAVES, mobCurve: curve(20),
      bosses: [
        { t: 180, id: "abysmal_knight" }, { t: 360, id: "skeleton_general" },
        { t: 540, id: "doppelganger" },
      ],
    },
  },
  {
    key: "ch5_juno_hall", name: "朱諾中央研究所・大廳", place: "第五章・古代遺跡與神域",
    levels: "99", gsMin: 6300, scale: 4.7,
    script: {
      ...baseParams, map: "prt_throne", bgm: "prontera", mobExp: 5,
      waves: GLAST_HEIM_WAVES, mobCurve: curve(21),
      bosses: [
        { t: 180, id: "deviling" }, { t: 360, id: "ghostring" },
        { t: 540, id: "eddga" },
      ],
    },
  },
  {
    key: "ch5_angel", name: "天使神域", place: "第五章・古代遺跡與神域",
    levels: "99", gsMin: 6600, scale: 5,
    script: {
      ...baseParams, map: "gef_fild10", bgm: "orc_village", mobExp: 5.2,
      waves: ORC_VILLAGE_WAVES, mobCurve: curve(22),
      bosses: [
        { t: 180, id: "angeling" }, { t: 360, id: "ghostring" },
        { t: 540, id: "moonlight" },
      ],
    },
  },
  {
    key: "ch5_rift", name: "次元裂縫", place: "第五章・古代遺跡與神域",
    levels: "99", gsMin: 6900, scale: 5.3,
    script: {
      ...baseParams, map: "prt_maze02", bgm: "labyrinth", mobExp: 5.4,
      waves: LABYRINTH_WAVES, mobCurve: curve(23),
      bosses: [
        { t: 180, id: "ghostring" }, { t: 360, id: "deviling" },
        { t: 540, id: "baphomet" },
      ],
    },
  },
  {
    key: "ch5_sand_outer", name: "沙之王朝・外圍", place: "第五章・古代遺跡與神域",
    levels: "99", gsMin: 7200, scale: 5.6,
    script: {
      ...baseParams, map: "pyramid", bgm: "glast", mobExp: 5.6,
      waves: PYRAMID_WAVES, mobCurve: curve(24),
      bosses: [
        { t: 180, id: "skeleton_general" }, { t: 360, id: "abysmal_knight" },
        { t: 540, id: "osiris" },
      ],
    },
  },
  {
    key: "ch5_sand_throne", name: "沙之王朝・王座", place: "第五章・古代遺跡與神域",
    levels: "99", gsMin: 7500, scale: 5.9,
    script: {
      ...baseParams, map: "pyramid", bgm: "glast_heim", mobExp: 5.8,
      waves: PYRAMID_WAVES, mobCurve: curve(25),
      bosses: [
        { t: 180, id: "osiris" }, { t: 360, id: "baphomet" },
        { t: 540, id: "dark_lord" },
      ],
    },
  },
];

function scaledScript(def, lapInfo) {
  const base = def.script;
  const hp = def.scale * lapInfo.hpMult;
  const atk = def.scale * lapInfo.atkMult;
  const script = {
    ...base, chapter: 5, lap: lapInfo.lap, cardGrade: lapInfo.cardGrade,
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
export const CHAPTER5_SCRIPTS = {};
// Menu entries in unlock order (lap by lap, stage by stage).
export const CHAPTER5_STAGE_ENTRIES = [];
for (const lapInfo of CHAPTER5_LAPS) {
  for (const def of STAGE_DEFS) {
    const id = `${def.key}_lap${lapInfo.lap}`;
    CHAPTER5_SCRIPTS[id] = scaledScript(def, lapInfo);
    CHAPTER5_STAGE_ENTRIES.push(Object.freeze({
      id,
      name: `${def.name}・${LAP_NAMES[lapInfo.lap - 1]}`,
      place: def.place,
      levels: def.levels,
      tier: lapInfo.tier,
      gsMin: def.gsMin + lapInfo.gsBonus,
      chapter: 5,
      lap: lapInfo.lap,
      cardGrade: lapInfo.cardGrade,
      // First stage of lap 1: GS gate only (no MVP prerequisite), same as
      // chapters 2-4. Menu placement still chains after chapter 4 via `after`.
      ...(lapInfo.lap === 1 && def === STAGE_DEFS[0] ? { prereq: null } : {}),
    }));
  }
}

// Chinese display names for chapter 5 bosses (generic fallback).
export const CHAPTER5_BOSS_NAMES = Object.freeze({
  abysmal_knight: "深淵騎士", skeleton_general: "骷髏將軍",
  doppelganger: "死靈", deviling: "小惡魔", ghostring: "幽靈波利",
  eddga: "虎王", angeling: "天使波利", moonlight: "月夜貓",
  baphomet: "巴風特", osiris: "歐西里斯", dark_lord: "黑暗之王",
});

// Stage-specific boss display names, keyed by stage key (without the
// _lapN suffix). The same monster id is reused across stages/chapters, so
// the generic table alone cannot give each stage its own MVP name; the
// stage-select UI looks here first when it knows the stage.
export const CHAPTER5_STAGE_BOSS_NAMES = Object.freeze({
  ch5_juno_lab: Object.freeze({
    abysmal_knight: "研究所守衛騎士", skeleton_general: "實驗體將軍",
    doppelganger: "朱諾研究所・失控實驗體",
  }),
  ch5_juno_hall: Object.freeze({
    deviling: "大廳巡邏魔", ghostring: "大廳幽影",
    eddga: "中央研究所・大廳守護獸",
  }),
  ch5_angel: Object.freeze({
    angeling: "神域小天使", ghostring: "神域幽光",
    moonlight: "天使神域・月光守護者",
  }),
  ch5_rift: Object.freeze({
    ghostring: "裂縫幽影", deviling: "裂縫小惡魔",
    baphomet: "次元裂縫・魔王甦醒",
  }),
  ch5_sand_outer: Object.freeze({
    skeleton_general: "王朝骷髏將軍", abysmal_knight: "王朝深淵騎士",
    osiris: "沙之王朝・外圍守墓王",
  }),
  ch5_sand_throne: Object.freeze({
    osiris: "沙之王朝・先王", baphomet: "王座魔神",
    dark_lord: "沙之王朝・最終王座",
  }),
});
