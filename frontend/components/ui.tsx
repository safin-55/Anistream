import Link from 'next/link';
import { ArrowRight, LoaderCircle } from 'lucide-react';

import type {
  Anime,
  CatalogueItem,
  Episode,
  Page
} from '@/lib/types';

import { publicPoster } from '@/lib/constants';
import { pageHref } from '@/lib/paging';

export function LoadingState({
  label = 'Loading'
}: {
  label?: string;
}) {
  return (
    <div className="surface muted flex min-h-40 items-center justify-center gap-2 p-8">
      <LoaderCircle className="animate-spin" size={18} />
      {label}
    </div>
  );
}

export function ErrorState({
  message = 'Something went wrong.'
}: {
  message?: string;
}) {
  return (
    <div className="surface border-red-900/60 p-6 text-red-200">
      <p className="font-semibold">Unable to load this section</p>
      <p className="mt-1 text-sm opacity-80">{message}</p>
    </div>
  );
}

export function EmptyState({
  title,
  detail
}: {
  title: string;
  detail: string;
}) {
  return (
    <div className="surface p-10 text-center">
      <p className="text-lg font-bold">{title}</p>
      <p className="muted mt-2 text-sm">{detail}</p>
    </div>
  );
}

export function Pagination({
  meta,
  path,
  params = {}
}: {
  meta: Page<unknown>['meta'];
  path: string;
  params?: Record<string, string | undefined>;
}) {
  if (meta.totalPages <= 1) {
    return null;
  }

  return (
    <nav
      aria-label="Pages"
      className="mt-8 flex items-center justify-center gap-4 text-sm"
    >
      {meta.page > 1 && (
        <Link
          className="ghost-button"
          href={pageHref(path, params, meta.page - 1)}
        >
          Previous
        </Link>
      )}

      <span className="muted">
        Page {meta.page} of {meta.totalPages}
      </span>

      {meta.page < meta.totalPages && (
        <Link
          className="ghost-button"
          href={pageHref(path, params, meta.page + 1)}
        >
          Next
        </Link>
      )}
    </nav>
  );
}

export function SectionHeading({
  title,
  href,
  children
}: {
  title: string;
  href?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-end justify-between">
      <div>
        <h2 className="text-xl font-black tracking-tight">{title}</h2>
        {children}
      </div>

      {href && (
        <Link
          href={href}
          className="flex items-center gap-1 text-sm text-[var(--lime)]"
        >
          Browse all
          <ArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}

export function PosterCard({
  anime
}: {
  anime: Anime | CatalogueItem;
}) {
  const id = anime.id;
  const isUpload =
    'kind' in anime && anime.kind === 'upload';

  return (
    <Link
      href={isUpload ? `/clips/${id}` : `/anime/${id}`}
      className="group min-w-0"
    >
      <div className="relative overflow-hidden rounded-xl">
        <img
          className="poster transition duration-300 group-hover:scale-105"
          src={anime.posterUrl || publicPoster}
          alt={anime.title}
        />

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-10">
          <p className="truncate font-bold">{anime.title}</p>

          <p className="text-xs text-white/60">
            {'kind' in anime
              ? anime.kind
              : `${anime.releaseYear} · ${anime.status}`}
          </p>
        </div>
      </div>
    </Link>
  );
}

export function PosterShelf({
  items
}: {
  items: (Anime | CatalogueItem)[];
}) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
      {items.map((item) => (
        <PosterCard key={item.id} anime={item} />
      ))}
    </div>
  );
}

export function EpisodeRow({
  episode
}: {
  episode: Episode;
}) {
  return (
    <Link
      href={`/watch/${episode.id}`}
      className="surface surface-hover flex items-center gap-4 p-4"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#223025] text-sm font-black text-[var(--lime)]">
        {String(episode.episodeNumber).padStart(2, '0')}
      </span>

      <span className="min-w-0 flex-1">
        <strong className="block truncate">
          {episode.title}
        </strong>

        <span className="muted mt-1 block truncate text-sm">
          {episode.synopsis}
        </span>
      </span>

      <span className="muted text-xs">
        {Math.round(episode.durationSeconds / 60)} min
      </span>
    </Link>
  );
}