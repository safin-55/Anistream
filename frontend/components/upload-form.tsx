'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function UploadForm() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError('');
    setMessage('');

    if (!title.trim()) {
      setError('Enter a video title.');
      return;
    }

    if (!file) {
      setError('Choose an MP4 video file.');
      return;
    }

    if (file.type !== 'video/mp4') {
      setError('Only MP4 video files are allowed.');
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('file', file);

    setBusy(true);

    try {
      const response = await fetch(
        '/api/backend/admin/uploads',
        {
          method: 'POST',
          body: formData
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message = Array.isArray(result.message)
          ? result.message.join(', ')
          : result.message;

        throw new Error(
          message || 'Video upload failed.'
        );
      }

      setMessage('Video uploaded successfully.');
      setTitle('');
      setFile(null);

      const input = document.getElementById(
        'video-file'
      ) as HTMLInputElement | null;

      if (input) {
        input.value = '';
      }

      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Video upload failed.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="surface max-w-2xl space-y-5 p-6"
    >
      <div>
        <p className="eyebrow">Creator Studio</p>

        <h2 className="mt-2 text-2xl font-black">
          Upload an anime video
        </h2>

        <p className="muted mt-2 text-sm">
          Upload an MP4 file for an episode or preview clip.
        </p>
      </div>

      <label className="block text-sm">
        Video title

        <input
          className="field mt-2 w-full"
          value={title}
          onChange={(event) =>
            setTitle(event.target.value)
          }
          placeholder="Example: One Piece Episode 1"
        />
      </label>

      <label className="block text-sm">
        MP4 video file

        <input
          id="video-file"
          className="field mt-2 w-full"
          type="file"
          accept="video/mp4,.mp4"
          onChange={(event) =>
            setFile(event.target.files?.[0] || null)
          }
        />

        <span className="muted mt-2 block text-xs">
          Select an MP4 file from your computer.
        </span>
      </label>

      {error && (
        <p className="rounded-lg bg-red-950/40 p-3 text-sm text-red-200">
          {error}
        </p>
      )}

      {message && (
        <p className="rounded-lg bg-[#243022] p-3 text-sm text-[var(--lime)]">
          {message}
        </p>
      )}

      <button
        type="submit"
        className="lime-button"
        disabled={busy}
      >
        {busy ? 'Uploading…' : 'Upload video'}
      </button>
    </form>
  );
}