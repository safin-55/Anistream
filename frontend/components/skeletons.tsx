function Block({ className }: { className: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-white/10 motion-reduce:animate-none ${className}`}
    />
  );
}

function Loading({
  label,
  className,
  count,
  children
}: {
  label: string;
  className: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>

      <div aria-hidden="true" className={className}>
        {Array.from({ length: count }, (_, index) => (
          <div key={index}>{children}</div>
        ))}
      </div>
    </div>
  );
}

export function PosterSkeleton() {
  return (
    <Loading
      label="Loading your list"
      className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-5"
      count={5}
    >
      <Block className="aspect-[2/3]" />
    </Loading>
  );
}

export function HistorySkeleton() {
  return (
    <Loading
      label="Loading your history"
      className="mt-8 space-y-3"
      count={3}
    >
      <div className="surface space-y-3 p-4">
        <Block className="h-5 w-48" />
        <Block className="h-2" />
        <Block className="h-3 w-24" />
      </div>
    </Loading>
  );
}

export function UploadsSkeleton() {
  return (
    <Loading
      label="Loading your clips"
      className="mt-8 grid gap-4 md:grid-cols-2"
      count={4}
    >
      <div className="surface space-y-4 p-5">
        <Block className="aspect-video" />
        <Block className="h-5 w-40" />
        <Block className="h-3" />
      </div>
    </Loading>
  );
}
