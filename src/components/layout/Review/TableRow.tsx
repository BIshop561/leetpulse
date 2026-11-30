import clsx from "clsx";
import ProgressBar from "@/components/ui/Progressbar";
import Phases from "@/components/ui/Phases";
import { formatUtcDate, getDueStatus } from "@/lib/due";
import Link from "next/link";

type Props = {
  idx: number;
  questionNo: string | number;
  question: string;
  iteration: number;
  accuracy: number;
  phase: string;
  dueDate: string;
  rawDueDate?: string | Date;
  slug: string;
};

export default function TableRow({
  idx,
  questionNo,
  question,
  iteration,
  accuracy,
  phase,
  dueDate,
  rawDueDate,
  slug,
}: Props) {
  const bgColor = idx % 2 === 0 ? "bg-bg2/60" : "";
  const status = getDueStatus(rawDueDate ?? dueDate);
  const displayDate = rawDueDate ? formatUtcDate(rawDueDate) : dueDate;

  let dueTextColor = "text-text_muted";
  if (status === "today") {
    dueTextColor = "text-warning font-medium";
  } else if (status === "overdue") {
    dueTextColor = "text-error font-medium";
  }

  return (
    <Link
      href={`/problems/solve/${slug}`}
      className={clsx("block transition-colors")}
    >
      <div
        className={clsx(
          "grid grid-cols-[1fr_10fr_1fr_2fr_2fr_2fr] h-12 text-sm rounded-lg hover:bg-bg1 transition-colors",
          bgColor
        )}
      >
        <div className="flex justify-center items-center text-text_muted">
          {questionNo}
        </div>
        <div className="flex items-center px-4 font-medium text-text_primary truncate">
          {question}
        </div>
        <div className="flex justify-center items-center">{iteration}</div>
        <div className="flex justify-center items-center">
          <div className="w-1/2">
            <ProgressBar value={accuracy} />
          </div>
        </div>
        <div className="flex justify-center items-center">
          <Phases variant={phase} />
        </div>
        <div
          className={clsx(
            "flex justify-center items-center text-xs md:text-sm",
            dueTextColor
          )}
        >
          {displayDate}
        </div>
      </div>
    </Link>
  );
}
