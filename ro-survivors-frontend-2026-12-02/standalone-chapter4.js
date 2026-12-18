// Chapter 4 「龍族與諸神黃昏」 (Pudding expansion, written from scratch).
// Six stages reusing existing maps/monsters/bosses (no dragon/angel/ice
// boss assets exist upstream, so the closest thematic bosses are reused),
// each in 1-6 laps （周目）. Higher laps scale monster HP/attack; gear tier
// is T9 in laps 1-3 and T10 in laps 4-6. Cards dropped in lap N are grade
// N-1 variants （原版/改1..改5) via the shared cardGrade mechanism.
import { GLAST_HEIM_WAVES } from "./standalone-glast-heim.js";
import { PYRAMID_WAVES } from "./standalone-pyramid.js";
import { LABYRINTH_WAVES } from "./standalone-labyrinth.js";
import { ORC_VILLAGE_WAVES } from "./standalone-orc-village.js";

export const CHAPTER4_LAPS = Object.freeze([1, 2, 3, 4, 5, 6].map(lap =>
  Object.freeze({
    lap,
    hpMult: 1.18 ** (lap - 1),
    atkMult: 1.10 ** (lap - 1),
    tier: lap <= 3 ? 9 : 10,
    // Lap 2-3 T9 drops may upgrade to T10 (parameter only this batch;
    // the drop-upgrade roll is not implemented yet).
    tierUpgradeChance: lap === 2 ? .01 : lap === 3 ? .03 : 0,
    cardGrade: lap - 1,
    gsBonus: (lap - 1) * 200,
  })));

// T9 set bonus design (parameters only, same as chapter 3: the engine has
// no set system yet, so the stat effect waits for a verified hook point
// in the stat calculation — saves are not touched).
export const CHAPTER4_SET_BONUS = Object.freeze({
  name: "龍族與諸神黃昏套裝",
  minTier: 9,
  pieces: Object.freeze([
    Object.freeze({ count: 3, atkPct: 8, hpPct: 8 }),
    Object.freeze({ count: 5, atkPct: 18, hpPct: 18, critPct: 8 }),
  ]),
});

const LAP_NAMES = ["一週目", "二週目", "三週目", "四週目", "五週目", "六週目"];

const ramp = { hp: .104, damage: .3, gems: .25, full: 450, early: { hp: .24, until: 60 } };
const curve = mult => ({ like: "payon_cave", mult: 1.3 * 1.15 * 1.1 * 1.12 ** mult, hpMult: 1.1 });
const baseParams = {
  runLength: 720, mvpTime: 180, jobCap: 100, jobExp: 5, ramp,
  climb: 2.059, hpClimb: 2.091, mobHp: .791, mobAtk: .857, mobDmg: .75, gemExp: 1.6,
};

// Cold/deep-water pool for the frozen city (closest existing ice-adjacent
// monsters; no dedicated ice monsters upstream).
const FROST_WAVES = [
  { from: 0, to: 90, pool: ["vadon", "cornutus", "marse"], perSecond: 1.3, maxAlive: 58 },
  { from: 90, to: 180, pool: ["cornutus", "marse", "obeaune", "marine_sphere"], perSecond: 2, maxAlive: 92 },
  { from: 180, to: 360, pool: ["marse", "obeaune", "phen", "marine_sphere"], perSecond: 2.8, maxAlive: 135 },
  { from: 360, to: 540, pool: ["obeaune", "phen", "merman", "marine_sphere"], perSecond: 3.6, maxAlive: 190 },
  { from: 540, to: 720, pool: ["phen", "merman", "obeaune", "marse"], perSecond: 4.2, maxAlive: 225 },
];

