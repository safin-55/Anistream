'use client';

import {
  useEffect,
  useRef,
  useState,
  type DragEvent
} from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import {
  creatorRequestSchema,
  uploadSchema
} from '@/lib/validation';
import { clientApi } from '@/lib/api';
import {
  draftKey,
  readDraft,
  removeDraft,
  writeDraft
} from '@/lib/drafts';
import { formatBytes } from '@/lib/format';
import { uploadClip } from '@/lib/upload';
import { useLeaveWarning } from '@/lib/use-leave-warning';
import { toast } from '@/components/toast';
import type { Genre, Upload } from '@/lib/types';

const MAX_FILE_BYTES = 12 * 1024 * 1024;

type RequestValues = z.infer<typeof creatorRequestSchema>;
type UploadValues = z.infer<typeof uploadSchema>;

function fileProblem(file: File) {
  if (!file.name.toLowerCase().endsWith('.mp4')) {
    return 'Choose an MP4 file. Other video types are not supported.';
  }

  if (file.size > MAX_FILE_BYTES) {
    return `This file is ${formatBytes(file.size)}. Choose one up to 12 MiB.`;
  }

  return file.size === 0 ? 'This file is empty.' : '';
}

function FieldError({
  id,
  message
}: {
  id: string;
  message?: string;
}) {
  return message ? (
    <p id={id} role="alert" className="text-xs text-red-300">
      {message}
    </p>
  ) : null;
}

// Links a field to its error so screen readers announce both.
const describe = (id: string, message?: string) => ({
  'aria-invalid': Boolean(message),
  'aria-describedby': message ? id : undefined
});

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

      toast('Request sent for review');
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
          {...describe('reason-error', errors.reason?.message)}
          placeholder="I want to share…"
        />
      </label>

      <FieldError
        id="reason-error"
        message={errors.reason?.message}
      />

      {error && (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      )}

      <button className="lime-button" disabled={isSubmitting}>
        {isSubmitting ? 'Sending…' : 'Submit request'}
      </button>
    </form>
  );
}

