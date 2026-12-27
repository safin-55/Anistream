import { notFound } from 'next/navigation';

import { SeasonForm } from '@/components/admin-forms';
import { serverApi } from '@/lib/server-api';

export default async function NewSeasonPage({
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

  return (
    <div className="max-w-3xl">
      <p className="eyebrow">Administration</p>

      <h1 className="mt-2 text-4xl font-black">
        Add season
      </h1>

      <p className="muted mt-3">
        Add a new season for{' '}
        <strong className="text-white">
          {anime.title}
        </strong>
        .
      </p>

      <SeasonForm animeId={id} />
    </div>
  );
}