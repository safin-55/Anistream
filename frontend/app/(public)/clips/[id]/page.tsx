import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getClip } from '@/lib/clips';
import { SITE_URL } from '@/lib/constants';
import { VideoPlayer } from '@/components/video-player';
import { CopyLinkButton } from '@/components/client-actions';

export async function generateMetadata({
  params
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const clip = await getClip((await params).id);

  if (!clip) {
    return { title: 'AniStream' };
  }

  const title = `${clip.title} | AniStream`;

  if (clip.visibility !== 'public') {
    return { title, robots: { index: false } };
  }

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description: clip.synopsis,
    openGraph: {
      type: 'website',
      siteName: 'AniStream',
      title: clip.title,
      description: clip.synopsis,
      url: `/clips/${clip.id}`
    },
    twitter: { card: 'summary_large_image' }
  };
}

export default async function ClipPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const upload = await getClip((await params).id);

  if (!upload) {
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
