import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  API_PREFIX,
  API_URL,
  SESSION_COOKIE
} from '@/lib/constants';

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token) {
    await fetch(`${API_URL}${API_PREFIX}/auth/logout`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      }
    }).catch(() => undefined);
  }

  const response = new NextResponse(null, {
    status: 204
  });

  response.cookies.delete(SESSION_COOKIE);

  return response;
}
