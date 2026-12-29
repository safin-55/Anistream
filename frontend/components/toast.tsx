'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, CircleAlert, X } from 'lucide-react';

type ToastKind = 'success' | 'error';

type ToastMessage = {
  id: number;
  text: string;
  kind: ToastKind;
};

const EVENT = 'anistream:toast';
const VISIBLE_MS = 5000;

let nextId = 1;

export function toast(
  text: string,
  kind: ToastKind = 'success'
) {
  window.dispatchEvent(
    new CustomEvent<ToastMessage>(EVENT, {
      detail: { id: nextId++, text, kind }
    })
  );
}

// Rendered once in the root layout so messages survive page changes.
export function Toaster() {
  const [items, setItems] = useState<ToastMessage[]>([]);

  function dismiss(id: number) {
    setItems((current) =>
      current.filter((item) => item.id !== id)
    );
  }

  useEffect(() => {
    const show = (event: Event) => {
      const item = (event as CustomEvent<ToastMessage>).detail;

      setItems((current) => [...current.slice(-2), item]);
      setTimeout(() => dismiss(item.id), VISIBLE_MS);
    };

    window.addEventListener(EVENT, show);

    return () => window.removeEventListener(EVENT, show);
  }, []);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-3 bottom-4 z-50 flex flex-col items-end gap-3 sm:left-auto sm:right-6 sm:w-96"
    >
      {items.map((item) => (
        <div
          key={item.id}
          role={item.kind === 'error' ? 'alert' : 'status'}
          className="surface pointer-events-auto flex w-full items-center gap-3 p-4 text-sm"
        >
          {item.kind === 'error' ? (
            <CircleAlert
              className="shrink-0 text-red-300"
              size={18}
            />
          ) : (
            <CheckCircle2
              className="shrink-0 text-[var(--lime)]"
              size={18}
            />
          )}

          <span className="min-w-0 flex-1 break-words">
            {item.text}
          </span>

          <button
            aria-label="Dismiss message"
            className="muted hover:text-[var(--lime)]"
            onClick={() => dismiss(item.id)}
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
