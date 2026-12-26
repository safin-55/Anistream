import { notFound } from 'next/navigation';

import { AnimeForm } from '@/components/admin-forms';
import { serverApi } from '@/lib/server-api';
import type { Anime } from '@/lib/types';

export default async function EditAnimePage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let anime: Anime;

  try {
    anime = await serverApi<Anime>(
      `/admin/anime/${id}`
    );
  } catch {
    notFound();
  }

  return (
    <div className="max-w-3xl">
      <p className="eyebrow">Administration</p>

      <h1 className="mt-2 text-4xl font-black">
        Edit anime
      </h1>

      <p className="muted mt-3">
        Update this anime title and publication settings.
      </p>

      <AnimeForm
        anime={anime}
        genres={[]}
      />
    </div>
  );
}