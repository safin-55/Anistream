import Link from 'next/link';
import { redirect } from 'next/navigation';

import {
  currentUser,
  page,
  serverApi
} from '@/lib/server-api';
import { qs } from '@/lib/api';
import { formatBytes } from '@/lib/format';
import {
  firstValue,
  pageHref,
  pageNumber,
  type SearchValue
} from '@/lib/paging';
import type { Upload } from '@/lib/types';
import { EmptyState, Pagination } from '@/components/ui';
import {
  CopyLinkButton,
  DeleteButton
} from '@/components/client-actions';
import { UploadsFilter } from '@/components/uploads-filter';

const PATH = '/creator/uploads';

export default async function UploadsPage({
  searchParams
}: {
  searchParams: Promise<{
    q?: SearchValue;
    visibility?: SearchValue;
    page?: SearchValue;
  }>;
}) {
  const search = await searchParams;
  const q = firstValue(search.q).trim().slice(0, 120);
  const requested = firstValue(search.visibility);
  const visibility = ['public', 'private'].includes(requested)
    ? requested
    : '';
  const filters = { q, visibility };
  const filtered = Boolean(q || visibility);

  const [user, uploads] = await Promise.all([
    currentUser(),
    serverApi<any>(
      `/uploads/me?${qs({
        ...filters,
        limit: 10,
        page: pageNumber(search.page)
      })}`
    ).then(page<Upload>)
  ]);

  // Deleting the last clip on a page leaves that page empty.
  if (uploads.data.length === 0 && uploads.meta.total > 0) {
    redirect(
      pageHref(PATH, filters, uploads.meta.totalPages)
    );
  }

  const canUpload =
    user?.role === 'admin' || user?.isVerifiedUploader;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Creator studio</p>

          <h1 className="mt-2 text-4xl font-black">
            My uploads
          </h1>
        </div>

        <Link
          className="lime-button"
          href={
            canUpload
              ? '/creator/uploads/new'
              : '/creator/access'
          }
        >
          {canUpload ? 'Upload a clip' : 'Request access'}
        </Link>
      </div>

      {(filtered || uploads.meta.total > 0) && (
        <UploadsFilter
          key={`${q}|${visibility}`}
          {...filters}
        />
      )}

      {uploads.data.length === 0 && filtered ? (
        <div className="mt-8">
          <EmptyState
            title="No matching clips"
            detail="Try a different title or clear the filters."
          />
        </div>
      ) : uploads.data.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Your studio is empty"
            detail={
              canUpload
                ? 'Upload an original MP4 to get started.'
                : 'Upload an original MP4 after creator access is approved.'
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {uploads.data.map((upload) => (
            <div className="surface p-5" key={upload.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="break-words text-lg font-bold">
                    {upload.title}
                  </h2>

                  <p className="muted mt-1 text-sm">
                    {upload.visibility} ·{' '}
                    {formatBytes(upload.sizeBytes)}
                  </p>
                </div>

                <span className="rounded-full bg-[#243022] px-3 py-1 text-xs text-[var(--lime)]">
                  {upload.visibility}
                </span>
              </div>

              <p className="muted mt-4 line-clamp-2 text-sm">
                {upload.synopsis}
              </p>

              <div className="mt-5 flex flex-wrap gap-4 text-sm">
                <Link
                  className="text-[var(--lime)]"
                  href={`/creator/uploads/${upload.id}/edit`}
                >
                  Edit
                </Link>

                <Link
                  className="text-[var(--lime)]"
                  href={`/clips/${upload.id}`}
                >
                  Open clip
                </Link>

                {upload.visibility === 'public' && (
                  <CopyLinkButton
                    path={`/clips/${upload.id}`}
                    className="hover:text-[var(--lime)]"
                  />
                )}

                <DeleteButton
                  path={`/uploads/${upload.id}`}
                  success="Clip deleted"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination
        meta={uploads.meta}
        path={PATH}
        params={filters}
      />
    </div>
  );
}
