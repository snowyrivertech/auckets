// Loading state for the new-show form (batch 3): header, then the form's
// stacked fields in its 640px column.

import { Skeleton, SkeletonPageHeader } from "@/components/ui/Skeleton";

export default function NewShowLoading() {
  return (
    <main className="min-h-[calc(100vh-57px)]" style={{ background: "var(--paper)" }} aria-busy>
      <div className="mx-auto flex max-w-[640px] flex-col gap-6 px-4 py-10 md:px-8">
        <SkeletonPageHeader />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex flex-col gap-2">
            <Skeleton style={{ height: 12, width: 90 }} />
            <Skeleton style={{ height: 42, borderRadius: 10 }} />
          </div>
        ))}
        <Skeleton style={{ height: 44, width: 160, borderRadius: "var(--radius-pill)" }} />
      </div>
    </main>
  );
}
