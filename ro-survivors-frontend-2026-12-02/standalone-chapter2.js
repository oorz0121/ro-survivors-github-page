// Chapter 2 「夢魘與深淵」 (Pudding expansion, written from scratch).
// Five stages reusing existing maps/monsters/bosses, each in 1-6 laps
// （周目）. Higher laps scale monster HP/attack and raise the gear tier
// (lap 1-2: T6, lap 3-4: T7, lap 5-6: T8). Cards dropped in lap N are
// grade N-1 variants （原版/改1..改5) with effect x(grade+1); variant card
// ids are registered in the soul_linker bundle from CHAPTER2_CARD_MONSTERS.
import { GEFFEN_DUNGEON_STAGE } from "./standalone-geffen-dungeon.js";
import { CLOCK_TOWER_STAGE } from "./standalone-clock-tower.js";
import { LABYRINTH_WAVES } from "./standalone-labyrinth.js";
import { GLAST_HEIM_WAVES } from "./standalone-glast-heim.js";

export const CHAPTER2_LAPS = Object.freeze([1, 2, 3, 4, 5, 6].map(lap =>
  Object.freeze({
    lap,
    hpMult: 1.18 ** (lap - 1),
    atkMult: 1.10 ** (lap - 1),
    tier: lap <= 2 ? 6 : lap <= 4 ? 7 : 8,
    cardGrade: lap - 1,
    gsBonus: (lap - 1) * 120,
  })));

const LAP_NAMES = ["一週目", "二週目", "三週目", "四週目", "五週目", "六週目"];

// Variant card id for a base card and grade 1-5. Grade 0 is the base card.
export const chapter2CardVariantId = (baseId, grade) =>
  grade === 0 ? baseId : 900000 + (baseId - 4000) * 10 + grade;

const ramp = { hp: .104, damage: .3, gems: .25, full: 450, early: { hp: .24, until: 60 } };
const curve = mult => ({ like: "payon_cave", mult: 1.3 * 1.15 * 1.1 * 1.12 ** mult, hpMult: 1.1 });
const baseParams = {
  runLength: 720, mvpTime: 180, jobCap: 100, jobExp: 4, ramp,
  climb: 2.059, hpClimb: 2.091, mobHp: .791, mobAtk: .857, mobDmg: .75, gemExp: 1.4,
};

const ABYSS_WAVES = [
  { from: 0, to: 90, pool: ["vadon", "cornutus", "marse"], perSecond: 1.3, maxAlive: 58 },
  { from: 90, to: 180, pool: ["cornutus", "marse", "obeaune", "marine_sphere"], perSecond: 2, maxAlive: 92 },
  { from: 180, to: 360, pool: ["marse", "obeaune", "phen", "marine_sphere"], perSecond: 2.8, maxAlive: 135 },
  { from: 360, to: 540, pool: ["obeaune", "phen", "merman", "marine_sphere"], perSecond: 3.6, maxAlive: 190 },
  { from: 540, to: 720, pool: ["phen", "merman", "obeaune", "marse"], perSecond: 4.2, maxAlive: 225 },
];