const STAGE_DEFS = [
  {
    key: "ch4_dragon", name: "龍之巢穴・深淵", place: "第四章・龍族與諸神黃昏",
    levels: "97–99", gsMin: 3200, scale: 2.7,
    script: {
      ...baseParams, map: "prt_maze02", bgm: "labyrinth", mobExp: 3.8,
      waves: LABYRINTH_WAVES, mobCurve: curve(14),
      bosses: [
        { t: 180, id: "deviace" }, { t: 360, id: "strouf" },
        { t: 540, id: "kraken" },
      ],
    },
  },
  {
    key: "ch4_valhalla_yard", name: "英靈神殿・庭院", place: "第四章・龍族與諸神黃昏",
    levels: "97–99", gsMin: 3450, scale: 2.95,
    script: {
      ...baseParams, map: "gef_fild10", bgm: "orc_village", mobExp: 3.95,
      waves: ORC_VILLAGE_WAVES, mobCurve: curve(15),
      bosses: [
        { t: 180, id: "angeling" }, { t: 360, id: "ghostring" },
        { t: 540, id: "moonlight" },
      ],
    },
  },
  {
    key: "ch4_valhalla_hall", name: "英靈神殿・內部", place: "第四章・龍族與諸神黃昏",
    levels: "98–99", gsMin: 3700, scale: 3.2,
    script: {
      ...baseParams, map: "prt_throne", bgm: "prontera", mobExp: 4.1,
      waves: GLAST_HEIM_WAVES, mobCurve: curve(16),
      bosses: [
        { t: 180, id: "angeling" }, { t: 360, id: "deviling" },
        { t: 540, id: "eddga" },
      ],
    },
  },
  {
    key: "ch4_nidhogg", name: "尼德霍格之巢", place: "第四章・龍族與諸神黃昏",
    levels: "98–99", gsMin: 3950, scale: 3.5,
    script: {
      ...baseParams, map: "gl_chyard", bgm: "glast_heim", mobExp: 4.25,
      waves: GLAST_HEIM_WAVES, mobCurve: curve(17),
      bosses: [
        { t: 180, id: "skeleton_general" }, { t: 360, id: "abysmal_knight" },
        { t: 540, id: "dark_lord" },
      ],
    },
  },
  {
    key: "ch4_odin", name: "奧丁神殿", place: "第四章・龍族與諸神黃昏",
    levels: "99", gsMin: 4200, scale: 3.8,
    script: {
      ...baseParams, map: "lhz_dun01", bgm: "glast_heim", mobExp: 4.4,
      waves: PYRAMID_WAVES, mobCurve: curve(18),
      bosses: [
        { t: 180, id: "ghostring" }, { t: 360, id: "angeling" },
        { t: 540, id: "baphomet" },
      ],
    },
  },
  {
    key: "ch4_frost", name: "冰封之城", place: "第四章・龍族與諸神黃昏",
    levels: "99", gsMin: 4450, scale: 4.1,
    script: {
      ...baseParams, map: "byalan_field", bgm: "byalan", mobExp: 4.6,
      waves: FROST_WAVES, mobCurve: curve(19),
      bosses: [
        { t: 180, id: "deviace" }, { t: 360, id: "angeling" },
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
    ...base, chapter: 4, lap: lapInfo.lap, cardGrade: lapInfo.cardGrade,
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
export const CHAPTER4_SCRIPTS = {};
// Menu entries in unlock order (lap by lap, stage by stage).
export const CHAPTER4_STAGE_ENTRIES = [];
for (const lapInfo of CHAPTER4_LAPS) {
  for (const def of STAGE_DEFS) {
    const id = `${def.key}_lap${lapInfo.lap}`;
    CHAPTER4_SCRIPTS[id] = scaledScript(def, lapInfo);
    CHAPTER4_STAGE_ENTRIES.push(Object.freeze({
      id,
      name: `${def.name}・${LAP_NAMES[lapInfo.lap - 1]}`,
      place: def.place,
      levels: def.levels,
      tier: lapInfo.tier,
      gsMin: def.gsMin + lapInfo.gsBonus,
      chapter: 4,
      lap: lapInfo.lap,
      cardGrade: lapInfo.cardGrade,
      // First stage of lap 1: GS gate only (no MVP prerequisite), same as
      // chapters 2-3. Menu placement still chains after chapter 3 via `after`.
      ...(lapInfo.lap === 1 && def === STAGE_DEFS[0] ? { prereq: null } : {}),
    }));
  }
}

// Chinese display names for chapter 4 bosses.
export const CHAPTER4_BOSS_NAMES = Object.freeze({
  deviace: "迪維亞斯", strouf: "斯托羅夫", kraken: "海怪克拉肯",
  angeling: "天使波利", ghostring: "幽靈波利", moonlight: "月夜貓",
  deviling: "小惡魔", eddga: "虎王",
  skeleton_general: "骷髏將軍", abysmal_knight: "深淵騎士",
  dark_lord: "黑暗之王", baphomet: "巴風特",
});

// Stage-specific boss display names (see chapter 5 file for why): keyed by
// stage key without the _lapN suffix; stage-select UI checks here first.
export const CHAPTER4_STAGE_BOSS_NAMES = Object.freeze({
  ch4_dragon: Object.freeze({
    deviace: "龍巢深海守衛", strouf: "龍巢斯托羅夫",
    kraken: "龍之巢穴・深淵海怪",
  }),
  ch4_valhalla_yard: Object.freeze({
    angeling: "庭院小天使", ghostring: "庭院幽光",
    moonlight: "英靈神殿庭院・月夜貓",
  }),
  ch4_valhalla_hall: Object.freeze({
    angeling: "神殿小天使", deviling: "神殿小惡魔",
    eddga: "英靈神殿內部・虎王",
  }),
  ch4_nidhogg: Object.freeze({
    skeleton_general: "龍巢骷髏將軍", abysmal_knight: "龍巢深淵騎士",
    dark_lord: "尼德霍格之巢・黑暗之王",
  }),
  ch4_odin: Object.freeze({
    ghostring: "奧丁神殿幽影", angeling: "奧丁神殿小天使",
    baphomet: "奧丁神殿・巴風特",
  }),
  ch4_frost: Object.freeze({
    deviace: "冰封之城深海守衛", angeling: "冰封之城小天使",
    kraken: "冰封之城・海怪克拉肯",
  }),
});
