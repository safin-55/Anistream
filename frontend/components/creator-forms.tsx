'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import {
  creatorRequestSchema,
  uploadSchema
} from '@/lib/validation';
import { clientApi } from '@/lib/api';
import type { Genre, Upload } from '@/lib/types';

const MAX_FILE_BYTES = 12 * 1024 * 1024;

type RequestValues = z.infer<typeof creatorRequestSchema>;
type UploadValues = z.infer<typeof uploadSchema>;

function FieldError({ message }: { message?: string }) {
  return message ? (
    <p className="text-xs text-red-300">{message}</p>
  ) : null;
}

export function CreatorRequestForm() {
  const router = useRouter();
  const [error, setError] = useState('');

  const form = useForm<RequestValues>({
    resolver: zodResolver(creatorRequestSchema)
  });

  const { errors, isSubmitting } = form.formState;

  async function submit(values: RequestValues) {
    setError('');

    try {
      await clientApi('/uploader-requests', {
        method: 'POST',
        body: JSON.stringify(values)
      });

      router.refresh();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Unable to submit'
      );
    }
  }

  return (
    <form
      className="surface mt-8 space-y-4 p-6"
      onSubmit={form.handleSubmit(submit)}
    >
      <label className="block text-sm">
        Why should creator access be approved?
        <textarea
          className="field mt-2 min-h-36"
          {...form.register('reason')}
          placeholder="I want to share…"
        />
      </label>

      <FieldError message={errors.reason?.message} />

      {error && (
        <p className="text-sm text-red-300">{error}</p>
      )}

      <button className="lime-button" disabled={isSubmitting}>
        {isSubmitting ? 'Sending…' : 'Submit request'}
      </button>
    </form>
  );
}

export function UploadForm({
  genres,
  upload
}: {
  genres: Genre[];
  upload?: Upload;
}) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');

  const form = useForm<UploadValues>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      title: upload?.title || '',
      synopsis: upload?.synopsis || '',
      visibility: upload?.visibility || 'private',
      genreId: upload?.genreId || null,
      // Rights were confirmed at upload time, so editing does not ask again.
      rightsConfirmed: Boolean(upload)
    }
  });

  const { errors, isSubmitting } = form.formState;

  async function save(values: UploadValues) {
    const { title, synopsis, visibility } = values;
    const genreId = values.genreId || null;

    if (upload) {
      await clientApi(`/uploads/${upload.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title,
          synopsis,
          visibility,
          // An unchanged genre may have been unpublished, which the API rejects.
          ...(genreId !== upload.genreId ? { genreId } : {})
        })
      });

      return;
    }

    if (!file) {
      throw new Error('Choose an MP4 file');
    }

    if (
      !file.name.toLowerCase().endsWith('.mp4') ||
      file.size > MAX_FILE_BYTES
    ) {
      throw new Error('Use one MP4 file up to 12 MiB');
    }

    const body = new FormData();

    body.set('title', title);
    body.set('synopsis', synopsis);
    body.set('visibility', visibility);
    body.set('rightsConfirmed', 'true');

    if (genreId) {
      body.set('genreId', genreId);
    }

    body.set('file', file);

    await clientApi('/uploads', { method: 'POST', body });
  }

  async function submit(values: UploadValues) {
    setError('');

    try {
      await save(values);

      router.push('/creator/uploads');
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Unable to save upload'
      );
    }
  }

  return (
    <form
      className="surface mt-8 space-y-4 p-6"
      onSubmit={form.handleSubmit(submit)}
    >
      <label className="block text-sm">
        Title
        <input
          className="field mt-2"
          {...form.register('title')}
        />
      </label>

      <FieldError message={errors.title?.message} />

      <label className="block text-sm">
        Synopsis
        <textarea
          className="field mt-2 min-h-32"
          {...form.register('synopsis')}
        />
      </label>

      <FieldError message={errors.synopsis?.message} />

      <label className="block text-sm">
        Genre
        <select
          className="field mt-2"
          {...form.register('genreId', {
            setValueAs: (value) => value || null
          })}
        >
          <option value="">No genre</option>

          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>
      </label>

      <FieldError message={errors.genreId?.message} />

      <label className="block text-sm">
        Visibility
        <select
          className="field mt-2"
          {...form.register('visibility')}
        >
          <option value="private">Private</option>
          <option value="public">Public</option>
        </select>
      </label>

      {!upload && (
        <>
          <label className="block text-sm">
            MP4 file
            <input
              className="field mt-2"
              type="file"
              accept="video/mp4,.mp4"
              onChange={(event) =>
                setFile(event.target.files?.[0] || null)
              }
            />
          </label>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              {...form.register('rightsConfirmed')}
            />
            I own this media or have permission to share it.
          </label>

          <FieldError
            message={errors.rightsConfirmed?.message}
          />
        </>
      )}

      {error && (
        <p className="text-sm text-red-300">{error}</p>
      )}

      <button className="lime-button" disabled={isSubmitting}>
        {isSubmitting
          ? 'Saving…'
          : upload
            ? 'Save changes'
            : 'Upload clip'}
      </button>
    </form>
  );
}
