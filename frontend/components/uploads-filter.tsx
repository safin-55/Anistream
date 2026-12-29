'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { FormEvent } from 'react';

import { pageHref } from '@/lib/paging';

const PATH = '/creator/uploads';

export function UploadsFilter({
  q,
  visibility
}: {
  q: string;
  visibility: string;
}) {
  const router = useRouter();

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);

    router.push(
      pageHref(PATH, {
        q: String(data.get('q')).trim(),
        visibility: String(data.get('visibility'))
      })
    );
  }

  return (
    <form
      action={PATH}
      onSubmit={apply}
      className="mt-8 flex flex-wrap items-center gap-3"
    >
      <input
        aria-label="Search your uploads"
        className="field mt-0! min-w-0 flex-1 basis-56"
        type="search"
        name="q"
        maxLength={120}
        defaultValue={q}
        placeholder="Search by title"
      />

      <select
        aria-label="Filter by visibility"
        className="field mt-0! w-auto!"
        name="visibility"
        defaultValue={visibility}
        onChange={(event) =>
          event.currentTarget.form?.requestSubmit()
        }
      >
        <option value="">All clips</option>
        <option value="public">Public</option>
        <option value="private">Private</option>
      </select>

      <button className="ghost-button">Search</button>

      {(q || visibility) && (
        <Link className="muted text-sm" href={PATH}>
          Clear
        </Link>
      )}
    </form>
  );
}
