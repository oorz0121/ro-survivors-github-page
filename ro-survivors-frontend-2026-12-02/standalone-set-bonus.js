// Tier set bonuses for chapters 3-5 (Pudding expansion, from scratch).
// Counts equipped pieces whose tier is at least a set's minTier
// (T8/T9/T10, parameters defined in the chapter modules) and applies only
// the highest set that reaches its first threshold: 3 pieces grant
// ATK/HP %, 5 pieces grant the larger ATK/HP % plus crit chance.
// Pure calculation over a tiers array so it can be unit-tested in Node;
// the main bundle feeds it the equipped pieces' effective tiers and calls
// applySetBonus inside the loadout stat closures (battle + character
// window share that path). Nothing is written to the save.
import { CHAPTER3_SET_BONUS } from "./standalone-chapter3.js";
import { CHAPTER4_SET_BONUS } from "./standalone-chapter4.js";
import { CHAPTER5_SET_BONUS } from "./standalone-chapter5.js";

export const SET_BONUSES = Object.freeze([
  CHAPTER3_SET_BONUS, CHAPTER4_SET_BONUS, CHAPTER5_SET_BONUS,
]);

// Status for a list of equipped tiers, e.g. [10, 10, 9, 8, 3].
// Returns the highest set reaching 3 pieces with its active threshold, or
// (when none reaches 3) the set with the most qualifying pieces so the UI
// can show progress. `active` is null until a threshold is reached.
export function equippedSetStatus(tiers) {
  const list = (tiers ?? []).filter(tier => Number.isFinite(tier));
  let best = null;
  for (const set of SET_BONUSES) {
    const count = list.filter(tier => tier >= set.minTier).length;
    const active = [...set.pieces].reverse()
      .find(piece => count >= piece.count) ?? null;
    const status = { set, count, active };
    if (!best) { best = status; continue; }
    const bestReached = best.active ? 1 : 0;
    const reached = active ? 1 : 0;
    if (reached !== bestReached ? reached > bestReached
      : reached ? set.minTier > best.set.minTier
      : count > best.count) best = status;
  }
  const next = best.set.pieces.find(piece => best.count < piece.count) ?? null;
  return { ...best, next };
}

// Applies the active set bonus to a stats object in place. ATK % covers
// both atk and matk so magic jobs benefit equally; HP % scales maxHp;
// critPct is percentage points added to critChance (a 0-1 fraction).
// Returns the status that was applied.
export function applySetBonus(stats, tiers) {
  const status = equippedSetStatus(tiers);
  const piece = status.active;
  if (piece && stats) {
    const atkMult = 1 + (piece.atkPct ?? 0) / 100;
    if (Number.isFinite(stats.atk)) stats.atk *= atkMult;
    if (Number.isFinite(stats.matk)) stats.matk *= atkMult;
    if (Number.isFinite(stats.maxHp)) {
      stats.maxHp *= 1 + (piece.hpPct ?? 0) / 100;
    }
    if (piece.critPct && Number.isFinite(stats.critChance)) {
      stats.critChance += piece.critPct / 100;
    }
  }
  return status;
}

// One-line Chinese summary for the character window, e.g.
// 「古代遺跡與神域套裝 T10：5 件（5件 ATK/HP+22%、暴擊+10%）」or progress
// 「暗黑之地套裝 T8：2/3 件」when no threshold is reached yet. Returns ""
// when no equipped piece is T8 or above.
export function setBonusText(tiers) {
  const { set, count, active, next } = equippedSetStatus(tiers);
  if (!count) return "";
  if (!active) return `${set.name} T${set.minTier}：${count}/${next.count} 件`;
  const parts = [`ATK/HP+${active.atkPct}%`];
  if (active.critPct) parts.push(`暴擊+${active.critPct}%`);
  const suffix = next ? `，再 ${next.count - count} 件升級` : "";
  return `${set.name} T${set.minTier}：${count} 件（${active.count}件 ${parts.join("、")}${suffix}）`;
}
