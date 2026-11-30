"use client";

import TableRow from "@/components/layout/Leaderboard/TableRow";
import TableHeading from "@/components/layout/Leaderboard/TableHeading";
import { useEffect, useState } from "react";

interface LeaderboardEntry {
  rank: number;
  username: string;
  xp: number;
}

const heading = {
  head1: "Rank",
  head2: "Username",
  head3: "XP",
};

export default function Leaderboard() {
  const [data, setData] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState<number>(0);

  useEffect(() => {
    let cancelled = false;
    async function getLeaderboard() {
      try {
        const res = await fetch("/api/leaderboard/get");
        const json = await res.json().catch(() => null);
        if (cancelled) return;
        if (!res.ok || !json) {
          setError(json?.error || "Could not load leaderboard.");
          return;
        }
        setData(Array.isArray(json.leaderboardList) ? json.leaderboardList : []);
        setError(null);
      } catch {
        if (!cancelled) {
          setError("Network error while loading leaderboard.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    getLeaderboard();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function handleRetry() {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }

  return (
    <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 sm:pb-12 flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-text_primary">
          Leaderboard
        </h1>
        <p className="text-sm text-text_muted mt-0.5">
          Ranked by cumulative XP · updates daily at 00:00 UTC
        </p>
      </div>

      {loading && (
        <div
          aria-busy="true"
          className="rounded-xl border border-border bg-bg1 p-4 flex flex-col gap-2.5"
        >
          {[0, 1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-10 rounded-lg bg-bg2/70 animate-pulse"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-xl border border-border bg-bg1 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <p className="text-sm text-text_muted">{error}</p>
          <button
            id="leaderboard-retry-button"
            type="button"
            onClick={handleRetry}
            className="px-4 py-2 rounded-lg bg-text_primary text-bg0 text-sm font-medium hover:opacity-90 transition-opacity self-start sm:self-auto"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="rounded-xl border border-border bg-bg1 p-4 flex flex-col gap-1">
          <TableHeading {...heading} />
          {data.length > 0 ? (
            data.map((item) => <TableRow key={item.username} {...item} />)
          ) : (
            <span className="text-text_muted text-sm py-8 text-center">
              No leaderboard entries yet.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
