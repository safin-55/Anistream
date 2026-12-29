import { cookies } from 'next/headers';
import {
  API_PREFIX,
  API_URL,
  SESSION_COOKIE
} from '@/lib/constants';

const FORWARDED_HEADERS = [
  'content-type',
  'content-length',
  'content-range',
  'accept-ranges',
  'cache-control'
];

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;

  const headers = new Headers();
  const range = request.headers.get('range');

  if (range) {
    headers.set('range', range);
  }

  if (token) {
    headers.set('authorization', `Bearer ${token}`);
  }

  const response = await fetch(
    `${API_URL}${API_PREFIX}/uploads/${encodeURIComponent(id)}/stream`,
    {
      headers,
      cache: 'no-store',
      signal: request.signal
    }
  );

  const outputHeaders = new Headers();

  FORWARDED_HEADERS.forEach((key) => {
    const value = response.headers.get(key);

    if (value) {
      outputHeaders.set(key, value);
    }
  });

  return new Response(response.body, {
    status: response.status,
    headers: outputHeaders
  });
}
