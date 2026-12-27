import { cookies } from 'next/headers';
import { API_PREFIX, API_URL, SESSION_COOKIE } from '@/lib/constants';

async function proxy(
  request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;

  const headers = new Headers(request.headers);
  headers.delete('host');

  if (token) {
    headers.set('authorization', `Bearer ${token}`);
  }

  const query = new URL(request.url).search;
  const backendUrl = `${API_URL}${API_PREFIX}/${path.join('/')}${query}`;

  const response = await fetch(backendUrl, {
    method: request.method,
    headers,
    body: ['GET', 'HEAD'].includes(request.method)
      ? undefined
      : await request.arrayBuffer(),
    cache: 'no-store'
  });

  return new Response(response.body, {
    status: response.status,
    headers: response.headers
  });
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;