export function UploadForm({
  userId,
  genres,
  upload
}: {
  userId: string;
  genres: Genre[];
  upload?: Upload;
}) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState('');
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState('');
  const uploading = useRef<AbortController | null>(null);
  const [restored, setRestored] = useState(false);
  const [finished, setFinished] = useState(false);

  const key = draftKey(userId, upload?.id);
  const version = upload?.updatedAt || '';

  // Leaving the page stops an upload that is still being sent.
  useEffect(() => () => uploading.current?.abort(), []);

  useEffect(() => {
    if (!file) {
      setPreview('');
      return;
    }

    const url = URL.createObjectURL(file);

    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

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

  // Brings back text typed before the page was closed, then keeps
  // a copy of every change until the form is saved.
  useEffect(() => {
    const draft = readDraft(key, version);

    if (draft) {
      form.setValue('title', draft.title, { shouldDirty: true });
      form.setValue('synopsis', draft.synopsis, {
        shouldDirty: true
      });
      setRestored(true);
    }

    const changes = form.watch((_, { type }) => {
      if (type !== 'change') {
        return;
      }

      const { title, synopsis } = form.getValues();

      if (
        title === (upload?.title || '') &&
        synopsis === (upload?.synopsis || '')
      ) {
        removeDraft(key);
      } else {
        writeDraft(key, { title, synopsis, version });
      }
    });

    return () => changes.unsubscribe();
  }, [key, version]);

  // Without this, missing the drop area makes the browser open the
  // file and lose the form.
  useEffect(() => {
    const block = (event: Event) => event.preventDefault();

    window.addEventListener('dragover', block);
    window.addEventListener('drop', block);

    return () => {
      window.removeEventListener('dragover', block);
      window.removeEventListener('drop', block);
    };
  }, []);

  const { errors, isDirty, isSubmitting } = form.formState;
  const isPublic = form.watch('visibility') === 'public';

  useLeaveWarning(
    !finished && (isDirty || Boolean(file) || isSubmitting),
    progress !== null
      ? 'Your clip is still uploading. Leave and stop the upload?'
      : 'Leave without saving? Only your title and synopsis will be kept.'
  );

  function discardDraft() {
    removeDraft(key);
    form.resetField('title');
    form.resetField('synopsis');
    setRestored(false);
  }

  function chooseFile(chosen?: File) {
    const problem = chosen ? fileProblem(chosen) : '';

    setError('');
    setFileError(problem);
    setFile(chosen && !problem ? chosen : null);
  }

  function dropFile(event: DragEvent) {
    event.preventDefault();
    setDragging(false);

    const { files } = event.dataTransfer;

    if (isSubmitting || files.length === 0) {
      return;
    }

    if (files.length > 1) {
      setFileError('Drop one file at a time.');
      return;
    }

    // Keeps the file name shown in the input correct.
    if (fileInput.current) {
      fileInput.current.files = files;
    }

    chooseFile(files[0]);
  }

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

    const body = new FormData();

    body.set('title', title);
    body.set('synopsis', synopsis);
    body.set('visibility', visibility);
    body.set('rightsConfirmed', 'true');

    if (genreId) {
      body.set('genreId', genreId);
    }

    body.set('file', file);

    uploading.current = new AbortController();
    setProgress(0);

    try {
      await uploadClip(
        body,
        uploading.current.signal,
        setProgress
      );
    } finally {
      uploading.current = null;
      setProgress(null);
    }
  }

  async function submit(values: UploadValues) {
    setError('');

    try {
      await save(values);

      removeDraft(key);
      setFinished(true);
      toast(upload ? 'Changes saved' : 'Clip uploaded');
      router.push('/creator/uploads');
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') {
        toast('Upload cancelled');
        return;
      }

      setError(
        e instanceof Error ? e.message : 'Unable to save upload'
      );
      toast(
        upload ? 'Changes not saved' : 'Clip not uploaded',
        'error'
      );
    }
  }

  return (
    <form
      className="surface mt-8 space-y-4 p-6"
      onSubmit={form.handleSubmit(submit)}
    >
      {restored && (
        <p
          role="status"
          className="flex flex-wrap items-center gap-3 text-sm"
        >
          We brought back your unsaved title and synopsis.
          <button
            type="button"
            className="text-[var(--lime)]"
            onClick={discardDraft}
          >
            Discard
          </button>
        </p>
      )}

      <label className="block text-sm">
        Title
        <input
          className="field mt-2"
          {...form.register('title')}
          {...describe('title-error', errors.title?.message)}
        />
      </label>

      <FieldError
        id="title-error"
        message={errors.title?.message}
      />

      <label className="block text-sm">
        Synopsis
        <textarea
          className="field mt-2 min-h-32"
          {...form.register('synopsis')}
          {...describe(
            'synopsis-error',
            errors.synopsis?.message
          )}
        />
      </label>

      <FieldError
        id="synopsis-error"
        message={errors.synopsis?.message}
      />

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

      <FieldError
        id="genre-error"
        message={errors.genreId?.message}
      />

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

      <p className="muted text-xs">
        {isPublic
          ? 'Anyone can find and watch this clip.'
          : 'Only you and administrators can watch this clip.'}
      </p>

      {!upload && (
        <>
          <div
            onDragOver={() => setDragging(true)}
            onDragLeave={(event) => {
              if (
                !event.currentTarget.contains(
                  event.relatedTarget as Node | null
                )
              ) {
                setDragging(false);
              }
            }}
            onDrop={dropFile}
            className={`rounded-xl border-2 border-dashed p-4 transition-colors ${
              dragging
                ? 'border-[var(--lime)] bg-[var(--lime)]/10'
                : 'border-[var(--line)]'
            }`}
          >
            <label className="block text-sm">
              MP4 file
              <input
                ref={fileInput}
                {...describe('file-error', fileError)}
                className="field mt-2"
                type="file"
                accept="video/mp4,.mp4"
                onChange={(event) =>
                  chooseFile(event.target.files?.[0])
                }
              />
            </label>

            <p className="muted mt-3 text-xs">
              {dragging
                ? 'Drop the video to add it.'
                : 'Drag a video here or choose one. One MP4 file, up to 12 MiB.'}
            </p>
          </div>

          <FieldError id="file-error" message={fileError} />

          {file && preview && (
            <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-black">
              <video
                aria-label="Preview of the chosen clip"
                className="aspect-video w-full"
                controls
                muted
                playsInline
                src={preview}
              />

              <p className="muted flex justify-between gap-3 bg-[#101612] p-3 text-xs">
                <span className="truncate">{file.name}</span>
                <span className="shrink-0">
                  {formatBytes(file.size)}
                </span>
              </p>
            </div>
          )}

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              {...form.register('rightsConfirmed')}
              {...describe(
                'rights-error',
                errors.rightsConfirmed?.message
              )}
            />
            I own this media or have permission to share it.
          </label>

          <FieldError
            id="rights-error"
            message={errors.rightsConfirmed?.message}
          />
        </>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      )}

      {progress !== null && (
        <div>
          <div
            role="progressbar"
            aria-label="Upload progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="h-2 overflow-hidden rounded-full bg-[#263229]"
          >
            <div
              className="h-full bg-[var(--lime)] transition-[width]"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="muted mt-2 text-xs">
            {progress < 100
              ? `Uploading ${progress}%`
              : 'Checking and saving your clip…'}
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button className="lime-button" disabled={isSubmitting}>
          {isSubmitting
            ? 'Saving…'
            : upload
              ? 'Save changes'
              : 'Upload clip'}
        </button>

        {/* Once everything is sent, the server may already be saving it. */}
        {progress !== null && progress < 100 && (
          <button
            type="button"
            className="ghost-button"
            onClick={() => uploading.current?.abort()}
          >
            Cancel upload
          </button>
        )}
      </div>
    </form>
  );
}
