import Link from 'next/link';

import { UploadForm } from '@/components/upload-form';

export default function NewUploadPage() {
  return (
    <div>
      <Link
        href="/admin/uploads"
        className="text-sm text-[var(--lime)]"
      >
        ← Back to uploads
      </Link>

      <UploadForm />
    </div>
  );
}