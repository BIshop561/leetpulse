export const XP_PER_LEVEL = 100;

export interface LevelProgress {
  level: number;
  xp: number;
  currentLevelXp: number;
  xpForNextLevel: number;
  xpToNextLevel: number;
  nextLevelTotalXp: number;
  progressPercent: number;
}

/**
 * Clamps invalid, missing, or negative XP values to a non-negative integer so
 * level and progress calculations never produce NaN or levels below 1.
 */
export function normalizeXp(xp: number | null | undefined): number {
  if (typeof xp !== "number" || !Number.isFinite(xp) || xp <= 0) {
    return 0;
  }
  return Math.floor(xp);
}

/**
 * FR-3.3: Derives the learner's 1-based level directly from cumulative XP.
 * Every 100 XP advances the learner by one level (0-99 -> L1, 100-199 -> L2, ...).
 */
export function getLevelFromXp(xp: number | null | undefined): number {
  const safeXp = normalizeXp(xp);
  return Math.floor(safeXp / XP_PER_LEVEL) + 1;
}

/**
 * FR-3.3: Computes the learner's level and progress metrics toward the next
 * level for display on the dashboard and profile pages.
 */
export function getLevelProgress(xp: number | null | undefined): LevelProgress {
  const safeXp = normalizeXp(xp);
  const level = Math.floor(safeXp / XP_PER_LEVEL) + 1;
  const currentLevelXp = safeXp % XP_PER_LEVEL;
  const xpToNextLevel = XP_PER_LEVEL - currentLevelXp;
  const nextLevelTotalXp = level * XP_PER_LEVEL;
  const progressPercent = Math.round((currentLevelXp / XP_PER_LEVEL) * 100);

  return {
    level,
    xp: safeXp,
    currentLevelXp,
    xpForNextLevel: XP_PER_LEVEL,
    xpToNextLevel,
    nextLevelTotalXp,
    progressPercent,
  };
}
