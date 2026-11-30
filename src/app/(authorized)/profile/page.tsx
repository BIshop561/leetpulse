"use client";

import UserProfileCard from "@/components/layout/Profile/UserProfileCard";
import StatsCard from "@/components/layout/Profile/StatsCard";
import PerformancePie from "@/components/layout/Profile/PerformancePie";
import Footer from "@/components/ui/Footer";
import { useEffect, useState } from "react";

import type { LevelProgress } from "@/lib/level";

interface ProfileData {
  leftContainer: {
    name: string;
    username?: string;
    xp: number;
    rank: number;
    level: number;
    levelProgress?: LevelProgress;
    dateJoined: string;
  };
  stats: {
    card1: { title: string; value: number | string }[];
    card2: { title: string; value: number | string }[];
    card3: { title: string; value: number | string }[];
  };
  performancePie: { name: string; value: number }[];
}

export default function Profile() {
  const [data, setData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState<number>(0);

  useEffect(() => {
    let cancelled = false;
    async function fetchProfile() {
      try {
        const res = await fetch("/api/profile");
        const json = await res.json().catch(() => null);
        if (cancelled) return;
        if (!res.ok || !json) {
          setError(json?.error || "Could not load your profile.");
          return;
        }
        setData(json);
        setError(null);
      } catch {
        if (!cancelled) {
          setError("Network error while loading your profile.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    fetchProfile();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function handleRetry() {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }

  if (loading)
    return (
      <div
        aria-busy="true"
        className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-4 gap-6"
      >
        <div className="h-96 rounded-xl bg-bg1 border border-border animate-pulse" />
        <div className="lg:col-span-3 h-96 rounded-xl bg-bg1 border border-border animate-pulse" />
      </div>
    );

  if (error || !data)
    return (
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div
          role="alert"
          className="rounded-xl border border-border bg-bg1 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-base font-semibold text-text_primary">
              Unable to load profile
            </h1>
            <p className="text-sm text-text_muted">
              {error || "Something went wrong. Please try again."}
            </p>
          </div>
          <button
            id="profile-retry-button"
            type="button"
            onClick={handleRetry}
            className="px-4 py-2 rounded-lg bg-text_primary text-bg0 text-sm font-medium hover:opacity-90 transition-opacity self-start sm:self-auto"
          >
            Retry
          </button>
        </div>
      </div>
    );

  return (
    <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 sm:pb-12 flex flex-col gap-8">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <div className="w-full lg:w-auto flex justify-center">
          <UserProfileCard {...data.leftContainer} />
        </div>

        <div className="flex flex-col gap-6 flex-1 w-full">
          <h1 className="text-2xl font-bold tracking-tight text-text_primary">
            Learner Profile
          </h1>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
            <StatsCard heading="Problem Stats" stats={data.stats.card1} />

            <div className="flex flex-col gap-5">
              <StatsCard heading="Upcoming Reviews" stats={data.stats.card2} />
              <StatsCard heading="Consistency" stats={data.stats.card3} />
            </div>

            <PerformancePie
              data={data.performancePie}
              colors={["var(--success)", "var(--error)"]}
            />
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
