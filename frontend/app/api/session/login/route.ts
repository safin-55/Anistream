import { NextResponse } from 'next/server';
import {
  API_PREFIX,
  API_URL,
  SESSION_COOKIE
} from '@/lib/constants';

export async function POST(request: Request) {
  const body = await request.json();

  const response = await fetch(`${API_URL}${API_PREFIX}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body),
    cache: 'no-store'
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    return NextResponse.json(result, {
      status: response.status
    });
  }

const token =
  result.accessToken ||
  result.access_token ||
  result.token ||
  result.data?.accessToken ||
  result.data?.access_token;

  const output = NextResponse.json({
    user: result.user
  });

  if (token) {
    output.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60
    });
  }

  return output;
}