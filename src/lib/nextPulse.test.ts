import { describe, it, expect } from "vitest";
import NextPulse from "./nextPulse";

describe("NextPulse scheduler (FR-3.9)", () => {
  // TC-69: Levels 1, 2, and 3 preserve original factor scaling (2, 1.5, 1)
  it("computes expected intervals for levels 1, 2, and 3 (TC-69)", () => {
    expect(
      NextPulse({ iteration: 2, verdict: "Correct", accuracy: 100, level: 1 })
        .interval
    ).toBe(4);
    expect(
      NextPulse({ iteration: 2, verdict: "Correct", accuracy: 100, level: 2 })
        .interval
    ).toBe(3);
    expect(
      NextPulse({ iteration: 2, verdict: "Correct", accuracy: 100, level: 3 })
        .interval
    ).toBe(2);
  });

  // TC-70: Levels above 3 return finite positive integer intervals instead of NaN
  it("returns valid finite intervals for levels above 3 across verdicts (TC-70)", () => {
    for (const highLevel of [4, 5, 8, 12]) {
      const correctRes = NextPulse({
        iteration: 4,
        verdict: "Correct",
        accuracy: 75,
        level: highLevel,
      });
      expect(Number.isFinite(correctRes.interval)).toBe(true);
      expect(correctRes.interval).toBe(8);

      const incorrectRes = NextPulse({
        iteration: 4,
        verdict: "Incorrect",
        accuracy: 50,
        level: highLevel,
      });
      expect(Number.isFinite(incorrectRes.interval)).toBe(true);
      expect(incorrectRes.interval).toBe(2);

      const partialRes = NextPulse({
        iteration: 4,
        verdict: "Partially Correct",
        accuracy: 60,
        level: highLevel,
      });
      expect(Number.isFinite(partialRes.interval)).toBe(true);
      expect(partialRes.interval).toBe(1);
    }
  });

  // TC-71: Interval stays clamped within [1, 62] days and produces a valid UTC due date
  it("clamps intervals between 1 and 62 days so due dates remain valid (TC-71)", () => {
    const capped = NextPulse({
      iteration: 25,
      verdict: "Correct",
      accuracy: 95,
      level: 5,
    });
    expect(capped.interval).toBe(62);
    expect(capped.isMastered).toBe(true);

    const minimum = NextPulse({
      iteration: 0,
      verdict: "Incorrect",
      accuracy: 0,
      level: 6,
    });
    expect(minimum.interval).toBe(1);

    const dueDate = new Date(Date.UTC(2026, 10, 30));
    dueDate.setUTCDate(dueDate.getUTCDate() + capped.interval);
    expect(Number.isNaN(dueDate.getTime())).toBe(false);
  });

  it("assigns learning, struggling, and stable phases accurately after iteration 5", () => {
    expect(
      NextPulse({ iteration: 6, verdict: "Incorrect", accuracy: 40, level: 4 })
        .phase
    ).toBe("struggling");
    expect(
      NextPulse({ iteration: 6, verdict: "Correct", accuracy: 65, level: 4 })
        .phase
    ).toBe("learning");
    expect(
      NextPulse({ iteration: 6, verdict: "Correct", accuracy: 85, level: 4 })
        .phase
    ).toBe("stable");
  });
});
