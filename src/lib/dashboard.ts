import {
  daysUntilDue,
  formatUtcDate,
  isProblemDue,
  toUtcMidnight,
} from "./due";
import { getLevelProgress, LevelProgress } from "./level";

export interface QueueProblemInput {
  problemNo: string;
  problemName: string;
  slug: string;
  iteration: number;
  correct: number;
  phase: "learning" | "stable" | "struggling";
  tags?: string[];
  dueDate: Date | string;
}

export interface DashboardUserInput {
  username: string;
  firstName: string;
  xp: number;
  problemsAdded: number;
  masteryCount: number;
  streak: number;
  maxStreak: number;
}

export interface ForecastDay {
  date: string;
  dayLabel: string;
  shortDate: string;
  count: number;
  overdueCount: number;
}

export interface NextReviewItem {
  problemNo: string;
  problemName: string;
  slug: string;
  dueDate: string;
  formattedDueDate: string;
  isDue: boolean;
  phase: "learning" | "stable" | "struggling";
}

export interface DashboardSummary {
  dueToday: number;
  overdueCount: number;
  inQueue: number;
  mastered: number;
  problemsAdded: number;
  totalSubmissions: number;
  accuracy: number;
  streak: number;
  maxStreak: number;
}

export interface PhaseDistribution {
  learning: number;
  stable: number;
  struggling: number;
  total: number;
}

export interface WeakTopic {
  topic: string;
  accuracy: number;
  attempts: number;
  problemCount: number;
  strugglingCount: number;
}

export interface AttemptInput {
  verdict: string;
  createdAt: Date | string;
}

export interface AccuracyTrendPoint {
  date: string;
  label: string;
  attempts: number;
  correct: number;
  accuracy: number;
}

export interface DashboardPayload {
  user: {
    username: string;
    firstName: string;
  };
  summary: DashboardSummary;
  levelProgress: LevelProgress;
  forecast: ForecastDay[];
  phaseDistribution: PhaseDistribution;
  weakTopics: WeakTopic[];
  accuracyTrend: AccuracyTrendPoint[];
  nextReview: NextReviewItem | null;
}

/**
 * FR-3.2: Builds a 7-day UTC review forecast starting from today (day 0 .. day 6).
 * Overdue problems roll into day 0 ("Today") so forecast[0].count matches FR-3.6 dueToday.
 */
export function buildSevenDayForecast(
  problems: readonly Pick<QueueProblemInput, "dueDate">[],
  now: Date = new Date()
): ForecastDay[] {
  const startUtc = toUtcMidnight(now);
  const days: ForecastDay[] = [];

  for (let offset = 0; offset < 7; offset += 1) {
    const bucketDate = new Date(startUtc);
    bucketDate.setUTCDate(startUtc.getUTCDate() + offset);

    const isoDate = bucketDate.toISOString().slice(0, 10);
    const weekday = bucketDate.toLocaleDateString("en-GB", {
      weekday: "short",
      timeZone: "UTC",
    });
    const shortDate = bucketDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      timeZone: "UTC",
    });

    days.push({
      date: isoDate,
      dayLabel: offset === 0 ? "Today" : weekday,
      shortDate,
      count: 0,
      overdueCount: 0,
    });
  }

  for (const problem of problems) {
    const diff = daysUntilDue(problem.dueDate, now);
    if (diff <= 0) {
      days[0].count += 1;
      if (diff < 0) {
        days[0].overdueCount += 1;
      }
    } else if (diff < 7) {
      days[diff].count += 1;
    }
  }

  return days;
}

/**
 * FR-3.4: Counts queued problems across learning, stable, and struggling phases.
 */
export function buildPhaseDistribution(
  problems: readonly Pick<QueueProblemInput, "phase">[]
): PhaseDistribution {
  let learning = 0;
  let stable = 0;
  let struggling = 0;

  for (const problem of problems) {
    if (problem.phase === "stable") {
      stable += 1;
    } else if (problem.phase === "struggling") {
      struggling += 1;
    } else {
      learning += 1;
    }
  }

  return {
    learning,
    stable,
    struggling,
    total: problems.length,
  };
}

/**
 * FR-3.4: Aggregates tags across attempted problems and surfaces weak topics
 * (< 80% accuracy or containing struggling problems), ordered weakest first.
 */
