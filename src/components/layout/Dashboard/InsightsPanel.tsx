import type { PhaseDistribution, WeakTopic } from "@/lib/dashboard";

type Props = {
  phaseDistribution: PhaseDistribution;
  weakTopics: WeakTopic[];
};

export default function InsightsPanel({
  phaseDistribution,
  weakTopics,
}: Props) {
  const { learning, stable, struggling, total } = phaseDistribution;

  const segments = [
    {
      key: "struggling",
      label: "Struggling",
      count: struggling,
      barClass: "bg-error",
      dotClass: "bg-error",
    },
    {
      key: "learning",
      label: "Learning",
      count: learning,
      barClass: "bg-warning",
      dotClass: "bg-warning",
    },
    {
      key: "stable",
      label: "Stable",
      count: stable,
      barClass: "bg-success",
      dotClass: "bg-success",
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Phase Distribution (FR-3.4) */}
      <section
        aria-label="Phase distribution"
        className="rounded-xl border border-border bg-bg1 p-5 flex flex-col justify-between gap-4"
      >
        <div>
          <h2 className="text-base font-semibold text-text_primary">
            Phase Distribution
          </h2>
          <p className="text-xs text-text_muted">
            Current retention stage across queued problems
          </p>
        </div>

        {total === 0 ? (
          <p className="text-sm text-text_muted py-4">
            Add problems to your queue to track retention phases.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            <div
              role="img"
              aria-label={`Struggling ${struggling}, Learning ${learning}, Stable ${stable}`}
              className="h-2.5 w-full rounded-full bg-bg2 overflow-hidden flex"
            >
              {segments.map((seg) =>
                seg.count > 0 ? (
                  <div
                    key={seg.key}
                    className={`${seg.barClass} h-full transition-all duration-300`}
                    style={{ width: `${(seg.count / total) * 100}%` }}
                  />
                ) : null
              )}
            </div>

            <div className="grid grid-cols-3 gap-3">
              {segments.map((seg) => {
                const pct = Math.round((seg.count / total) * 100);
                return (
                  <div
                    key={seg.key}
                    className="flex flex-col gap-0.5 rounded-lg bg-bg0/50 px-3 py-2 border border-border/60"
                  >
                    <div className="flex items-center gap-1.5 text-xs text-text_muted">
                      <span
                        className={`h-2 w-2 rounded-full ${seg.dotClass}`}
                      />
                      <span>{seg.label}</span>
                    </div>
                    <div className="text-lg font-bold tabular-nums text-text_primary">
                      {seg.count}
                      <span className="ml-1.5 text-xs font-normal text-text_muted">
                        ({pct}%)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Weak Topics (FR-3.4) */}
      <section
        aria-label="Weak topics"
        className="rounded-xl border border-border bg-bg1 p-5 flex flex-col justify-between gap-4"
      >
        <div>
          <h2 className="text-base font-semibold text-text_primary">
            Topics Needing Focus
          </h2>
          <p className="text-xs text-text_muted">
            Tagged topics below 80% accuracy or marked struggling
          </p>
        </div>

        {weakTopics.length === 0 ? (
          <p className="text-sm text-text_muted py-4">
            {total === 0
              ? "Tag problems when adding them to spot weak topics automatically."
              : "No weak topics flagged yet — keep submitting tagged problems."}
          </p>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {weakTopics.map((item) => (
              <li
                key={item.topic}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-medium text-text_primary capitalize truncate">
                    {item.topic}
                  </span>
                  <span className="text-xs text-text_muted shrink-0 tabular-nums">
                    {item.problemCount}{" "}
                    {item.problemCount === 1 ? "problem" : "problems"} ·{" "}
                    {item.attempts}{" "}
                    {item.attempts === 1 ? "attempt" : "attempts"}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <div className="w-16 h-1.5 rounded-full bg-bg2 overflow-hidden hidden sm:block">
                    <div
                      className={`h-full rounded-full ${
                        item.accuracy < 50 ? "bg-error" : "bg-warning"
                      }`}
                      style={{ width: `${Math.max(6, item.accuracy)}%` }}
                    />
                  </div>
                  <span
                    className={`text-xs font-semibold tabular-nums w-9 text-right ${
                      item.accuracy < 50 ? "text-error" : "text-warning"
                    }`}
                  >
                    {item.accuracy}%
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
