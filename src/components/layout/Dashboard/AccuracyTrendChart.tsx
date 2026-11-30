"use client";

import { useState } from "react";
import type { AccuracyTrendPoint } from "@/lib/dashboard";

type Props = {
  trend: AccuracyTrendPoint[];
};

export default function AccuracyTrendChart({ trend }: Props) {
  const [selectedIdx, setSelectedIdx] = useState<number>(-1);

  const activeIndex =
    selectedIdx >= 0 && selectedIdx < trend.length
      ? selectedIdx
      : trend.length - 1;
  const activePoint = trend[activeIndex];

  const width = 560;
  const height = 140;
  const padX = 24;
  const padY = 18;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const coords = trend.map((pt, idx) => {
    const x =
      trend.length === 1
        ? width / 2
        : padX + (idx / (trend.length - 1)) * innerW;
    const y = padY + ((100 - pt.accuracy) / 100) * innerH;
    return { x, y, pt, idx };
  });

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(" ");
  const areaPath =
    coords.length > 1
      ? `M ${coords[0].x},${height - padY} L ${coords
          .map((c) => `${c.x},${c.y}`)
          .join(" L ")} L ${coords[coords.length - 1].x},${height - padY} Z`
      : "";

  return (
    <section
      aria-label="Accuracy trend chart"
      className="rounded-xl border border-border bg-bg1 p-5 flex flex-col justify-between gap-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-text_primary">
            Accuracy Trend
          </h2>
          <p className="text-xs text-text_muted">
            Daily pass rate across recent evaluated attempts (UTC)
          </p>
        </div>

        {activePoint && (
          <div className="text-xs tabular-nums text-text_muted bg-bg2/70 px-2.5 py-1 rounded-md">
            <span className="font-medium text-text_primary">
              {activePoint.label}:
            </span>{" "}
            {activePoint.accuracy}% ({activePoint.correct}/
            {activePoint.attempts} correct)
          </div>
        )}
      </div>

      {trend.length === 0 ? (
        <p className="text-sm text-text_muted py-6">
          Submit solutions to see your daily accuracy trend over time.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="w-full overflow-hidden">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-36 overflow-visible"
              role="img"
              aria-label="Daily accuracy percentage trend line"
            >
              {/* Subtle reference lines at 0%, 50%, and 100% */}
              {[0, 50, 100].map((level) => {
                const y = padY + ((100 - level) / 100) * innerH;
                return (
                  <line
                    key={level}
                    x1={padX}
                    x2={width - padX}
                    y1={y}
                    y2={y}
                    stroke="var(--border)"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                );
              })}

              {areaPath && (
                <path
                  d={areaPath}
                  fill="var(--accent)"
                  fillOpacity="0.1"
                />
              )}

              {coords.length > 1 && (
                <polyline
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylinePoints}
                />
              )}

              {coords.map(({ x, y, pt, idx }) => {
                const isSelected = idx === activeIndex;
                return (
                  <g
                    key={pt.date}
                    tabIndex={0}
                    role="button"
                    aria-label={`${pt.label}: ${pt.accuracy}% accuracy across ${pt.attempts} attempts`}
                    onMouseEnter={() => setSelectedIdx(idx)}
                    onFocus={() => setSelectedIdx(idx)}
                    onClick={() => setSelectedIdx(idx)}
                    className="cursor-pointer focus:outline-none"
                  >
                    <circle cx={x} cy={y} r={12} fill="transparent" />
                    <circle
                      cx={x}
                      cy={y}
                      r={isSelected ? 5 : 3.5}
                      fill={isSelected ? "var(--accent)" : "var(--bg-1)"}
                      stroke="var(--accent)"
                      strokeWidth="2"
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex items-center justify-between text-[11px] text-text_muted px-2 tabular-nums">
            <span>{trend[0].label}</span>
            {trend.length > 2 && (
              <span>{trend[Math.floor(trend.length / 2)].label}</span>
            )}
            {trend.length > 1 && <span>{trend[trend.length - 1].label}</span>}
          </div>
        </div>
      )}
    </section>
  );
}
