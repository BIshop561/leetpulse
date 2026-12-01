"use client";

import { useState } from "react";
import type { ForecastDay } from "@/lib/dashboard";

type Props = {
  forecast: ForecastDay[];
};

const TRACK_HEIGHT_PX = 104;

export default function SevenDayForecast({ forecast }: Props) {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const maxCount = Math.max(1, ...forecast.map((d) => d.count));
  const totalWeek = forecast.reduce((sum, d) => sum + d.count, 0);
  const selectedDay = forecast[activeIndex] ?? forecast[0];

  return (
    <section
      aria-label="Seven-day review forecast"
      className="rounded-xl border border-border bg-bg1 p-5 flex flex-col justify-between gap-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-text_primary">
            7-Day Review Forecast
          </h2>
          <p className="text-xs text-text_muted">
            Scheduled reviews in UTC ({totalWeek} across next 7 days)
          </p>
        </div>

        {selectedDay && (
          <div className="text-xs tabular-nums text-text_muted bg-bg2 px-2.5 py-1 rounded-md">
            <span className="font-medium text-text_primary">
              {selectedDay.dayLabel} ({selectedDay.shortDate}):
            </span>{" "}
            {selectedDay.count} {selectedDay.count === 1 ? "review" : "reviews"}
            {selectedDay.overdueCount > 0
              ? ` · ${selectedDay.overdueCount} overdue`
              : ""}
          </div>
        )}
      </div>

      <div className="grid grid-cols-7 gap-1.5 sm:gap-3 pt-2">
        {forecast.map((day, idx) => {
          const barHeightPx =
            day.count === 0
              ? 8
              : Math.max(18, Math.round((day.count / maxCount) * TRACK_HEIGHT_PX));
          const isToday = idx === 0;
          const isSelected = idx === activeIndex;

          let barStyle: React.CSSProperties = {
            height: `${barHeightPx}px`,
            backgroundColor: "var(--text-muted)",
            opacity: 0.35,
          };

          if (day.count > 0) {
            barStyle = {
              height: `${barHeightPx}px`,
              backgroundColor: isToday ? "var(--accent)" : "var(--success)",
            };
          }

          return (
            <button
              key={day.date}
              id={`forecast-day-${day.date}`}
              type="button"
              onMouseEnter={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
              onClick={() => setActiveIndex(idx)}
              aria-label={`${day.dayLabel} ${day.shortDate}: ${day.count} reviews due`}
              className={`group flex flex-col items-center gap-2 rounded-lg p-1.5 transition-colors focus:outline-none ${
                isSelected ? "bg-bg2" : "hover:bg-bg2"
              }`}
            >
              <span className="text-xs font-medium tabular-nums text-text_primary">
                {day.count}
              </span>

              <div
                className="w-full flex items-end justify-center rounded-md bg-bg0 px-1 pt-2"
                style={{ height: `${TRACK_HEIGHT_PX + 8}px` }}
              >
                <div
                  className="w-full max-w-[26px] rounded-t-md transition-all duration-300 ease-out"
                  style={barStyle}
                />
              </div>

              <span
                className={`text-[11px] leading-tight truncate max-w-full ${
                  isToday
                    ? "font-semibold text-text_primary"
                    : "text-text_muted"
                }`}
              >
                {day.dayLabel}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
