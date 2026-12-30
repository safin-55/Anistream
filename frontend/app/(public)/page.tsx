import Link from 'next/link';
import { serverApi, page } from '@/lib/server-api';
import type { Anime, CatalogueItem, Upload, Page } from '@/lib/types';
import { EmptyState, PosterShelf, SectionHeading } from '@/components/ui';

export default async function HomePage() {
  const [featured, latest, uploads] = await Promise.all([
    serverApi<Page<Anime> | Anime[]>('/anime?featured=true&limit=6').then(page<Anime>),
    serverApi<Page<Anime> | Anime[]>('/anime?limit=6').then(page<Anime>),
    serverApi<Page<Upload> | Upload[]>('/uploads/public?limit=5').then(page<Upload>),
  ]);
  const hero = featured.data[0] || latest.data[0];
  const clips: CatalogueItem[] = uploads.data.map(upload => ({
    id: upload.id, title: upload.title, synopsis: upload.synopsis,
    kind: 'upload', createdAt: upload.createdAt,
    detailPath: '/clips/' + upload.id,
  }));

  return (
    <main>
      <section className="container-wide py-8">
        <div className="surface relative isolate min-h-[390px] overflow-hidden rounded-3xl p-8 md:p-14">
          {hero?.posterUrl && <img src={hero.posterUrl} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-right" />}
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_75%_25%,rgba(216,255,54,.17),transparent_34%),linear-gradient(90deg,#101d15_4%,rgba(16,29,21,.92)_45%,rgba(16,29,21,.40))]" />
          <div className="relative max-w-xl py-12">
            <p className="eyebrow">Featured series</p>
            <h1 className="mt-3 text-4xl font-black tracking-tight md:text-6xl">{hero?.title || 'Discover your next story'}</h1>
            <p className="mt-4 line-clamp-3 max-w-lg text-[#cbd6cb]">{hero?.synopsis || 'Find anime, save your favourites and continue watching in one place.'}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link className="lime-button" href={hero ? '/anime/' + hero.id : '/discover'}>Explore series</Link>
              <Link className="ghost-button" href="/discover">Browse catalogue</Link>
            </div>
          </div>
        </div>
      </section>
      <section className="container-wide space-y-12 pb-16">
        <div><SectionHeading title="Explore the catalogue" href="/discover" />
          {latest.data.length ? <PosterShelf items={latest.data} /> : <EmptyState title="No published titles" detail="Published anime will appear here." />}
        </div>
        {featured.data.length > 0 && <div><SectionHeading title="Featured titles" /><PosterShelf items={featured.data} /></div>}
        {clips.length > 0 && <div><SectionHeading title="Creator clips" href="/discover?kind=upload" /><PosterShelf items={clips} /></div>}
      </section>
    </main>
  );
}
