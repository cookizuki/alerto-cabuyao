import { Hero } from "@/components/home/Hero";
import { HomeFeed } from "@/components/home/HomeFeed";
import { getSessionProfile } from "@/lib/auth/session";
import { fetchFeed } from "@/lib/reports/feed";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const session = await getSessionProfile();
  const supabase = await createClient();
  const userId = session?.user.id ?? null;
  const reports = await fetchFeed(supabase, userId);

  return (
    <div className="space-y-8">
      <Hero reports={reports} />
      <HomeFeed initialReports={reports} userId={userId} />
    </div>
  );
}
