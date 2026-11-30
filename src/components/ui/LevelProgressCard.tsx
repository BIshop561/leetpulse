import type { LevelProgress } from "@/lib/level";

type Props = {
  progress: LevelProgress;
  compact?: boolean;
};

export default function LevelProgressCard({
  progress,
  compact = false,
}: Props) {
  const {
    level,
    xp,
    currentLevelXp,
    xpForNextLevel,
    xpToNextLevel,
    progressPercent,
  } = progress;

  return (
    <section
      aria-label="Level and XP progress"
      className={
        compact
          ? "w-full rounded-xl border border-border bg-bg1 p-4 flex flex-col gap-3"
          : "w-full rounded-xl border border-border bg-bg1 p-5 flex flex-col justify-between gap-4"
      }
    >
      <div className="flex items-baseline justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <span className="text-xs font-medium uppercase tracking-wider text-text_muted">
            Level
          </span>
          <span className="text-2xl font-bold tabular-nums text-text_primary">
            {level}
          </span>
        </div>
        <span className="text-xs font-medium tabular-nums text-text_muted">
          {xp} total XP
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <div
          role="progressbar"
          aria-valuenow={currentLevelXp}
          aria-valuemin={0}
          aria-valuemax={xpForNextLevel}
          aria-label={`Level ${level} XP progress`}
          className="h-2 w-full overflow-hidden rounded-full bg-bg2"
        >
          <div
            className="h-full rounded-full bg-accent transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs tabular-nums text-text_muted">
          <span>
            {currentLevelXp} / {xpForNextLevel} XP
          </span>
          <span>
            {xpToNextLevel} XP to Level {level + 1}
          </span>
        </div>
      </div>
    </section>
  );
}
