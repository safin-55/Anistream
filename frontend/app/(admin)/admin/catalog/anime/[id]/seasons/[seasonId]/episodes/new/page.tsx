import { notFound } from 'next/navigation';

import { EpisodeForm } from '@/components/episode-form';
import { serverApi } from '@/lib/server-api';

export default async function NewEpisodePage({
  params
}: {
  params: Promise<{
    id: string;
    seasonId: string;
  }>;
}) {
  const { seasonId } = await params;

  let result: any;

  try {
    result = await serverApi<any>(
      `/admin/seasons/${seasonId}`
    );
  } catch {
    notFound();
  }

  const season = result?.data || result;

  return (
    <div className="mx-auto w-full max-w-4xl">
      <p className="eyebrow">Administration</p>

      <h1 className="mt-2 text-4xl font-black">
        Add episode
      </h1>

      <p className="muted mt-3">
        Upload a new episode to{' '}
        <strong className="text-white">
          {season.title || 'this season'}
        </strong>
        .
      </p>

      <EpisodeForm seasonId={seasonId} />
    </div>
  );
}