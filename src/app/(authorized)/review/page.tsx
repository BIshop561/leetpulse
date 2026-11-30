"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import TableHead from "@/components/layout/Review/TableHeading";
import TableRow from "@/components/layout/Review/TableRow";
import { formatUtcDate, isProblemDue } from "@/lib/due";

interface ReviewProblem {
  _id?: string;
  problemNo: string;
  problemName: string;
  slug: string;
  iteration: number;
  correct: number;
  phase: "learning" | "stable" | "struggling";
  dueDate: string;
}

type FilterKey = "all" | "due" | "struggling" | "learning" | "stable";

const reviewTableHeading = {
  head1: "No.",
  head2: "Question",
  head3: "Iteration",
  head4: "Accuracy",
  head5: "Phase",
  head6: "Due Date",
};

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "due", label: "Due Now" },
  { key: "struggling", label: "Struggling" },
  { key: "learning", label: "Learning" },
  { key: "stable", label: "Stable" },
];

export default function ReviewQueue() {
  const [problems, setProblems] = useState<ReviewProblem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState<number>(0);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [query, setQuery] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    async function loadProblems() {
      try {
        const res = await fetch("/api/problem/get/all");
        const data = await res.json().catch(() => null);
        if (cancelled) return;
        if (!res.ok || !data) {
          setError(data?.error || "Could not load your review queue.");
          return;
        }
        setProblems(Array.isArray(data.problems) ? data.problems : []);
        setError(null);
      } catch {
        if (!cancelled) {
          setError("Network error while loading your review queue.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProblems();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function handleRetry() {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }

  const dueCount = useMemo(
    () => problems.filter((p) => isProblemDue(p.dueDate)).length,
    [problems]
  );

  const filteredProblems = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return problems.filter((p) => {
      if (filter === "due" && !isProblemDue(p.dueDate)) return false;
      if (
        (filter === "struggling" ||
          filter === "learning" ||
          filter === "stable") &&
        p.phase !== filter
      ) {
        return false;
      }
      if (!trimmed) return true;
      return (
        p.problemName.toLowerCase().includes(trimmed) ||
        String(p.problemNo).toLowerCase().includes(trimmed)
      );
    });
  }, [problems, filter, query]);

  return (
    <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 sm:pb-12 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-bold text-text_primary text-2xl tracking-tight">
            Review Queue
          </h1>
          <p className="text-sm text-text_muted mt-0.5">
            {loading
              ? "Loading your scheduled problems..."
              : `${problems.length} / 20 in queue · ${dueCount} ready to review today`}
          </p>
        </div>

        <Link
          id="review-add-problem-button"
          href="/problems/add"
          className="px-4 py-2 rounded-lg bg-accent text-text_contrast text-sm font-semibold hover:opacity-90 transition-opacity self-start sm:self-auto"
        >
          Add Problem
        </Link>
      </div>

      {/* Loading state (FR-3.5) */}
      {loading && (
        <div
          aria-busy="true"
          aria-label="Loading review queue"
          className="rounded-xl border border-border bg-bg1 p-4 flex flex-col gap-3"
        >
          {[0, 1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-11 rounded-lg bg-bg2/70 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Error state (FR-3.5) */}
      {!loading && error && (
        <div
          role="alert"
          className="rounded-xl border border-border bg-bg1 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h2 className="text-base font-semibold text-text_primary">
              Unable to load review queue
            </h2>
            <p className="text-sm text-text_muted">{error}</p>
          </div>
          <button
            id="review-retry-button"
            type="button"
            onClick={handleRetry}
            className="px-4 py-2 rounded-lg bg-text_primary text-bg0 text-sm font-medium hover:opacity-90 transition-opacity self-start sm:self-auto"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty state (FR-3.5) */}
      {!loading && !error && problems.length === 0 && (
        <div className="rounded-xl border border-border bg-bg1 p-10 flex flex-col items-center justify-center text-center gap-3">
          <h2 className="text-base font-semibold text-text_primary">
            No problems in your review queue yet
          </h2>
          <p className="text-sm text-text_muted max-w-md">
            Add a LeetCode problem by its number to start tracking iterations,
            accuracy, and optimal review intervals.
          </p>
          <Link
            id="review-empty-add"
            href="/problems/add"
            className="mt-1 px-4 py-2 rounded-lg bg-text_primary text-bg0 text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Add Questions
          </Link>
        </div>
      )}

      {/* Populated queue + reactive filters */}
      {!loading && !error && problems.length > 0 && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter review queue"
              className="flex flex-wrap items-center gap-1.5"
            >
              {FILTERS.map((item) => {
                const active = filter === item.key;
                return (
                  <button
                    key={item.key}
                    id={`review-filter-${item.key}`}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => setFilter(item.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      active
                        ? "bg-text_primary text-bg0"
                        : "bg-bg1 border border-border text-text_muted hover:text-text_primary"
                    }`}
                  >
                    {item.label}
                    {item.key === "due" && dueCount > 0 ? ` (${dueCount})` : ""}
                  </button>
                );
              })}
            </div>

            <input
              id="review-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by # or title..."
              aria-label="Filter problems by number or title"
              className="w-full sm:w-60 px-3 py-1.5 rounded-lg border border-border bg-bg1 text-sm text-text_primary placeholder:text-text_muted focus:outline-none focus:border-text_muted"
            />
          </div>

          <div className="rounded-xl border border-border bg-bg1 p-3 overflow-x-auto">
            <div className="min-w-[760px] flex flex-col gap-1">
              <TableHead {...reviewTableHeading} />
              {filteredProblems.length > 0 ? (
                filteredProblems.map((p, i) => {
                  const accuracy =
                    p.iteration > 0
                      ? Math.round((p.correct / p.iteration) * 100)
                      : 0;
                  return (
                    <TableRow
                      key={p._id || p.slug}
                      idx={i}
                      questionNo={p.problemNo}
                      question={p.problemName}
                      iteration={p.iteration}
                      accuracy={accuracy}
                      phase={p.phase}
                      dueDate={formatUtcDate(p.dueDate)}
                      rawDueDate={p.dueDate}
                      slug={p.slug}
                    />
                  );
                })
              ) : (
                <div className="py-8 text-center text-sm text-text_muted">
                  No problems match this filter.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
