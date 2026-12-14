// Loading state for the artist pages that don't ship their own (batch 3):
// the artist list and an artist's dashboard.

import { SkeletonDashboardPage } from "@/components/ui/Skeleton";

export default function ArtistLoading() {
  return <SkeletonDashboardPage />;
}
