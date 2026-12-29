'use client';

import { useEffect, useRef, useState } from 'react';
import { Film } from 'lucide-react';

// Shows a frame from the clip itself, so no image has to be stored.
export function ClipThumbnail({ id }: { id: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);

  // Video data is only requested once the card is nearly on screen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );

    if (box.current) {
      observer.observe(box.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={box}
      aria-hidden="true"
      className="relative grid aspect-video place-items-center overflow-hidden rounded-xl bg-black/50"
    >
      <Film className="muted" size={28} />

      {visible && (
        <video
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity ${
            ready ? 'opacity-100' : 'opacity-0'
          }`}
          muted
          playsInline
          preload="metadata"
          tabIndex={-1}
          src={`/api/media/${id}#t=0.5`}
          onLoadedData={() => setReady(true)}
        />
      )}
    </div>
  );
}
