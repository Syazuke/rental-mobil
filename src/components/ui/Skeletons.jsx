export function SkeletonBox({ className = "", gold = false }) {
  return <div className={`${gold ? "skel-gold" : "skel"} ${className}`} />;
}

export function VehicleCardSkeleton() {
  return (
    <article className="bg-surface rounded-[18px] sm:rounded-[20px] p-3 sm:p-4 lg:p-5 border border-line flex flex-col card-shadow">
      <SkeletonBox className="aspect-[4/3] w-full rounded-xl sm:rounded-2xl mb-3 sm:mb-4" />
      <div className="flex items-start justify-between gap-2 mb-2 sm:mb-3">
        <div className="space-y-1.5 flex-1">
          <SkeletonBox className="h-4 sm:h-5 w-3/4 rounded-md" />
          <SkeletonBox className="h-3 w-1/3 rounded-md" />
        </div>
        <SkeletonBox className="h-4 sm:h-5 w-20 sm:w-24 rounded-md shrink-0" gold />
      </div>
      <div className="flex items-center justify-between py-2 sm:py-3 border-t border-line-subtle mb-3 sm:mb-4 gap-2">
        <SkeletonBox className="h-4 w-16 rounded-md" />
        <SkeletonBox className="h-4 w-14 rounded-md" />
        <SkeletonBox className="h-4 w-12 rounded-md" />
      </div>
      <SkeletonBox className="h-10 w-full rounded-xl mt-auto" gold />
    </article>
  );
}

export function HomeSkeleton() {
  return (
    <div>
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24">
        <div className="rounded-[32px] border border-line bg-surface p-5 sm:p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start overflow-hidden">
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col">
            <div className="space-y-3 mb-4">
              <SkeletonBox className="h-9 sm:h-12 w-full max-w-xl" />
              <SkeletonBox className="h-9 sm:h-12 w-4/5 max-w-md" />
            </div>
            <div className="space-y-2 mb-6">
              <SkeletonBox className="h-4 w-full max-w-lg rounded-md" />
              <SkeletonBox className="h-4 w-3/4 max-w-md rounded-md" />
            </div>
            <div className="flex flex-wrap gap-3 mb-4">
              <SkeletonBox className="h-11 w-40 rounded-xl" gold />
              <SkeletonBox className="h-11 w-44 rounded-xl" />
            </div>
            <SkeletonBox className="h-4 w-72 max-w-full rounded-md mb-4" />
            <SkeletonBox className="aspect-video w-full rounded-2xl mt-2" />
          </div>

          <div className="lg:col-span-5 xl:col-span-4 bg-surface rounded-[24px] p-5 sm:p-7 card-shadow border border-line">
            <SkeletonBox className="h-7 w-32 mx-auto mb-5 rounded-lg" />
            <div className="space-y-3.5">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="space-y-1.5">
                  <SkeletonBox className="h-3 w-28 rounded-md" />
                  <SkeletonBox className="h-[42px] w-full rounded-xl" />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3">
                {Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className="space-y-1.5">
                    <SkeletonBox className="h-3 w-24 rounded-md" />
                    <SkeletonBox className="h-[42px] w-full rounded-xl" />
                  </div>
                ))}
              </div>
              <SkeletonBox className="h-12 w-full rounded-xl mt-1" gold />
            </div>
          </div>
        </div>
      </section>

      <section className="w-full py-12 sm:py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <SkeletonBox className="h-9 sm:h-11 w-full max-w-xl mx-auto mb-12 sm:mb-14 lg:mb-16" />
          <div className="flex flex-col gap-6 sm:gap-7 md:grid md:grid-cols-5 md:gap-4 items-center">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-3 w-full">
                <SkeletonBox
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl"
                  gold={i === 0}
                />
                <SkeletonBox className="h-4 w-24 rounded-md" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <SkeletonBox className="h-9 sm:h-10 w-full max-w-md" />
          <SkeletonBox className="h-5 w-24 rounded-md" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <VehicleCardSkeleton key={i} />
          ))}
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-line bg-surface p-5 flex flex-col items-center gap-2.5"
            >
              <SkeletonBox className="w-10 h-10 rounded-xl" gold />
              <SkeletonBox className="h-7 w-20 rounded-md" />
              <SkeletonBox className="h-3.5 w-24 rounded-md" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonBox key={i} className="aspect-[3/4] w-full rounded-2xl" />
          ))}
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="rounded-[32px] border border-line bg-surface card-shadow overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-center">
            <SkeletonBox className="h-4 w-28 rounded-md mb-3" gold />
            <SkeletonBox className="h-8 w-56 mb-3" />
            <div className="space-y-2 mb-5">
              <SkeletonBox className="h-4 w-full rounded-md" />
              <SkeletonBox className="h-4 w-4/5 rounded-md" />
            </div>
            <div className="space-y-2.5 mb-6">
              <SkeletonBox className="h-4 w-3/4 rounded-md" />
              <SkeletonBox className="h-4 w-2/3 rounded-md" />
            </div>
            <SkeletonBox className="h-11 w-48 rounded-xl" gold />
          </div>
          <div className="lg:col-span-7 h-[320px] sm:h-[380px] lg:min-h-[380px]">
            <SkeletonBox className="w-full h-full rounded-none" />
          </div>
        </div>
      </section>
    </div>
  );
}

export function KendaraanSkeleton() {
  return (
    <div className="max-w-[1440px] mx-auto px-4 py-10 space-y-8">
      <div className="space-y-3">
        <SkeletonBox className="h-8 w-64" gold />
        <SkeletonBox className="h-4 w-96 max-w-full" />
      </div>
      <div className="flex flex-wrap gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonBox key={i} className="h-10 w-28 rounded-full" />
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <VehicleCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="space-y-4">
        <SkeletonBox className="h-80 w-full rounded-2xl" />
        <div className="grid grid-cols-3 gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonBox key={i} className="h-20 w-full" />
          ))}
        </div>
      </div>
      <div className="space-y-5">
        <SkeletonBox className="h-6 w-32 rounded-full" gold />
        <SkeletonBox className="h-9 w-3/4" />
        <SkeletonBox className="h-7 w-44" gold />
        <div className="grid grid-cols-2 gap-3 pt-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonBox key={i} className="h-14 w-full" />
          ))}
        </div>
        <SkeletonBox className="h-12 w-full rounded-xl mt-4" gold />
      </div>
    </div>
  );
}

export function AdminSkeleton() {
  return (
    <div className="min-h-screen flex bg-canvas">
      <div className="hidden lg:flex flex-col gap-3 w-[88px] border-r border-line-subtle bg-chrome p-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonBox key={i} className="h-14 w-full rounded-xl" />
        ))}
      </div>
      <div className="flex-1 p-6 space-y-6">
        <div className="flex items-center justify-between">
          <SkeletonBox className="h-8 w-52" gold />
          <SkeletonBox className="h-10 w-32 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonBox key={i} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
        <SkeletonBox className="h-72 w-full rounded-2xl" />
      </div>
    </div>
  );
}
