'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { creatorRequestSchema } from '@/lib/validation';
import { clientApi } from '@/lib/api';

type RequestValues = z.infer<typeof creatorRequestSchema>;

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
