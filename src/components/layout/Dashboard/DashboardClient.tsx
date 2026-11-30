"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { DashboardPayload } from "@/lib/dashboard";
import LevelProgressCard from "@/components/ui/LevelProgressCard";
import SevenDayForecast from "./SevenDayForecast";
import InsightsPanel from "./InsightsPanel";
import AccuracyTrendChart from "./AccuracyTrendChart";

export default function DashboardClient() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [reloadKey, setReloadKey] = useState<number>(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/dashboard");
        const json = await res.json().catch(() => null);
        if (cancelled) return;
        if (!res.ok || !json) {
          setError(json?.error || "Could not load your dashboard right now.");
          return;
        }
        setData(json as DashboardPayload);
        setError(null);
      } catch {
        if (!cancelled) {
          setError("Network error while loading your dashboard.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function handleRetry() {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }

  if (loading) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading dashboard"
        className="flex flex-col gap-6"
      >
        <div className="h-16 rounded-xl bg-bg1 border border-border animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-24 rounded-xl bg-bg1 border border-border animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 h-56 rounded-xl bg-bg1 border border-border animate-pulse" />
          <div className="h-56 rounded-xl bg-bg1 border border-border animate-pulse" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="h-44 rounded-xl bg-bg1 border border-border animate-pulse" />
          <div className="h-44 rounded-xl bg-bg1 border border-border animate-pulse" />
        </div>
        <div className="h-48 rounded-xl bg-bg1 border border-border animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-border bg-bg1 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-base font-semibold text-text_primary">
            Unable to load dashboard
          </h2>
          <p className="text-sm text-text_muted">
            {error || "Something went wrong. Please try again."}
          </p>
        </div>
        <button
          id="dashboard-retry-button"
          type="button"
          onClick={handleRetry}
          className="px-4 py-2 rounded-lg bg-text_primary text-bg0 text-sm font-medium hover:opacity-90 transition-opacity self-start sm:self-auto"
        >
          Retry
        </button>
      </div>
    );
  }

  const {
    user,
    summary,
    levelProgress,
    forecast,
    phaseDistribution,
    weakTopics,
    accuracyTrend,
    nextReview,
  } = data;
  const greetingName = user.firstName || user.username || "Learner";

  return (
    <div className="flex flex-col gap-6">
      {/* Top header + primary user-centered action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text_primary">
            Welcome back, {greetingName}
          </h1>
          <p className="text-sm text-text_muted mt-0.5">
            {summary.inQueue === 0
              ? "Your review queue is empty. Add a LeetCode problem to start spaced repetition."
              : summary.dueToday > 0
              ? `You have ${summary.dueToday} ${
                  summary.dueToday === 1 ? "problem" : "problems"
                } ready for review today.`
              : nextReview
              ? `All caught up for today. Next review (${nextReview.problemName}) opens ${nextReview.formattedDueDate}.`
              : "All caught up for today."}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {summary.inQueue === 0 ? (
            <Link
              id="dashboard-add-first-problem"
              href="/problems/add"
              className="px-4 py-2 rounded-lg bg-accent text-text_contrast text-sm font-semibold hover:opacity-90 active:scale-[0.99] transition-all"
            >
              Add Problem
            </Link>
          ) : nextReview && nextReview.isDue ? (
            <Link
              id="dashboard-start-due-review"
              href={`/problems/solve/${nextReview.slug}`}
              className="px-4 py-2 rounded-lg bg-accent text-text_contrast text-sm font-semibold hover:opacity-90 active:scale-[0.99] transition-all"
            >
              Review #{nextReview.problemNo} {nextReview.problemName}
            </Link>
          ) : (
            <Link
              id="dashboard-open-queue"
              href="/review"
              className="px-4 py-2 rounded-lg border border-border bg-bg1 text-text_primary text-sm font-medium hover:bg-bg2 transition-colors"
            >
              Open Queue
            </Link>
          )}
        </div>
      </div>

      {/* FR-3.5: Dedicated empty queue state */}
      {summary.inQueue === 0 && (
        <section
          aria-label="Getting started"
          className="rounded-xl border border-dashed border-border bg-bg1/70 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex flex-col gap-1">
            <h2 className="text-sm font-semibold text-text_primary">
              {summary.problemsAdded === 0
                ? "Start your spaced-repetition queue in 3 steps"
                : "Your active review queue is clear"}
            </h2>
            <p className="text-xs text-text_muted">
              {summary.problemsAdded === 0
                ? "1. Add a LeetCode problem by number  ·  2. Submit your solution for AI feedback  ·  3. Review on scheduled UTC dates until mastered."
                : "Add another LeetCode problem whenever you are ready to schedule your next review."}
            </p>
          </div>
          <Link
            id="dashboard-empty-cta"
            href="/problems/add"
            className="text-xs font-semibold text-accent hover:underline shrink-0"
          >
            + Add a problem →
          </Link>
        </section>
      )}

      {/* FR-3.1: Summary cards */}
      <section
        aria-label="Summary metrics"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <SummaryMetricCard
          label="Due Today"
          value={summary.dueToday}
          detail={
            summary.overdueCount > 0
              ? `${summary.overdueCount} overdue`
              : "UTC schedule"
          }
          highlight={summary.dueToday > 0}
          href="/review"
        />
        <SummaryMetricCard
          label="In Queue"
          value={`${summary.inQueue} / 20`}
          detail={
            summary.inQueue < 20
              ? `${20 - summary.inQueue} slots free`
              : "Queue full"
          }
          href="/problems/add"
        />
        <SummaryMetricCard
          label="Mastered"
          value={summary.mastered}
          detail={`${summary.problemsAdded} total added`}
          href="/profile"
        />
        <SummaryMetricCard
          label="Queue Accuracy"
          value={
            summary.totalSubmissions > 0 ? `${summary.accuracy}%` : "—"
          }
          detail={`${summary.totalSubmissions} ${
            summary.totalSubmissions === 1 ? "submission" : "submissions"
          }`}
          href="/profile"
        />
      </section>

      {/* FR-3.2 + FR-3.3: 7-day forecast and Level/XP progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <SevenDayForecast forecast={forecast} />
        </div>

        <div className="flex flex-col gap-4">
          <LevelProgressCard progress={levelProgress} />

          <div className="rounded-xl border border-border bg-bg1 p-4 flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-wider text-text_muted">
                Current Streak
              </div>
              <div className="text-xl font-bold tabular-nums text-text_primary mt-0.5">
                {summary.streak} {summary.streak === 1 ? "day" : "days"}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-text_muted">Best</div>
              <div className="text-sm font-semibold tabular-nums text-text_primary">
                {summary.maxStreak}d
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FR-3.4: Phase distribution and weak topics */}
      <InsightsPanel
        phaseDistribution={phaseDistribution}
        weakTopics={weakTopics}
      />

      {/* FR-3.8: Accuracy trend chart from stored evaluation attempts */}
      <AccuracyTrendChart trend={accuracyTrend} />
    </div>
  );
}

function SummaryMetricCard({
  label,
  value,
  detail,
  highlight = false,
  href,
}: {
  label: string;
  value: string | number;
  detail: string;
  highlight?: boolean;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-xl border border-border bg-bg1 p-4 flex flex-col justify-between gap-2 hover:bg-bg2/50 transition-colors"
    >
      <span className="text-xs font-medium text-text_muted group-hover:text-text_primary transition-colors">
        {label}
      </span>
      <span
        className={`text-2xl font-bold tabular-nums tracking-tight ${
          highlight ? "text-accent" : "text-text_primary"
        }`}
      >
        {value}
      </span>
      <span className="text-xs text-text_muted">{detail}</span>
    </Link>
  );
}
