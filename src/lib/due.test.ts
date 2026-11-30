import { describe, it, expect } from "vitest";
import {
  toUtcMidnight,
  daysUntilDue,
  isProblemDue,
  getDueStatus,
  countDueProblems,
  formatUtcDate,
} from "./due";

describe("shared UTC due-date rule (FR-3.6)", () => {
  const referenceNow = new Date("2026-11-30T08:15:00.000Z");

  // TC-65: Overdue and due-today problems (regardless of UTC time-of-day) are due; future UTC dates are not
  it("treats overdue and same-UTC-day problems as due and future UTC days as not due (TC-65)", () => {
    expect(isProblemDue("2026-11-28T23:59:59.000Z", referenceNow)).toBe(true);
    expect(isProblemDue("2026-11-30T00:00:00.000Z", referenceNow)).toBe(true);
    expect(isProblemDue("2026-11-30T23:59:59.999Z", referenceNow)).toBe(true);
    expect(isProblemDue("2026-12-01T00:00:00.000Z", referenceNow)).toBe(false);

    expect(getDueStatus("2026-11-29T12:00:00.000Z", referenceNow)).toBe(
      "overdue"
    );
    expect(getDueStatus("2026-11-30T22:30:00.000Z", referenceNow)).toBe(
      "today"
    );
    expect(getDueStatus("2026-12-01T00:00:00.000Z", referenceNow)).toBe(
      "upcoming"
    );
  });

  // TC-66: Shared counting rule produces one consistent due total across all views
  it("counts overdue + due-today problems consistently across views (TC-66)", () => {
    const queue = [
      { slug: "two-sum", dueDate: "2026-11-25T00:00:00.000Z" }, // overdue (-5d)
      { slug: "3sum", dueDate: "2026-11-30T18:45:00.000Z" }, // today (0d)
      { slug: "lru-cache", dueDate: "2026-12-01T00:00:00.000Z" }, // tomorrow (+1d)
      { slug: "merge-intervals", dueDate: "2026-12-06T00:00:00.000Z" }, // +6d
    ];

    expect(countDueProblems(queue, referenceNow)).toBe(2);
    expect(daysUntilDue(queue[0].dueDate, referenceNow)).toBe(-5);
    expect(daysUntilDue(queue[1].dueDate, referenceNow)).toBe(0);
    expect(daysUntilDue(queue[2].dueDate, referenceNow)).toBe(1);
    expect(daysUntilDue(queue[3].dueDate, referenceNow)).toBe(6);
  });

  it("normalizes timestamps to UTC midnight and formats dates in UTC", () => {
    const normalized = toUtcMidnight("2026-11-30T23:59:59.000Z");
    expect(normalized.toISOString()).toBe("2026-11-30T00:00:00.000Z");
    expect(formatUtcDate("2026-11-30T23:59:59.000Z")).toBe("30 Nov 2026");
  });
});
