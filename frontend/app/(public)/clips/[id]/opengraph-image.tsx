import { ImageResponse } from 'next/og';

import { getClip } from '@/lib/clips';

export const alt = 'AniStream creator clip';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// The picture shown when a public clip link is shared.
export default async function ClipImage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const clip = await getClip((await params).id);

  if (clip?.visibility !== 'public') {
    return new Response('Not found', { status: 404 });
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 80,
          color: '#f5f8f3',
          background: 'linear-gradient(145deg, #24452f, #0a120d 60%)'
        }}
      >
        <div style={{ display: 'flex', fontSize: 40, color: '#d8ff36' }}>
          AniStream
        </div>

        <div
          style={{
            display: 'block',
            fontSize: 80,
            lineHeight: 1.15,
            lineClamp: 3,
            wordBreak: 'break-word'
          }}
        >
          {clip.title}
        </div>

        <div style={{ display: 'flex', fontSize: 34, color: '#aebcaf' }}>
          Watch this creator clip
        </div>
      </div>
    ),
    {
      ...size,
      // The default is a year, which would keep an old title.
      headers: { 'Cache-Control': 'public, max-age=300' }
    }
  );
}
