import Link from "next/link";
import {
  SparklesIcon,
  QueueListIcon,
  PlusIcon,
  TrophyIcon,
} from "@heroicons/react/24/outline";
import { usePathname } from "next/navigation";

const MOBILE_LINKS = [
  { href: "/explore", label: "Dashboard", Icon: SparklesIcon },
  { href: "/review", label: "Review", Icon: QueueListIcon },
  { href: "/problems/add", label: "Add", Icon: PlusIcon },
  { href: "/leaderboard", label: "Ranks", Icon: TrophyIcon },
];

export default function MobileNavbar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="sm:hidden fixed bottom-0 left-0 right-0 w-full bg-bg0 border-t border-border flex justify-around items-center py-2 px-2 z-50"
    >
      {MOBILE_LINKS.map(({ href, label, Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={`flex-1 flex flex-col items-center gap-0.5 text-[11px] rounded-lg py-1 transition-colors ${
              active
                ? "text-accent font-medium bg-bg1"
                : "text-text_muted hover:text-text_primary"
            }`}
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
