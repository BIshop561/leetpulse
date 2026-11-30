import changelog from "@/data/changelog.json";
import Footer from "@/components/ui/Footer";
import DashboardClient from "@/components/layout/Dashboard/DashboardClient";
import ChangelogSection, {
  type ChangelogEntry,
} from "@/components/layout/Dashboard/ChangelogSection";
import ToDocumentation from "./ToDocumentation";

export default function Explore() {
  return (
    <div className="min-h-screen flex flex-col gap-8 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 sm:pb-12">
      <DashboardClient />
      <ToDocumentation />
      <ChangelogSection entries={changelog as ChangelogEntry[]} />
      <Footer />
    </div>
  );
}

export const metadata = {
  title: "Dashboard | leetpulse",
  description:
    "Track your spaced-repetition LeetCode reviews, 7-day forecast, and XP level progression.",
};
