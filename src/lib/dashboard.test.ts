import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  buildAccuracyTrend,
  buildDashboardPayload,
  buildPhaseDistribution,
  buildSevenDayForecast,
  buildWeakTopics,
} from "./dashboard";

const mocks = vi.hoisted(() => ({
  getUserFromCookies: vi.fn(),
  connectDB: vi.fn(),
  findUserById: vi.fn(),
  findProblems: vi.fn(),
  findAttempts: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  getUserFromCookies: mocks.getUserFromCookies,
}));
vi.mock("@/lib/db", () => ({
  default: mocks.connectDB,
}));
vi.mock("@/models/Users", () => ({
  default: () => ({
    findById: mocks.findUserById,
  }),
}));
vi.mock("@/models/Problems", () => ({
  default: {
    find: mocks.findProblems,
  },
}));
vi.mock("@/models/Attempts", () => ({
  default: {
    find: mocks.findAttempts,
  },
}));

import { GET } from "@/app/api/dashboard/route";

describe("dashboard summary & 7-day forecast (FR-3.1, FR-3.2)", () => {
  const now = new Date("2026-11-30T10:00:00.000Z");

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.findAttempts.mockReturnValue({
      select: () => ({
        sort: () => ({
          limit: () => ({
            lean: async () => [],
          }),
        }),
      }),
    });
  });

  // TC-53: Dashboard summary aggregates due today, queue count, mastered count, accuracy, and level progress
  it("computes dashboard summary metrics and earliest next review item (TC-53)", () => {
    const payload = buildDashboardPayload(
      {
        username: "harshad",
        firstName: "Harshad",
        xp: 235,
        problemsAdded: 8,
        masteryCount: 3,
        streak: 4,
        maxStreak: 6,
      },
      [
        {
          problemNo: "1",
          problemName: "Two Sum",
          slug: "two-sum",
          iteration: 4,
          correct: 3,
          phase: "learning",
          dueDate: "2026-11-29T00:00:00.000Z", // overdue
        },
        {
          problemNo: "15",
          problemName: "3Sum",
          slug: "3sum",
          iteration: 2,
          correct: 1,
          phase: "struggling",
          dueDate: "2026-12-02T00:00:00.000Z", // +2d
        },
      ],
      now
    );

    expect(payload.summary).toEqual({
      dueToday: 1,
      overdueCount: 1,
      inQueue: 2,
      mastered: 3,
      problemsAdded: 8,
      totalSubmissions: 6,
      accuracy: 67,
      streak: 4,
      maxStreak: 6,
    });
    expect(payload.levelProgress.level).toBe(3);
    expect(payload.levelProgress.currentLevelXp).toBe(35);
    expect(payload.nextReview?.slug).toBe("two-sum");
    expect(payload.nextReview?.isDue).toBe(true);
  });

  // TC-54: Unauthenticated requests to GET /api/dashboard return 401; authenticated requests return 200
  it("rejects unauthenticated dashboard API calls with 401 and returns 200 when signed in (TC-54)", async () => {
    mocks.getUserFromCookies.mockResolvedValueOnce(null);
    const unauthRes = await GET();
    expect(unauthRes.status).toBe(401);

    mocks.getUserFromCookies.mockResolvedValueOnce({
      id: "507f1f77bcf86cd799439011",
    });
    mocks.findUserById.mockReturnValueOnce({
      select: () => ({
        lean: async () => ({
          username: "harshad",
          firstName: "Harshad",
          xp: 120,
          problemsAdded: 2,
          masteryCount: 1,
          streak: 2,
          maxStreak: 5,
        }),
      }),
    });
    mocks.findProblems.mockReturnValueOnce({
      sort: () => ({
        lean: async () => [],
      }),
    });

    const authRes = await GET();
    expect(authRes.status).toBe(200);
    const body = await authRes.json();
    expect(body.summary.inQueue).toBe(0);
    expect(body.levelProgress.level).toBe(2);
    expect(body.forecast).toHaveLength(7);
  });

  // TC-55: Empty review queue produces 7 consecutive UTC days with zero counts
  it("returns 7 consecutive UTC days with 0 counts when queue is empty (TC-55)", () => {
    const forecast = buildSevenDayForecast([], now);
    expect(forecast).toHaveLength(7);
    expect(forecast[0].date).toBe("2026-11-30");
    expect(forecast[0].dayLabel).toBe("Today");
    expect(forecast[6].date).toBe("2026-12-06");
    expect(forecast.every((d) => d.count === 0)).toBe(true);
  });

  // TC-56: Problems due within days 0..6 are placed in matching UTC day buckets; day >= 7 is excluded
  it("buckets problems across the 7-day UTC window and excludes day 7+ (TC-56)", () => {
    const forecast = buildSevenDayForecast(
      [
        { dueDate: "2026-11-30T15:00:00.000Z" }, // day 0
        { dueDate: "2026-12-01T00:00:00.000Z" }, // day 1
        { dueDate: "2026-12-01T18:00:00.000Z" }, // day 1
        { dueDate: "2026-12-06T00:00:00.000Z" }, // day 6
        { dueDate: "2026-12-07T00:00:00.000Z" }, // day 7 (outside 7-day window)
      ],
      now
    );

    expect(forecast.map((d) => d.count)).toEqual([1, 2, 0, 0, 0, 0, 1]);
  });

  // TC-57: Overdue problems roll into Today's bucket so forecast[0] agrees with dueToday
  it("rolls overdue problems into Today's forecast bucket (TC-57)", () => {
    const forecast = buildSevenDayForecast(
      [
        { dueDate: "2026-11-25T00:00:00.000Z" }, // overdue
        { dueDate: "2026-11-28T12:00:00.000Z" }, // overdue
        { dueDate: "2026-11-30T00:00:00.000Z" }, // due today
      ],
      now
    );

    expect(forecast[0].count).toBe(3);
    expect(forecast[0].overdueCount).toBe(2);
  });

  // TC-61: Phase distribution tallies learning, stable, and struggling problems accurately
  it("computes phase distribution counts and handles an empty queue (TC-61)", () => {
    expect(buildPhaseDistribution([])).toEqual({
      learning: 0,
      stable: 0,
      struggling: 0,
      total: 0,
    });

    const dist = buildPhaseDistribution([
      { phase: "learning" },
      { phase: "learning" },
      { phase: "stable" },
      { phase: "struggling" },
      { phase: "struggling" },
      { phase: "struggling" },
    ]);

    expect(dist).toEqual({
      learning: 2,
      stable: 1,
      struggling: 3,
      total: 6,
    });
  });

  // TC-62: Weak topics normalizes tags, excludes unattempted or strong (>=80%) tags, and sorts weakest first
  it("identifies and sorts weak topics by lowest accuracy first (TC-62)", () => {
    const topics = buildWeakTopics([
      {
        tags: [" Dynamic Programming ", "array", ""],
        iteration: 4,
        correct: 1,
        phase: "struggling",
      },
      {
        tags: ["dynamic programming"],
        iteration: 2,
        correct: 1,
        phase: "learning",
      },
      {
        tags: ["Array"],
        iteration: 6,
        correct: 6,
        phase: "stable",
      },
      {
        tags: ["Graph"],
        iteration: 4,
        correct: 2,
        phase: "learning",
      },
      {
        tags: ["Trees"],
        iteration: 0,
        correct: 0,
        phase: "learning",
      },
      {
        tags: ["Hash Map"],
        iteration: 5,
        correct: 5,
        phase: "stable",
      },
    ]);

    // dynamic programming: 2/6 = 33%, graph: 2/4 = 50%
    // array: (1+6)/(4+6) = 70% with 1 struggling problem
    // trees (0 attempts) and hash map (100%, 0 struggling) excluded
    expect(topics.map((t) => ({ topic: t.topic, accuracy: t.accuracy }))).toEqual([
      { topic: "dynamic programming", accuracy: 33 },
      { topic: "graph", accuracy: 50 },
      { topic: "array", accuracy: 70 },
    ]);
  });

  // TC-63: Brand-new learner with empty queue returns safe zeroed defaults without NaN
  it("returns clean empty-state defaults for a new learner with 0 problems (TC-63)", () => {
    const emptyPayload = buildDashboardPayload(
      {
        username: "newuser",
        firstName: "New",
        xp: 0,
        problemsAdded: 0,
        masteryCount: 0,
        streak: 0,
        maxStreak: 0,
      },
      [],
      now
    );

    expect(emptyPayload.summary.dueToday).toBe(0);
    expect(emptyPayload.summary.inQueue).toBe(0);
    expect(emptyPayload.summary.accuracy).toBe(0);
    expect(Number.isNaN(emptyPayload.summary.accuracy)).toBe(false);
    expect(emptyPayload.phaseDistribution.total).toBe(0);
    expect(emptyPayload.weakTopics).toEqual([]);
    expect(emptyPayload.nextReview).toBeNull();
  });

  // TC-64: Dashboard API returns 404 for missing user and 500 JSON error on database failure
  it("returns 404 when user document is missing and 500 on unexpected DB errors (TC-64)", async () => {
    mocks.getUserFromCookies.mockResolvedValueOnce({
      id: "507f1f77bcf86cd799439011",
    });
    mocks.findUserById.mockReturnValueOnce({
      select: () => ({
        lean: async () => null,
      }),
    });
    mocks.findProblems.mockReturnValueOnce({
      sort: () => ({
        lean: async () => [],
      }),
    });

    const missingRes = await GET();
    expect(missingRes.status).toBe(404);

    mocks.getUserFromCookies.mockResolvedValueOnce({
      id: "507f1f77bcf86cd799439011",
    });
    mocks.connectDB.mockRejectedValueOnce(new Error("DB connection failed"));

    const errorRes = await GET();
    expect(errorRes.status).toBe(500);
    const body = await errorRes.json();
    expect(body.error).toBe("Failed to load dashboard data");
  });

  // TC-68: Accuracy trend groups stored attempts by UTC date oldest-to-newest and computes daily pass rates
  it("computes daily UTC accuracy trend points ordered oldest to newest (TC-68)", () => {
    expect(buildAccuracyTrend([])).toEqual([]);

    const trend = buildAccuracyTrend([
      // Passed newest-first as returned by Attempt.find().sort({ createdAt: -1 })
      { verdict: "Correct", createdAt: "2026-11-30T14:00:00.000Z" },
      { verdict: "Correct", createdAt: "2026-11-30T09:00:00.000Z" },
      { verdict: "Incorrect", createdAt: "2026-11-30T08:00:00.000Z" },
      { verdict: "Incorrect", createdAt: "2026-11-28T19:00:00.000Z" },
      { verdict: "Correct", createdAt: "2026-11-28T10:00:00.000Z" },
      { verdict: "Incorrect", createdAt: "2026-11-27T11:00:00.000Z" },
    ]);

    expect(trend).toEqual([
      {
        date: "2026-11-27",
        label: "27 Nov",
        attempts: 1,
        correct: 0,
        accuracy: 0,
      },
      {
        date: "2026-11-28",
        label: "28 Nov",
        attempts: 2,
        correct: 1,
        accuracy: 50,
      },
      {
        date: "2026-11-30",
        label: "30 Nov",
        attempts: 3,
        correct: 2,
        accuracy: 67,
      },
    ]);
  });
});
