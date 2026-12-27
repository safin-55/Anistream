import {
  page,
  serverApi
} from '@/lib/server-api';

import type { UploaderRequest } from '@/lib/types';

import { RequestReview } from '@/components/admin-forms';

export default async function RequestsPage() {
  const requests = await serverApi<any>(
    '/admin/uploader-requests?limit=50'
  ).then(page<UploaderRequest>);

  return (
    <div>
      <p className="eyebrow">Administration</p>

      <h1 className="mt-2 text-4xl font-black">
        Uploader requests
      </h1>

      <div className="mt-8 space-y-4">
        {requests.data.map((request) => (
          <RequestReview
            key={request.id}
            request={request}
          />
        ))}
      </div>

      {requests.data.length === 0 && (
        <div className="surface muted mt-8 p-8">
          No uploader requests in the queue.
        </div>
      )}
    </div>
  );
}