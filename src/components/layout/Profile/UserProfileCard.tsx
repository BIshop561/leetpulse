import ValueKeyDisplay from "@/components/ui/ValueKeyDisplay";
import LevelProgressCard from "@/components/ui/LevelProgressCard";
import { getLevelProgress, type LevelProgress } from "@/lib/level";
import { useUser } from "@/context/UserContext";

type Props = {
  name: string;
  username?: string;
  rank: number;
  level: number;
  xp: number;
  levelProgress?: LevelProgress;
  dateJoined: string;
};

export default function UserProfileCard({
  name,
  username: propUsername,
  rank,
  xp,
  levelProgress,
  dateJoined,
}: Props) {
  const user = useUser();
  const username = propUsername || user?.username || "guest";
  const progress = levelProgress ?? getLevelProgress(xp);

  return (
    <div className="flex flex-col gap-5 items-center p-6 w-full sm:w-80 rounded-xl border border-border bg-bg1">
      <div className="rounded-full h-24 w-24 border border-border flex items-center justify-center bg-bg0 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://api.dicebear.com/9.x/shapes/svg?seed=${username}&scale=80`}
          alt={`${username} avatar`}
          className="rounded-full h-full w-full object-cover"
        />
      </div>

      <div className="text-center">
        <div className="text-lg font-bold text-text_primary">{name}</div>
        <div className="text-xs text-text_muted">@{username}</div>
      </div>

      <div className="grid grid-cols-3 gap-2 w-full text-center border-y border-border py-3">
        <ValueKeyDisplay title="Rank" value={`#${rank}`} className="text-lg" />
        <ValueKeyDisplay
          title="Level"
          value={progress.level}
          className="text-lg"
        />
        <ValueKeyDisplay title="XP" value={progress.xp} className="text-lg" />
      </div>

      <LevelProgressCard progress={progress} compact />

      <div className="text-xs text-text_muted mt-auto">
        Joined {dateJoined}
      </div>
    </div>
  );
}
