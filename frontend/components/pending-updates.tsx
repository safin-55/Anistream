'use client';

import { useEffect, useState } from 'react';

const CHECK_MS = 500;

// With a Suspense placeholder on the page, a finished refresh or page
// change sometimes stays off screen until something else updates.
// In testing about 7% of removed titles stayed visible without this.
// Rendering nothing twice a second is enough to let it through.
export function PendingUpdates() {
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(
      () => setTick((tick) => tick + 1),
      CHECK_MS
    );

    return () => clearInterval(timer);
  }, []);

  return null;
}
