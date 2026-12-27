'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { clientApi } from '@/lib/api';

import type {
  Anime,
  Genre,
  Season,
  UploaderRequest
} from '@/lib/types';

export function RequestReview({
  request
}: {
  request: UploaderRequest;
}) {
  const router = useRouter();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  async function review(
    decision: 'approved' | 'rejected'
  ) {
    setBusy(true);

    try {
      await clientApi(
        `/admin/uploader-requests/${request.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            decision,
            note
          })
        }
      );

      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-bold">
            Request {request.id.slice(0, 8)}
          </p>

          <p className="muted mt-2 max-w-2xl text-sm">
            {request.reason}
          </p>
        </div>

        <span className="rounded-full bg-[#243022] px-3 py-1 text-xs capitalize text-[var(--lime)]">
          {request.status}
        </span>
      </div>

      {request.status === 'pending' && (
        <div className="mt-4 flex flex-wrap gap-3">
          <input
            className="field max-w-md"
            value={note}
            onChange={(event) =>
              setNote(event.target.value)
            }
            placeholder="Optional review note"
          />

          <button
            disabled={busy}
            className="lime-button"
            onClick={() => review('approved')}
          >
            {busy ? 'Saving…' : 'Approve'}
          </button>

          <button
            disabled={busy}
            className="ghost-button"
            onClick={() => review('rejected')}
          >
            {busy ? 'Saving…' : 'Reject'}
          </button>
        </div>
      )}
    </div>
  );
}

export function AnimeForm({
  anime,
  genres,
}: {
  anime?: Anime;
  genres: Genre[];
}) {
  const router = useRouter();
  const [error, setError] = useState('');

  const [values, setValues] = useState({
    slug: anime?.slug || '',
    title: anime?.title || '',
    synopsis: anime?.synopsis || '',
    releaseYear: anime?.releaseYear || new Date().getFullYear(),
    releaseDate: anime?.releaseDate?.slice(0, 10) || '',
    status: anime?.status || 'announced',
    posterUrl: anime?.posterUrl || '',
    isFeatured: anime?.isFeatured || false,
    isPublished: anime?.isPublished || false,
    genreIds: anime?.genres?.map((genre) => genre.id) || [],
  });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');

    try {
      const releaseYear = values.releaseDate
        ? Number(values.releaseDate.slice(0, 4))
        : Number(values.releaseYear);

      await clientApi(
        anime ? `/admin/anime/${anime.id}` : '/admin/anime',
        {
          method: anime ? 'PATCH' : 'POST',
          body: JSON.stringify({
            ...values,
            releaseYear,
            releaseDate: values.releaseDate || null,
            posterUrl: values.posterUrl || null,
          }),
        },
      );

      router.push('/admin/catalog/anime');
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to save anime',
      );
    }
  }

  return (
    <form
      className="surface space-y-6 p-6"
      onSubmit={submit}
    >
      <div>
        <p className="eyebrow">
          {anime ? 'Edit title' : 'New title'}
        </p>

        <h2 className="mt-1 text-xl font-black">
          {anime ? anime.title : 'Add anime to catalogue'}
        </h2>

        <p className="mt-1 text-sm muted">
          Enter the anime information below.
        </p>
      </div>

      <label className="block text-sm">
        Slug
        <input
          className="field"
          value={values.slug}
          onChange={(event) =>
            setValues({
              ...values,
              slug: event.target.value,
            })
          }
          placeholder="one-piece"
        />
      </label>

      <label className="block text-sm">
        Title
        <input
          className="field"
          value={values.title}
          onChange={(event) =>
            setValues({
              ...values,
              title: event.target.value,
            })
          }
          placeholder="Anime title"
        />
      </label>

      <label className="block text-sm">
        Synopsis
        <textarea
          className="field"
          value={values.synopsis}
          onChange={(event) =>
            setValues({
              ...values,
              synopsis: event.target.value,
            })
          }
          placeholder="Write a short description..."
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          Release date
          <span className="mt-1 block text-xs muted">
            Day, month and year
          </span>

          <input
            className="field"
            type="date"
            value={values.releaseDate}
            onChange={(event) =>
              setValues({
                ...values,
                releaseDate: event.target.value,
              })
            }
          />
        </label>

        <label className="block text-sm">
          Release year
          <span className="mt-1 block text-xs muted">
            Used if no exact date is available
          </span>

          <input
            className="field"
            type="number"
            value={values.releaseYear}
            onChange={(event) =>
              setValues({
                ...values,
                releaseYear: Number(event.target.value),
              })
            }
          />
        </label>
      </div>

      <label className="block text-sm">
        Status
        <select
          className="field"
          value={values.status}
          onChange={(event) =>
            setValues({
              ...values,
              status: event.target.value as Anime['status'],
            })
          }
        >
          <option value="announced">Announced</option>
          <option value="airing">Airing</option>
          <option value="completed">Completed</option>
        </select>
      </label>

      <label className="block text-sm">
        Poster URL
        <input
          className="field"
          value={values.posterUrl}
          onChange={(event) =>
            setValues({
              ...values,
              posterUrl: event.target.value,
            })
          }
          placeholder="https://example.com/poster.jpg"
        />
      </label>

      <label className="block text-sm">
        Genres
        <select
          multiple
          className="field min-h-32"
          value={values.genreIds}
          onChange={(event) =>
            setValues({
              ...values,
              genreIds: Array.from(
                event.target.selectedOptions,
                (option) => option.value,
              ),
            })
          }
        >
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>
      </label>

      <div className="flex flex-wrap gap-6 text-sm">
        <label>
          <input
            type="checkbox"
            checked={values.isFeatured}
            onChange={(event) =>
              setValues({
                ...values,
                isFeatured: event.target.checked,
              })
            }
          />{' '}
          Featured
        </label>

        <label>
          <input
            type="checkbox"
            checked={values.isPublished}
            onChange={(event) =>
              setValues({
                ...values,
                isPublished: event.target.checked,
              })
            }
          />{' '}
          Published
        </label>
      </div>

      {error && (
        <p className="rounded-xl border border-red-400/30 bg-red-950/40 p-3 text-sm text-red-200">
          {error}
        </p>
      )}

      <button className="lime-button w-full" type="submit">
        {anime ? 'Save anime' : 'Create anime'}
      </button>
    </form>
  );
}

export function SeasonForm({
  animeId,
  season
}: {
  animeId: string;
  season?: Season;
}) {
  const router = useRouter();
  const [error, setError] = useState('');

  const [values, setValues] = useState({
    seasonNumber: season?.seasonNumber || 1,
    title: season?.title || 'Season 1',
    isPublished: season?.isPublished || false
  });

  async function submit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError('');

    try {
      await clientApi(
        season
          ? `/admin/seasons/${season.id}`
          : '/admin/seasons',
        {
          method: season ? 'PATCH' : 'POST',
          body: JSON.stringify(
            season
              ? values
              : {
                  ...values,
                  animeId,
                  seasonNumber: Number(
                    values.seasonNumber
                  )
                }
          )
        }
      );

      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to save season'
      );
    }
  }

  return (
    <form
      className="surface mt-4 space-y-3 p-5"
      onSubmit={submit}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          className="field"
          type="number"
          value={values.seasonNumber}
          onChange={(event) =>
            setValues({
              ...values,
              seasonNumber: Number(
                event.target.value
              )
            })
          }
        />

        <input
          className="field"
          value={values.title}
          onChange={(event) =>
            setValues({
              ...values,
              title: event.target.value
            })
          }
        />
      </div>

      <label className="text-sm">
        <input
          type="checkbox"
          checked={values.isPublished}
          onChange={(event) =>
            setValues({
              ...values,
              isPublished: event.target.checked
            })
          }
        />{' '}
        Published
      </label>

      {error && (
        <p className="text-sm text-red-300">
          {error}
        </p>
      )}

      <button className="lime-button px-4 py-2 text-sm">
        {season ? 'Save season' : 'Add season'}
      </button>
    </form>
  );
}