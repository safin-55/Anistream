'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  FileVideo2,
  Loader2,
  UploadCloud
} from 'lucide-react';

function formatBytes(bytes: number) {
  if (!bytes) return '0 Bytes';

  const units = ['Bytes', 'KB', 'MB', 'GB'];
  const index = Math.floor(
    Math.log(bytes) / Math.log(1024)
  );

  return `${(bytes / 1024 ** index).toFixed(2)} ${
    units[index]
  }`;
}

export function UploadForm() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  function selectFile(selectedFile?: File) {
    setError('');
    setMessage('');

    if (!selectedFile) {
      return;
    }

    if (
      selectedFile.type !== 'video/mp4' &&
      !selectedFile.name.toLowerCase().endsWith('.mp4')
    ) {
      setError('Only MP4 video files are allowed.');
      return;
    }

    setFile(selectedFile);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError('');
    setMessage('');

    if (!title.trim()) {
      setError('Please enter a video title.');
      return;
    }

    if (!description.trim()) {
      setError('Please enter a video description.');
      return;
    }

    if (!file) {
      setError('Please select an MP4 video file.');
      return;
    }

    const formData = new FormData();

    formData.append('title', title.trim());
    formData.append(
      'description',
      description.trim()
    );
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
        const serverMessage = Array.isArray(
          result.message
        )
          ? result.message.join(', ')
          : result.message;

        throw new Error(
          serverMessage || 'Video upload failed.'
        );
      }

      setMessage('Video uploaded successfully.');
      setTitle('');
      setDescription('');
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
      className="animate-fade-up mt-8 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.06] via-[#121a14]/90 to-[#0b100d]/95 shadow-xl shadow-black/20 backdrop-blur-xl"
    >
      <div className="border-b border-white/10 px-6 py-6 sm:px-8">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#b7f36b]/15 text-[#b7f36b] transition-all duration-300 hover:scale-105 hover:bg-[#b7f36b]/25">
            <UploadCloud size={22} />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b7f36b]">
              Creator Studio
            </p>

            <h1 className="mt-1 text-2xl font-black text-white">
              Upload an anime video
            </h1>
          </div>
        </div>

        <p className="mt-4 text-sm text-[#aeb9af]">
          Add an MP4 episode or preview clip to the AniStream inventory.
        </p>
      </div>

      <div className="space-y-6 p-6 sm:p-8">
        <div className="grid gap-6 md:grid-cols-2">
          <label className="block text-sm font-semibold text-white">
            Video title

            <input
              className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none placeholder:text-[#78847a] transition-all duration-300 focus:border-[#b7f36b]/70 focus:ring-2 focus:ring-[#b7f36b]/10"
              value={title}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              placeholder="Example: One Piece Episode 1"
            />
          </label>

          <label className="block text-sm font-semibold text-white">
            MP4 video file

            <input
              id="video-file"
              type="file"
              accept="video/mp4,.mp4"
              className="mt-2 block w-full cursor-pointer rounded-xl border border-white/10 bg-black/20 text-sm text-[#cbd5cc] transition-all duration-300 file:mr-4 file:border-0 file:bg-[#b7f36b] file:px-4 file:py-3 file:font-bold file:text-[#101510] hover:border-[#b7f36b]/60 hover:file:bg-[#d0ff9b]"
              onChange={(event) =>
                selectFile(event.target.files?.[0])
              }
            />
          </label>

          <label className="block text-sm font-semibold text-white md:col-span-2">
            Description

            <textarea
              className="mt-2 min-h-32 w-full resize-y rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none placeholder:text-[#78847a] transition-all duration-300 focus:border-[#b7f36b]/70 focus:ring-2 focus:ring-[#b7f36b]/10"
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              placeholder="Write a short description about this episode or video..."
            />
          </label>
        </div>

        {file && (
          <div className="animate-fade-in flex items-center gap-3 rounded-xl border border-[#b7f36b]/20 bg-[#b7f36b]/[0.06] p-4">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-[#b7f36b]/15 text-[#b7f36b]">
              <FileVideo2 size={19} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {file.name}
              </p>

              <p className="mt-1 text-xs text-[#9da99f]">
                {formatBytes(file.size)}
              </p>
            </div>

            <CheckCircle2
              className="ml-auto text-[#b7f36b]"
              size={19}
            />
          </div>
        )}

        <div className="rounded-xl border border-white/10 bg-black/15 p-4 text-sm text-[#aeb9af] transition-all duration-300 hover:border-white/20">
          <p className="font-semibold text-white">
            Upload requirements
          </p>

          <p className="mt-2">
            Use MP4 format and provide a clear title and description.
          </p>
        </div>

        {error && (
          <div className="animate-fade-in flex items-center gap-3 rounded-xl border border-red-800/70 bg-red-950/30 p-4 text-sm text-red-200">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {message && (
          <div className="animate-fade-in flex items-center gap-3 rounded-xl border border-[#b7f36b]/30 bg-[#b7f36b]/10 p-4 text-sm text-[#b7f36b]">
            <CheckCircle2 size={18} />
            {message}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-full bg-[#b7f36b] px-6 py-3 font-black text-[#101510] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#d0ff9b] hover:shadow-lg hover:shadow-[#b7f36b]/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy && (
              <Loader2
                size={17}
                className="animate-spin"
              />
            )}

            {busy ? 'Uploading…' : 'Upload video'}
          </button>
        </div>
      </div>
    </form>
  );
}