import Link from 'next/link';

import {
  page,
  serverApi,
} from '@/lib/server-api';

import type {
  Anime,
  CatalogueItem,
  Page,
  Upload,
} from '@/lib/types';

import {
  EmptyState,
  PosterShelf,
  SectionHeading,
} from '@/components/ui';

import { FeaturedCarousel } from '@/components/featured-carousel';

export default async function HomePage() {
  const [
    featured,
    latest,
    uploads,
  ] = await Promise.all([
    serverApi<Page<Anime> | Anime[]>(
      '/anime?featured=true&limit=6',
    ).then(page<Anime>),

    serverApi<Page<Anime> | Anime[]>(
      '/anime?limit=6',
    ).then(page<Anime>),

    serverApi<Page<Upload> | Upload[]>(
      '/uploads/public?limit=5',
    ).then(page<Upload>),
  ]);

  const clips: CatalogueItem[] =
    uploads.data.map((upload) => ({
      id: upload.id,
      title: upload.title,
      synopsis: upload.synopsis,
      kind: 'upload',
      createdAt: upload.createdAt,
      detailPath: `/clips/${upload.id}`,
    }));

  const featuredItems =
    featured.data.length > 0
      ? featured.data
      : latest.data;

  return (
    <main>
      <FeaturedCarousel
        items={featuredItems}
      />

      <section className="container-wide space-y-12 pb-16">
        <div>
          <SectionHeading
            title="Explore the catalogue"
            href="/discover"
          />

          {latest.data.length ? (
            <PosterShelf
              items={latest.data}
            />
          ) : (
            <EmptyState
              title="No published titles"
              detail="Published anime will appear here."
            />
          )}
        </div>

        {featured.data.length > 0 && (
          <div>
            <SectionHeading title="Featured titles" />

            <PosterShelf
              items={featured.data}
            />
          </div>
        )}

        {clips.length > 0 && (
          <div>
            <SectionHeading
              title="Creator clips"
              href="/discover?kind=upload"
            />

            <PosterShelf items={clips} />
          </div>
        )}
      </section>
    </main>
  );
}