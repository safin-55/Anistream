import { cookies } from 'next/headers';
import {
  API_PREFIX,
  API_URL,
  SESSION_COOKIE
} from './constants';
import type { Page } from './types';

export async function serverApi<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;

  const response = await fetch(
    `${API_URL}${API_PREFIX}${path.startsWith('/') ? path : `/${path}`}`,
    {
      ...init,
      cache: 'no-store',
      headers: {
        ...(init.headers || {}),
        ...(token
          ? {
              Authorization: `Bearer ${token}`
            }
          : {})
      }
    }
  );

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || `API ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export async function currentUser() {
  try {
    return await serverApi<import('./types').User>('/auth/me');
  } catch {
    return null;
  }
}

export function page<T>(
  value: Page<T> | T[]
): Page<T> {
  if (Array.isArray(value)) {
    return {
      data: value,
      meta: {
        page: 1,
        limit: value.length || 10,
        total: value.length,
        totalPages: 1
      }
    };
  }

  return value;
}