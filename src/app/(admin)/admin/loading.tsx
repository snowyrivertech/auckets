// Loading state for every admin page that doesn't ship its own (batch 3).
// Before this they sat blank while their queries ran.

import { SkeletonDashboardPage } from "@/components/ui/Skeleton";

export default function AdminLoading() {
  return <SkeletonDashboardPage />;
}
