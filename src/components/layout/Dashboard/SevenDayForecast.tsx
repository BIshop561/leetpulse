"use client";

import { useState } from "react";
import type { ForecastDay } from "@/lib/dashboard";

type Props = {
  forecast: ForecastDay[];
};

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
          <div className="text-xs tabular-nums text-text_muted bg-bg2/70 px-2.5 py-1 rounded-md">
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

      <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-40 pt-4">
        {forecast.map((day, idx) => {
          const heightPercent =
            day.count === 0
              ? 6
              : Math.max(16, Math.round((day.count / maxCount) * 100));
          const isToday = idx === 0;
          const isSelected = idx === activeIndex;

          let barColor = "bg-text_muted/40 group-hover:bg-text_muted/70";
          if (day.count > 0) {
            barColor = isToday
              ? "bg-accent"
              : "bg-success/80 group-hover:bg-success";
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
              className={`group flex flex-col items-center justify-end h-full gap-2 rounded-lg p-1.5 transition-colors focus:outline-none ${
                isSelected ? "bg-bg2/60" : "hover:bg-bg2/40"
              }`}
            >
              <span className="text-xs font-medium tabular-nums text-text_primary">
                {day.count}
              </span>

              <div className="w-full flex-1 flex items-end justify-center">
                <div
                  className={`w-full max-w-[28px] rounded-t-md transition-all duration-300 ease-out ${barColor}`}
                  style={{ height: `${heightPercent}%` }}
                />
              </div>

              <span
                className={`text-[11px] leading-tight truncate ${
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
