// Loading state for an artist's show page (ShowAdmin, batch 3). Mirrors
// its first paint: back link, the show header with the status column,
// the tab bar, then the active tab's panel.

import { Skeleton, SkeletonStatStrip } from "@/components/ui/Skeleton";

export default function ShowAdminLoading() {
  return (
    <main className="min-h-[calc(100vh-57px)]" style={{ background: "var(--paper)" }} aria-busy>
      <div className="mx-auto flex max-w-[1200px] flex-col gap-7 px-4 py-10 md:px-8">
        <Skeleton style={{ height: 13, width: 110 }} />
        <div className="flex items-end justify-between gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <Skeleton style={{ height: 11, width: 160, maxWidth: "60%" }} />
            <Skeleton style={{ height: 44, width: 340, maxWidth: "90%" }} />
            <Skeleton style={{ height: 15, width: 220, maxWidth: "70%" }} />
          </div>
          <Skeleton style={{ height: 24, width: 96, borderRadius: "var(--radius-pill)" }} />
        </div>
        <div className="flex gap-2">
          {[72, 88, 64, 96, 80].map((w, i) => (
            <Skeleton key={i} style={{ height: 32, width: w, borderRadius: "var(--radius-pill)" }} />
          ))}
        </div>
        <SkeletonStatStrip />
        <Skeleton style={{ height: 280, borderRadius: 12 }} />
      </div>
    </main>
  );
}
