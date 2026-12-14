// Loading state for a fan's allocation result (batch 3): the headline,
// the room map, then the seat summary card, in the page's 1000px column.

import { Skeleton, SkeletonPageHeader } from "@/components/ui/Skeleton";

export default function AllocationLoading() {
  return (
    <main className="min-h-[calc(100vh-57px)]" style={{ background: "var(--paper)" }} aria-busy>
      <div className="mx-auto flex flex-col gap-6 px-4 py-10 md:px-7" style={{ maxWidth: 1000 }}>
        <SkeletonPageHeader />
        <Skeleton style={{ height: 320, borderRadius: 12 }} />
        <Skeleton style={{ height: 140, borderRadius: 12 }} />
      </div>
    </main>
  );
}
