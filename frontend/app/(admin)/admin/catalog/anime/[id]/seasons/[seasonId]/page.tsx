import Link from 'next/link';
import { notFound } from 'next/navigation';

import { serverApi } from '@/lib/server-api';

export default async function SeasonEpisodesPage({
  params
}: {
  params: Promise<{
    id: string;
    seasonId: string;
  }>;
}) {
  const { id, seasonId } = await params;

  let result: any;

  try {
    result = await serverApi<any>(
      `/admin/seasons/${seasonId}`
    );
  } catch {
    notFound();
  }

  const season = result?.data || result;
  const episodes = season.episodes || [];

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Administration</p>

          <h1 className="mt-2 text-4xl font-black">
            {season.title || 'Season episodes'}
          </h1>

          <p className="muted mt-3">
            Manage and upload episodes for this season.
          </p>
        </div>

        <Link
          href={`/admin/catalog/anime/${id}/seasons/${seasonId}/episodes/new`}
          className="rounded-full bg-[#b7f36b] px-5 py-3 font-black text-[#101510] transition hover:bg-[#d0ff9b]"
        >
          Add episode
        </Link>
      </div>

      <div className="mt-8 space-y-3">
        {episodes.length ? (
          episodes.map((episode: any) => (
            <div
              key={episode.id}
              className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.05] to-[#0b100d] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#b7f36b]">
                    Episode {episode.episodeNumber}
                  </p>

                  <h2 className="mt-1 text-lg font-bold text-white">
                    {episode.title}
                  </h2>

                  {episode.synopsis && (
                    <p className="mt-2 text-sm text-[#aeb9af]">
                      {episode.synopsis}
                    </p>
                  )}
                </div>

                <Link
                  href={`/watch/${episode.id}`}
                  className="rounded-full border border-[#405344] px-4 py-2 text-sm font-bold text-[#b7f36b] transition hover:border-[#b7f36b]"
                >
                  Preview episode
                </Link>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-10 text-center">
            <p className="text-lg font-bold text-white">
              No episodes yet
            </p>

            <p className="mt-2 text-sm text-[#aeb9af]">
              Upload Episode 1 to start this season.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}