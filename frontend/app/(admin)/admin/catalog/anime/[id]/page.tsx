import Link from 'next/link';
import { notFound } from 'next/navigation';

import { AnimeForm } from '@/components/admin-forms';
import { serverApi } from '@/lib/server-api';

export default async function EditAnimePage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let result: any;

  try {
    result = await serverApi<any>(
      `/admin/anime/${id}`
    );
  } catch {
    notFound();
  }

  const anime = result?.data || result;
  const seasons = anime.seasons || [];

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Administration</p>

          <h1 className="mt-2 text-4xl font-black">
            Edit anime
          </h1>

          <p className="muted mt-3">
            Manage the anime details and seasons.
          </p>
        </div>

        <Link
          href={`/admin/catalog/anime/${id}/seasons/new`}
          className="rounded-full bg-[#b7f36b] px-5 py-3 font-black text-[#101510] transition hover:bg-[#d0ff9b]"
        >
          Add season
        </Link>
      </div>

      <AnimeForm
        anime={anime}
        genres={[]}
      />

      <section className="mt-10">
        <div className="flex items-center justify-between">
          <div>
            <p className="eyebrow">Content structure</p>

            <h2 className="mt-2 text-2xl font-black">
              Seasons
            </h2>
          </div>

          <Link
            href={`/admin/catalog/anime/${id}/seasons/new`}
            className="text-sm font-bold text-[#b7f36b]"
          >
            Add another season →
          </Link>
        </div>

        <div className="mt-5 space-y-3">
          {seasons.length ? (
            seasons.map((season: any) => (
              <Link
                key={season.id}
                href={`/admin/catalog/anime/${id}/seasons/${season.id}`}
                className="block rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.05] to-[#0b100d] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#b7f36b]/50"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#b7f36b]">
                      Season {season.seasonNumber}
                    </p>

                    <h3 className="mt-1 font-bold text-white">
                      {season.title}
                    </h3>
                  </div>

                  <span className="text-sm text-[#b7f36b]">
                    Manage episodes →
                  </span>
                </div>
              </Link>
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-8 text-center">
              <p className="font-bold text-white">
                No seasons created yet
              </p>

              <p className="mt-2 text-sm text-[#aeb9af]">
                Create a season before uploading episodes.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}