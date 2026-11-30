"use client";

import { useState } from "react";
import { CalendarDaysIcon } from "@heroicons/react/24/outline";

export interface ChangelogEntry {
  version: string;
  date: string;
  title: string;
  improvements: string[];
  fixes: string[];
  message: string[];
}

type Props = {
  entries: ChangelogEntry[];
};

export default function ChangelogSection({ entries }: Props) {
  const [expanded, setExpanded] = useState<boolean>(false);
  const visibleEntries = expanded ? entries : entries.slice(0, 2);
  const hiddenCount = Math.max(0, entries.length - 2);

  return (
    <section aria-label="Changelog" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-text_primary">
            News &amp; Updates
          </h2>
          <p className="text-xs sm:text-sm text-text_muted">
            Release history, feature updates, and bug fixes
          </p>
        </div>

        {hiddenCount > 0 && (
          <button
            id="changelog-toggle-button"
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="text-xs font-medium text-accent hover:underline"
          >
            {expanded
              ? "Show latest only"
              : `Show all ${entries.length} releases`}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleEntries.map((entry) => (
          <article
            key={`${entry.version}-${entry.date}`}
            className="rounded-xl border border-border bg-bg1 p-5 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
              <div className="flex items-center gap-2">
                {entry.version && (
                  <span className="px-2 py-0.5 rounded-md bg-bg2 text-xs font-semibold text-text_primary tabular-nums">
                    {entry.version}
                  </span>
                )}
                <h3 className="text-sm font-semibold text-text_primary">
                  {entry.title}
                </h3>
              </div>
              <span className="flex items-center gap-1 text-xs text-text_muted shrink-0">
                <CalendarDaysIcon className="w-4 h-4 text-text_muted" />
                {entry.date}
              </span>
            </div>

            {entry.message.length > 0 && (
              <ChangelogGroup label="Announcement" items={entry.message} />
            )}
            {entry.improvements.length > 0 && (
              <ChangelogGroup label="Improvements" items={entry.improvements} />
            )}
            {entry.fixes.length > 0 && (
              <ChangelogGroup label="Fixes" items={entry.fixes} />
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

function ChangelogGroup({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="flex flex-col gap-1">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-text_muted">
        {label}
      </h4>
      <ul className="flex flex-col gap-1 text-sm text-text_primary/90">
        {items.map((item, idx) => (
          <li key={idx} className="list-disc list-inside text-xs sm:text-sm">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
