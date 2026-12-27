'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  FileVideo2,
  Loader2
} from 'lucide-react';

export function EpisodeForm({
  seasonId
}: {
  seasonId: string;
}) {
  const router = useRouter();

  const [episodeNumber, setEpisodeNumber] = useState(1);
  const [title, setTitle] = useState('');
  const [synopsis, setSynopsis] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError('');
    setMessage('');

    if (!title.trim()) {
      setError('Please enter an episode title.');
      return;
    }

    if (!synopsis.trim()) {
      setError('Please enter an episode description.');
      return;
    }

    if (!file) {
      setError('Please select an MP4 video file.');
      return;
    }

    if (
      file.type !== 'video/mp4' &&
      !file.name.toLowerCase().endsWith('.mp4')
    ) {
      setError('Only MP4 video files are allowed.');
      return;
    }

    setBusy(true);

    try {
      const uploadData = new FormData();

      uploadData.append('title', title.trim());
      uploadData.append('description', synopsis.trim());
      uploadData.append('file', file);

      const uploadResponse = await fetch(
        '/api/backend/admin/uploads',
        {
          method: 'POST',
          body: uploadData
        }
      );

      const uploadResult = await uploadResponse
        .json()
        .catch(() => ({}));

      if (!uploadResponse.ok) {
        throw new Error(
          uploadResult.message || 'Video upload failed.'
        );
      }

      const upload = uploadResult.data || uploadResult;
      const uploadId = upload.id;

      if (!uploadId) {
        throw new Error(
          'Upload succeeded, but no upload ID was returned.'
        );
      }

      const episodeResponse = await fetch(
        '/api/backend/admin/episodes',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            seasonId,
            episodeNumber: Number(episodeNumber),
            title: title.trim(),
            synopsis: synopsis.trim(),
            uploadId
          })
        }
      );

      const episodeResult = await episodeResponse
        .json()
        .catch(() => ({}));

      if (!episodeResponse.ok) {
        throw new Error(
          episodeResult.message ||
            'Episode creation failed.'
        );
      }

      setMessage('Episode uploaded successfully.');
      setEpisodeNumber(episodeNumber + 1);
      setTitle('');
      setSynopsis('');
      setFile(null);

      const input = document.getElementById(
        'episode-file'
      ) as HTMLInputElement | null;

      if (input) {
        input.value = '';
      }

      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Episode upload failed.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="animate-fade-up mt-8 max-w-3xl rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.06] via-[#121a14]/90 to-[#0b100d]/95 p-6 shadow-xl shadow-black/20 backdrop-blur-xl sm:p-8"
    >
      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b7f36b]">
          Episode management
        </p>

        <h1 className="mt-2 text-3xl font-black text-white">
          Add episode
        </h1>

        <p className="mt-2 text-sm text-[#aeb9af]">
          Upload an episode and connect it to this season.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <label className="text-sm font-semibold text-white">
          Episode number

          <input
            type="number"
            min="1"
            className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-[#b7f36b]/70"
            value={episodeNumber}
            onChange={(event) =>
              setEpisodeNumber(
                Number(event.target.value)
              )
            }
          />
        </label>

        <label className="text-sm font-semibold text-white">
          Episode title

          <input
            className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none placeholder:text-[#78847a] focus:border-[#b7f36b]/70"
            value={title}
            onChange={(event) =>
              setTitle(event.target.value)
            }
            placeholder="Example: The Beginning"
          />
        </label>

        <label className="text-sm font-semibold text-white sm:col-span-2">
          Episode description

          <textarea
            className="mt-2 min-h-32 w-full resize-y rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none placeholder:text-[#78847a] focus:border-[#b7f36b]/70"
            value={synopsis}
            onChange={(event) =>
              setSynopsis(event.target.value)
            }
            placeholder="Write a short description of this episode..."
          />
        </label>

        <label className="text-sm font-semibold text-white sm:col-span-2">
          Episode video

          <input
            id="episode-file"
            type="file"
            accept="video/mp4,.mp4"
            className="mt-2 block w-full cursor-pointer rounded-xl border border-white/10 bg-black/20 text-sm text-[#cbd5cc] file:mr-4 file:border-0 file:bg-[#b7f36b] file:px-4 file:py-3 file:font-bold file:text-[#101510]"
            onChange={(event) =>
              setFile(event.target.files?.[0] || null)
            }
          />

          {file && (
            <span className="mt-3 flex items-center gap-2 text-xs text-[#b7f36b]">
              <FileVideo2 size={16} />
              {file.name}
            </span>
          )}
        </label>
      </div>

      {error && (
        <div className="mt-6 flex gap-3 rounded-xl border border-red-800 bg-red-950/30 p-4 text-sm text-red-200">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {message && (
        <div className="mt-6 flex gap-3 rounded-xl border border-[#b7f36b]/30 bg-[#b7f36b]/10 p-4 text-sm text-[#b7f36b]">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      <button
        type="submit"
        disabled={busy}
        className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#b7f36b] px-6 py-3 font-black text-[#101510] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#d0ff9b] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy && (
          <Loader2
            size={17}
            className="animate-spin"
          />
        )}

        {busy ? 'Uploading episode…' : 'Upload episode'}
      </button>
    </form>
  );
}