export function buildWeakTopics(
  problems: readonly Pick<
    QueueProblemInput,
    "tags" | "iteration" | "correct" | "phase"
  >[],
  limit: number = 5
): WeakTopic[] {
  const map = new Map<
    string,
    {
      topic: string;
      attempts: number;
      correct: number;
      problemCount: number;
      strugglingCount: number;
    }
  >();

  for (const problem of problems) {
    if (!Array.isArray(problem.tags)) continue;
    const seenInProblem = new Set<string>();

    for (const rawTag of problem.tags) {
      const cleaned = typeof rawTag === "string" ? rawTag.trim() : "";
      if (!cleaned) continue;
      const key = cleaned.toLowerCase();
      if (seenInProblem.has(key)) continue;
      seenInProblem.add(key);

      const existing = map.get(key) ?? {
        topic: key,
        attempts: 0,
        correct: 0,
        problemCount: 0,
        strugglingCount: 0,
      };

      existing.problemCount += 1;
      existing.attempts += problem.iteration || 0;
      existing.correct += problem.correct || 0;
      if (problem.phase === "struggling") {
        existing.strugglingCount += 1;
      }

      map.set(key, existing);
    }
  }

  const weak: WeakTopic[] = [];
  for (const entry of map.values()) {
    if (entry.attempts <= 0) continue;
    const accuracy = Math.round((entry.correct / entry.attempts) * 100);
    if (accuracy < 80 || entry.strugglingCount > 0) {
      weak.push({
        topic: entry.topic,
        accuracy,
        attempts: entry.attempts,
        problemCount: entry.problemCount,
        strugglingCount: entry.strugglingCount,
      });
    }
  }

  weak.sort((a, b) => {
    if (a.accuracy !== b.accuracy) return a.accuracy - b.accuracy;
    if (b.strugglingCount !== a.strugglingCount) {
      return b.strugglingCount - a.strugglingCount;
    }
    if (b.attempts !== a.attempts) return b.attempts - a.attempts;
    return a.topic.localeCompare(b.topic);
  });

  return weak.slice(0, Math.max(0, limit));
}

/**
 * FR-3.8: Groups stored evaluation attempts by UTC day and computes daily
 * pass accuracy ordered chronologically from oldest to newest.
 */
export function buildAccuracyTrend(
  attempts: readonly AttemptInput[],
  maxDays: number = 10
): AccuracyTrendPoint[] {
  const byDate = new Map<
    string,
    { date: string; label: string; attempts: number; correct: number }
  >();

  for (const item of attempts) {
    const dt =
      item.createdAt instanceof Date
        ? item.createdAt
        : new Date(item.createdAt);
    if (Number.isNaN(dt.getTime())) continue;

    const isoDate = toUtcMidnight(dt).toISOString().slice(0, 10);
    const label = dt.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      timeZone: "UTC",
    });

    const bucket = byDate.get(isoDate) ?? {
      date: isoDate,
      label,
      attempts: 0,
      correct: 0,
    };

    bucket.attempts += 1;
    if (item.verdict === "Correct") {
      bucket.correct += 1;
    }
    byDate.set(isoDate, bucket);
  }

  const ordered = [...byDate.values()].sort((a, b) =>
    a.date.localeCompare(b.date)
  );
  const sliced = ordered.slice(-Math.max(1, maxDays));

  return sliced.map((entry) => ({
    date: entry.date,
    label: entry.label,
    attempts: entry.attempts,
    correct: entry.correct,
    accuracy: Math.round((entry.correct / entry.attempts) * 100),
  }));
}

/**
 * FR-3.1, FR-3.2, FR-3.3, FR-3.4, FR-3.8: Pure builder for the learner dashboard payload.
 */
export function buildDashboardPayload(
  user: DashboardUserInput,
  problems: readonly QueueProblemInput[],
  now: Date = new Date(),
  attempts: readonly AttemptInput[] = []
): DashboardPayload {
  let dueToday = 0;
  let overdueCount = 0;
  let totalCorrect = 0;
  let totalSubmissions = 0;

  for (const p of problems) {
    totalCorrect += p.correct || 0;
    totalSubmissions += p.iteration || 0;

    const diff = daysUntilDue(p.dueDate, now);
    if (diff <= 0) {
      dueToday += 1;
      if (diff < 0) {
        overdueCount += 1;
      }
    }
  }

  const accuracy =
    totalSubmissions > 0
      ? Math.round((totalCorrect / totalSubmissions) * 100)
      : 0;

  const sorted = [...problems].sort(
    (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
  );

  const earliest = sorted[0];
  const nextReview: NextReviewItem | null = earliest
    ? {
        problemNo: earliest.problemNo,
        problemName: earliest.problemName,
        slug: earliest.slug,
        dueDate: new Date(earliest.dueDate).toISOString(),
        formattedDueDate: formatUtcDate(earliest.dueDate),
        isDue: isProblemDue(earliest.dueDate, now),
        phase: earliest.phase,
      }
    : null;

  return {
    user: {
      username: user.username,
      firstName: user.firstName,
    },
    summary: {
      dueToday,
      overdueCount,
      inQueue: problems.length,
      mastered: user.masteryCount || 0,
      problemsAdded: user.problemsAdded || 0,
      totalSubmissions,
      accuracy,
      streak: user.streak || 0,
      maxStreak: user.maxStreak || 0,
    },
    levelProgress: getLevelProgress(user.xp),
    forecast: buildSevenDayForecast(problems, now),
    phaseDistribution: buildPhaseDistribution(problems),
    weakTopics: buildWeakTopics(problems),
    accuracyTrend: buildAccuracyTrend(attempts),
    nextReview,
  };
}
