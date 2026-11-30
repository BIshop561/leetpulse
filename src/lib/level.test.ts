import { describe, it, expect } from "vitest";
import {
  XP_PER_LEVEL,
  normalizeXp,
  getLevelFromXp,
  getLevelProgress,
} from "./level";

describe("level progression helpers (FR-3.3)", () => {
  // TC-58: New learner with 0 XP (and invalid/negative inputs) starts at Level 1 with 0% progress
  it("starts a learner with 0 XP at level 1 with 0% progress (TC-58)", () => {
    expect(getLevelFromXp(0)).toBe(1);
    expect(getLevelProgress(0)).toEqual({
      level: 1,
      xp: 0,
      currentLevelXp: 0,
      xpForNextLevel: XP_PER_LEVEL,
      xpToNextLevel: 100,
      nextLevelTotalXp: 100,
      progressPercent: 0,
    });
  });

  it("clamps negative, missing, or non-finite XP safely to 0 (TC-58)", () => {
    expect(normalizeXp(-25)).toBe(0);
    expect(normalizeXp(null)).toBe(0);
    expect(normalizeXp(undefined)).toBe(0);
    expect(normalizeXp(Number.NaN)).toBe(0);
    expect(normalizeXp(Number.POSITIVE_INFINITY)).toBe(0);
    expect(getLevelFromXp(-10)).toBe(1);
  });

  // TC-59: Partial XP within a level reports accurate remaining XP and percentage
  it("computes in-level progress and remaining XP accurately (TC-59)", () => {
    expect(getLevelProgress(45)).toEqual({
      level: 1,
      xp: 45,
      currentLevelXp: 45,
      xpForNextLevel: 100,
      xpToNextLevel: 55,
      nextLevelTotalXp: 100,
      progressPercent: 45,
    });

    expect(getLevelProgress(265)).toEqual({
      level: 3,
      xp: 265,
      currentLevelXp: 65,
      xpForNextLevel: 100,
      xpToNextLevel: 35,
      nextLevelTotalXp: 300,
      progressPercent: 65,
    });
  });

  // TC-60: Exact threshold boundaries advance level cleanly, including levels above 3
  it("advances to the next level on exact XP boundaries including levels above 3 (TC-60)", () => {
    expect(getLevelFromXp(99)).toBe(1);
    expect(getLevelProgress(100)).toEqual({
      level: 2,
      xp: 100,
      currentLevelXp: 0,
      xpForNextLevel: 100,
      xpToNextLevel: 100,
      nextLevelTotalXp: 200,
      progressPercent: 0,
    });

    expect(getLevelFromXp(200)).toBe(3);
    expect(getLevelFromXp(300)).toBe(4);
    expect(getLevelProgress(450)).toEqual({
      level: 5,
      xp: 450,
      currentLevelXp: 50,
      xpForNextLevel: 100,
      xpToNextLevel: 50,
      nextLevelTotalXp: 500,
      progressPercent: 50,
    });
  });

  it("floors fractional XP values deterministically", () => {
    expect(getLevelProgress(99.8).level).toBe(1);
    expect(getLevelProgress(99.8).currentLevelXp).toBe(99);
  });
});
