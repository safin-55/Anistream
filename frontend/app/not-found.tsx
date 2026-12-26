import Link from 'next/link';

import { Navigation } from '@/components/navigation';

export default function NotFound() {
  return (
    <>
      <Navigation />

      <main className="container-wide grid min-h-[75vh] place-items-center py-20">
        <div className="text-center">
          <p className="eyebrow">
            404 · unavailable
          </p>

          <h1 className="mt-3 text-5xl font-black">
            This title wandered off.
          </h1>

          <p className="muted mx-auto mt-4 max-w-md">
            The page may be unpublished, private, or no longer available.
          </p>

          <Link
            className="lime-button mt-7 inline-block"
            href="/discover"
          >
            Return to discovery
          </Link>
        </div>
      </main>
    </>
  );
}
