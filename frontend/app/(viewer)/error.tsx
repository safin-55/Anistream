'use client';

import { ErrorState } from '@/components/ui';

export default function ViewerError({
  reset
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="space-y-4">
      <ErrorState message="Check your connection and try again." />

      <button className="ghost-button" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
