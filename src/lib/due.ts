const MS_PER_DAY = 24 * 60 * 60 * 1000;

export type DueStatus = "overdue" | "today" | "upcoming";

/**
 * Normalizes a Date, timestamp, or ISO string to 00:00:00.000 UTC of its UTC calendar day.
 */
export function toUtcMidnight(input: Date | string | number): Date {
  const d = input instanceof Date ? input : new Date(input);
  return new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
  );
}

/**
 * Returns the whole-day difference in UTC calendar days between dueDate and now.
 * Negative values mean overdue, 0 means due today, positive values mean upcoming.
 */
export function daysUntilDue(
  dueDate: Date | string | number,
  now: Date = new Date()
): number {
  const dueUtc = toUtcMidnight(dueDate).getTime();
  const todayUtc = toUtcMidnight(now).getTime();
  return Math.round((dueUtc - todayUtc) / MS_PER_DAY);
}

/**
 * FR-3.6: Single rule for due problems everywhere (dashboard, profile, review queue,
 * and submission validation). A problem is due if its UTC calendar date is today or earlier.
 */
export function isProblemDue(
  dueDate: Date | string | number,
  now: Date = new Date()
): boolean {
  return daysUntilDue(dueDate, now) <= 0;
}

export function getDueStatus(
  dueDate: Date | string | number,
  now: Date = new Date()
): DueStatus {
  const diff = daysUntilDue(dueDate, now);
  if (diff < 0) return "overdue";
  if (diff === 0) return "today";
  return "upcoming";
}

export function countDueProblems<T extends { dueDate: Date | string }>(
  problems: readonly T[],
  now: Date = new Date()
): number {
  let count = 0;
  for (const problem of problems) {
    if (isProblemDue(problem.dueDate, now)) {
      count += 1;
    }
  }
  return count;
}

export function formatUtcDate(input: Date | string | number): string {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
