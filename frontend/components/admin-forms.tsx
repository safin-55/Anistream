'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { clientApi } from '@/lib/api';

import type {
  Anime,
  Genre,
  Season,
  UploaderRequest,
} from '@/lib/types';
export function AnimeForm({
  anime,
  genres,
}: {
  anime?: Anime;
  genres: Genre[];
}) {
  const router = useRouter();

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const emptyValues = {
    slug: '',
    title: '',
    synopsis: '',
    releaseYear: new Date().getFullYear(),
    releaseDate: '',
    status: 'announced' as Anime['status'],
    posterUrl: '',
    isFeatured: false,
    isPublished: false,
    genreIds: [] as string[],
  };

  const [values, setValues] = useState({
    slug: anime?.slug ?? '',
    title: anime?.title ?? '',
    synopsis: anime?.synopsis ?? '',
    releaseYear:
      anime?.releaseYear ??
      new Date().getFullYear(),
    releaseDate:
      anime?.releaseDate?.slice(0, 10) ?? '',
    status: (anime?.status ??
      'announced') as Anime['status'],
    posterUrl: anime?.posterUrl ?? '',
    isFeatured: anime?.isFeatured ?? false,
    isPublished: anime?.isPublished ?? false,
    genreIds:
      anime?.genres?.map(
        (genre) => genre.id,
      ) ?? [],
  });

  function toggleGenre(
    genreId: string,
  ) {
    setValues((previous) => {
      const selected =
        previous.genreIds.includes(
          genreId,
        );

      return {
        ...previous,
        genreIds: selected
          ? previous.genreIds.filter(
              (id) => id !== genreId,
            )
          : [
              ...previous.genreIds,
              genreId,
            ],
      };
    });
  }

  async function submit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError('');
    setSuccess('');
    setBusy(true);

    try {
      const releaseYear =
        values.releaseDate
          ? Number(
              values.releaseDate.slice(
                0,
                4,
              ),
            )
          : Number(values.releaseYear);

      await clientApi(
        anime
          ? `/admin/anime/${anime.id}`
          : '/admin/anime',
        {
          method: anime
            ? 'PATCH'
            : 'POST',
          body: JSON.stringify({
            ...values,
            releaseYear,
            releaseDate:
              values.releaseDate ||
              null,
            posterUrl:
              values.posterUrl ||
              null,
          }),
        },
      );

      if (anime) {
        setSuccess(
          'Anime updated successfully.',
        );

        router.push(
          '/admin/catalog/anime',
        );
        router.refresh();
      } else {
        setSuccess(
          'Anime created successfully.',
        );

        setValues(emptyValues);
        router.refresh();
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to save anime',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className="surface space-y-6 p-6"
      onSubmit={submit}
    >
      <div>
        <p className="eyebrow">
          {anime
            ? 'Edit title'
            : 'New title'}
        </p>

        <h2 className="mt-1 text-xl font-black">
          {anime
            ? anime.title
            : 'Add anime to catalogue'}
        </h2>

        <p className="mt-1 text-sm muted">
          Enter the anime information below.
        </p>
      </div>

      <label className="block text-sm">
        Slug

        <input
          required
          className="field"
          value={values.slug}
          onChange={(event) =>
            setValues({
              ...values,
              slug: event.target.value,
            })
          }
          placeholder="tower-of-god"
        />
      </label>

      <label className="block text-sm">
        Title

        <input
          required
          className="field"
          value={values.title}
          onChange={(event) =>
            setValues({
              ...values,
              title: event.target.value,
            })
          }
          placeholder="Tower of God"
        />
      </label>

      <label className="block text-sm">
        Synopsis

        <textarea
          required
          className="field"
          value={values.synopsis}
          onChange={(event) =>
            setValues({
              ...values,
              synopsis:
                event.target.value,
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
                releaseDate:
                  event.target.value,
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
            required
            className="field"
            type="number"
            value={values.releaseYear}
            onChange={(event) =>
              setValues({
                ...values,
                releaseYear: Number(
                  event.target.value,
                ),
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
              status: event.target
                .value as Anime['status'],
            })
          }
        >
          <option value="announced">
            Announced
          </option>

          <option value="airing">
            Airing
          </option>

          <option value="completed">
            Completed
          </option>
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
              posterUrl:
                event.target.value,
            })
          }
          placeholder="/posters/tower-of-god.jpg"
        />
      </label>

      <div className="block text-sm">
        <p className="mb-2">Genres</p>

        <div className="grid gap-2 rounded-xl border border-white/20 bg-black/20 p-4 sm:grid-cols-2">
          {genres.map((genre) => (
            <label
              key={genre.id}
              className="flex cursor-pointer items-center gap-2 rounded-lg p-2 hover:bg-white/10"
            >
              <input
                type="checkbox"
                checked={values.genreIds.includes(
                  genre.id,
                )}
                onChange={() =>
                  toggleGenre(genre.id)
                }
              />

              <span>{genre.name}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={values.isFeatured}
            onChange={(event) =>
              setValues({
                ...values,
                isFeatured:
                  event.target.checked,
              })
            }
          />

          Featured
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={values.isPublished}
            onChange={(event) =>
              setValues({
                ...values,
                isPublished:
                  event.target.checked,
              })
            }
          />

          Published
        </label>
      </div>

      {success && (
        <p className="rounded-xl border border-lime-300/40 bg-lime-950/40 p-3 text-sm text-lime-200">
          {success}
        </p>
      )}

      {error && (
        <p className="rounded-xl border border-red-400/30 bg-red-950/40 p-3 text-sm text-red-200">
          {error}
        </p>
      )}

      <button
        className="lime-button w-full"
        type="submit"
        disabled={busy}
      >
        {busy
          ? 'Saving...'
          : anime
            ? 'Save anime'
            : 'Create anime'}
      </button>
    </form>
  );
}