const STAGE_DEFS = [
  {
    key: "ch2_geffen", name: "吉芬地下迷宮", place: "第二章・夢魘與深淵",
    levels: "71–76", gsMin: 650, scale: 1.0,
    script: GEFFEN_DUNGEON_STAGE,
  },
  {
    key: "ch2_clock", name: "時計塔地下", place: "第二章・夢魘與深淵",
    levels: "77–82", gsMin: 700, scale: 1.15,
    script: CLOCK_TOWER_STAGE,
  },
  {
    key: "ch2_abyss", name: "深淵之湖", place: "第二章・夢魘與深淵",
    levels: "83–88", gsMin: 750, scale: 1.3,
    script: {
      ...baseParams, map: "byalan_field", bgm: "byalan", mobExp: 2.7,
      waves: ABYSS_WAVES, mobCurve: curve(7),
      bosses: [
        { t: 180, id: "deviace" }, { t: 360, id: "strouf" },
        { t: 540, id: "kraken" },
      ],
    },
  },
  {
    key: "ch2_glast", name: "克雷斯特漢姆修道院", place: "第二章・夢魘與深淵",
    levels: "89–94", gsMin: 800, scale: 1.45,
    script: {
      ...baseParams, map: "gl_chyard", bgm: "glast_heim", mobExp: 2.85,
      waves: GLAST_HEIM_WAVES, mobCurve: curve(8),
      bosses: [
        { t: 180, id: "skeleton_general" }, { t: 360, id: "abysmal_knight" },
        { t: 540, id: "dark_lord" },
      ],
    },
  },
  {
    key: "ch2_niflheim", name: "尼芙菲姆原野", place: "第二章・夢魘與深淵",
    levels: "95–99", gsMin: 850, scale: 1.6,
    script: {
      ...baseParams, map: "prt_maze02", bgm: "labyrinth", mobExp: 3,
      waves: LABYRINTH_WAVES, mobCurve: curve(9),
      bosses: [
        { t: 180, id: "vagabond_wolf" }, { t: 360, id: "ghostring" },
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
    ...base, chapter: 2, lap: lapInfo.lap, cardGrade: lapInfo.cardGrade,
    mobHp: (base.mobHp ?? .791) * hp,
    mobAtk: (base.mobAtk ?? .857) * atk,
    mobExp: (base.mobExp ?? 2.5) * (1 + (lapInfo.lap - 1) * .15),
  };
  if (base.mobCurve) {
    script.mobCurve = { ...base.mobCurve, mult: base.mobCurve.mult * hp };
  }
  if (base.bossHp) {
    script.bossHp = Object.fromEntries(
      Object.entries(base.bossHp).map(([id, value]) => [id, Math.round(value * hp)]));
  }
  return script;
}

// Stage scripts keyed by stage id, merged into the game's stage table.
export const CHAPTER2_SCRIPTS = {};
// Menu entries in unlock order (lap by lap, stage by stage).
export const CHAPTER2_STAGE_ENTRIES = [];
for (const lapInfo of CHAPTER2_LAPS) {
  for (const def of STAGE_DEFS) {
    const id = `${def.key}_lap${lapInfo.lap}`;
    CHAPTER2_SCRIPTS[id] = scaledScript(def, lapInfo);
    CHAPTER2_STAGE_ENTRIES.push(Object.freeze({
      id,
      name: `${def.name}・${LAP_NAMES[lapInfo.lap - 1]}`,
      place: def.place,
      levels: def.levels,
      tier: lapInfo.tier,
      gsMin: def.gsMin + lapInfo.gsBonus,
      chapter: 2,
      lap: lapInfo.lap,
      cardGrade: lapInfo.cardGrade,
      // First stage of lap 1: GS gate only (no MVP prerequisite), so a
      // single-player save can enter chapter 2 without clearing biolab.
      // Menu placement still chains after biolab via `after` in main.
      ...(lapInfo.lap === 1 && def === STAGE_DEFS[0] ? { prereq: null } : {}),
    }));
  }
}

// Monsters whose cards get grade 1-5 variants registered.
export const CHAPTER2_REGISTERED_VARIANTS = new Set();

export const CHAPTER2_CARD_MONSTERS = Object.freeze([...new Set(
  Object.values(CHAPTER2_SCRIPTS).flatMap(script => [
    ...script.waves.flatMap(wave => wave.pool),
    ...script.bosses.map(boss => boss.id),
  ]))]);

// Chinese display names for chapter 2 bosses (stage cards/detail use these
// instead of the generic translation dictionary, which lacks some names).
export const CHAPTER2_BOSS_NAMES = Object.freeze({
  nightmare_lord: "夢魘領主", mighty_deviruchi: "強大小惡魔",
  doppelganger: "死靈",
  angry_clock: "憤怒古鐘魔", c_tower_manager: "鐘塔守護者",
  timeholder: "時間支配者",
  deviace: "迪維亞斯", strouf: "斯托羅夫", kraken: "海怪克拉肯",
  skeleton_general: "骷髏將軍", abysmal_knight: "深淵騎士",
  dark_lord: "黑暗之王",
  vagabond_wolf: "流浪之狼", ghostring: "幽靈波利", baphomet: "巴風特",
});
