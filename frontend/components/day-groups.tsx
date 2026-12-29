'use client';

import {
  Fragment,
  useSyncExternalStore,
  type ReactNode
} from 'react';

const DAY_MS = 86_400_000;
const noChanges = () => () => {};

function dayNumber(date: string | number, timeZone?: string) {
  // en-CA writes dates as YYYY-MM-DD.
  const day = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date(date));

  return Date.parse(day) / DAY_MS;
}

// Adds Today, Yesterday and Earlier headings to a newest-first list.
export function DayGroups({
  now,
  items
}: {
  now: number;
  items: { id: string; date: string; content: ReactNode }[];
}) {
  // The server does not know the viewer's time zone, so the first
  // render uses UTC on both sides and then switches to local days.
  const local = useSyncExternalStore(
    noChanges,
    () => true,
    () => false
  );
  const timeZone = local ? undefined : 'UTC';
  const today = dayNumber(local ? Date.now() : now, timeZone);

  const labels = items.map((item) => {
    const age = today - dayNumber(item.date, timeZone);

    if (age <= 0) {
      return 'Today';
    }

    return age === 1 ? 'Yesterday' : 'Earlier';
  });

  return (
    <div className="mt-8 space-y-3">
      {items.map((item, index) => (
        <Fragment key={item.id}>
          {labels[index] !== labels[index - 1] && (
            <h2 className="pt-3 text-xl font-black first:pt-0">
              {labels[index]}
            </h2>
          )}

          {item.content}
        </Fragment>
      ))}
    </div>
  );
}
