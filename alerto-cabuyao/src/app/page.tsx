import { Hero } from "@/components/home/Hero";
import { HomeFeed } from "@/components/home/HomeFeed";
import { MOCK_REPORTS } from "@/lib/mock-data";

export default function HomePage() {
  return (
    <div className="space-y-8">
      <Hero />
      <HomeFeed initialReports={MOCK_REPORTS} />
    </div>
  );
}
