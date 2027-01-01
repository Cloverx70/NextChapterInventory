export default function DashboardSkeleton() {
  return (
    <main className="min-w-0 flex-1 bg-section-bg">
      <section className="mx-auto flex w-full max-w-[1800px] flex-col gap-5 p-4 sm:p-5 lg:p-6">
        <div className="flex animate-pulse flex-col gap-3">
          <div className="h-4 w-28 rounded bg-soft-bg" />
          <div className="h-8 w-64 rounded bg-soft-bg" />
          <div className="h-4 w-80 max-w-full rounded bg-soft-bg" />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-40 animate-pulse rounded-2xl border border-border/70 bg-white"
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="h-[390px] animate-pulse rounded-2xl border border-border/70 bg-white xl:col-span-8" />
          <div className="h-[390px] animate-pulse rounded-2xl bg-accent-burgundy/80 xl:col-span-4" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-40 animate-pulse rounded-2xl border border-border/70 bg-white"
            />
          ))}
        </div>
      </section>
    </main>
  );
}
