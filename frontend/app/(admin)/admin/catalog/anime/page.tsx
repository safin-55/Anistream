import Link from 'next/link';

import {
  page,
  serverApi
} from '@/lib/server-api';

import type { Anime } from '@/lib/types';

export default async function AdminAnimePage() {
  const anime = await serverApi<any>(
    '/admin/anime?limit=50'
  ).then(page<Anime>);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Administration</p>

          <h1 className="mt-2 text-4xl font-black">
            Anime catalogue
          </h1>

          <p className="muted mt-3">
            Create and manage anime titles for AniStream.
          </p>
        </div>

        <Link
          href="/admin/catalog/anime/new"
          className="lime-button"
        >
          Add anime
        </Link>
      </div>

      <div className="surface mt-8 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-[var(--line)] text-xs uppercase text-[var(--lime)]">
            <tr>
              <th className="p-4">Title</th>
              <th className="p-4">Year</th>
              <th className="p-4">Status</th>
              <th className="p-4">Published</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>

          <tbody>
            {anime.data.map((item) => (
              <tr
                key={item.id}
                className="border-b border-[var(--line)] last:border-0"
              >
                <td className="p-4 font-semibold">
                  {item.title}
                </td>

                <td className="p-4">
                  {item.releaseYear}
                </td>

                <td className="p-4 capitalize">
                  {item.status}
                </td>

                <td className="p-4">
                  {item.isPublished ? (
                    <span className="text-[var(--lime)]">
                      Yes
                    </span>
                  ) : (
                    <span className="muted">No</span>
                  )}
                </td>

                <td className="p-4">
                  <Link
                    href={`/admin/catalog/anime/${item.id}`}
                    className="text-[var(--lime)]"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {anime.data.length === 0 && (
        <div className="surface muted mt-8 p-8 text-center">
          No anime titles have been added yet.
        </div>
      )}
    </div>
  );
}