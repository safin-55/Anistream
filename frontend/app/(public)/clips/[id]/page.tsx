import { notFound } from 'next/navigation';

import { serverApi } from '@/lib/server-api';
import type { Upload } from '@/lib/types';
import { VideoPlayer } from '@/components/video-player';
import { CopyLinkButton } from '@/components/client-actions';

export default async function ClipPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let upload: Upload;

  try {
    upload = await serverApi<Upload>(`/uploads/${id}`);
  } catch {
    notFound();
  }

  return (
    <main className="container-wide py-10">
      <p className="eyebrow">Creator clip</p>

      <h1 className="mt-2 break-words text-4xl font-black">
        {upload.title}
      </h1>

      <p className="muted mt-3 max-w-2xl">
        {upload.synopsis}
      </p>

      <div className="mt-8">
        <VideoPlayer
          playback={{
            episodeId: '',
            type: 'upload',
            url: upload.streamPath,
            previousEpisodeId: null,
            nextEpisodeId: null
          }}
          episodeId=""
          duration={0}
          initialPosition={0}
          signedIn={false}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <p className="muted text-sm">
          Visibility: {upload.visibility}
        </p>

        {upload.visibility === 'public' && (
          <CopyLinkButton path={`/clips/${upload.id}`} />
        )}
      </div>
    </main>
  );
}
