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

export interface DashboardPayload {
  user: {
    username: string;
    firstName: string;
  };
  summary: DashboardSummary;
  levelProgress: LevelProgress;
  forecast: ForecastDay[];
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
 * FR-3.1, FR-3.2, FR-3.3: Pure builder for the learner dashboard payload.
 */
export function buildDashboardPayload(
  user: DashboardUserInput,
  problems: readonly QueueProblemInput[],
  now: Date = new Date()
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
    nextReview,
  };
}
