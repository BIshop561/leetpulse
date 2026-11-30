import Link from "next/link";

export default function ToDocumentation() {
  return (
    <section
      aria-label="Documentation"
      className="rounded-xl border border-border bg-bg1 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-semibold text-text_primary">
          Read Documentation
        </h2>
        <p className="text-xs sm:text-sm text-text_muted">
          Learn how to use LeetPulse for spaced-repetition DSA practice.
          LeetCode questions are copyrighted by LeetCode.
        </p>
      </div>

      <Link
        id="explore-read-docs-button"
        href="/docs"
        className="px-4 py-2 rounded-lg bg-text_primary text-bg0 text-sm font-medium hover:opacity-90 transition-opacity shrink-0 self-start sm:self-auto"
      >
        Read Docs
      </Link>
    </section>
  );
}
