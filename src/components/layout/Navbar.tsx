"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser } from "@/context/UserContext";
import logo from "@/assets/logo.webp";
import Image from "next/image";
import { Cog6ToothIcon } from "@heroicons/react/24/outline";
import MobileNavbar from "./mobile-navbar";

const NAV_ITEMS = [
  { href: "/explore", label: "Dashboard" },
  { href: "/review", label: "Review" },
  { href: "/problems/add", label: "Add Problem" },
  { href: "/leaderboard", label: "Leaderboard" },
];

export default function Navbar() {
  const pathname = usePathname();
  const user = useUser();
  const username = user?.username || "guest";

  return (
    <>
      <nav
        aria-label="Primary navigation"
        className="sticky top-0 z-40 border-b border-border bg-bg0"
      >
        <div className="max-w-6xl w-full mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-8 h-14 text-sm">
          <div className="flex items-center gap-6">
            <Link
              href="/explore"
              className="flex items-center gap-2 font-semibold text-text_primary"
            >
              <Image src={logo} alt="leetpulse logo" width={22} height={22} />
              <span className="tracking-tight">leetpulse</span>
            </Link>

            <div className="hidden sm:flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`px-3 py-1.5 rounded-lg transition-colors ${
                      active
                        ? "bg-bg1 text-text_primary font-medium border border-border"
                        : "text-text_muted hover:text-text_primary hover:bg-bg1"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {typeof user?.xp === "number" && user.username && (
              <Link
                href="/profile"
                className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-md bg-bg1 border border-border text-xs font-medium tabular-nums text-text_muted hover:text-text_primary transition-colors"
              >
                {user.xp} XP
              </Link>
            )}

            <Link
              id="nav-settings-link"
              href="/settings"
              aria-label="Settings"
              className="p-1.5 rounded-lg text-text_muted hover:text-text_primary hover:bg-bg1 transition-colors"
            >
              <Cog6ToothIcon className="w-5 h-5" />
            </Link>

            <Link
              id="nav-profile-link"
              href="/profile"
              aria-label="Profile"
              className={`rounded-full p-0.5 border transition-colors ${
                pathname === "/profile" ? "border-accent" : "border-border"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://api.dicebear.com/9.x/shapes/svg?seed=${username}&scale=80`}
                alt={`${username} avatar`}
                className="w-6 h-6 rounded-full"
              />
            </Link>
          </div>
        </div>
      </nav>

      <MobileNavbar />
    </>
  );
}
