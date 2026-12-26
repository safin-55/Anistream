import type { Page } from './types';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown
  ) {
    super(message);
  }
}

export async function clientApi<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const response = await fetch(
    `/api/backend${path.startsWith('/') ? path : `/${path}`}`,
    {
      ...init,
      headers: {
        ...(init.body instanceof FormData
          ? {}
          : {
              'Content-Type': 'application/json'
            }),
        ...(init.headers || {})
      },
      credentials: 'include'
    }
  );

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));

    throw new ApiError(
      response.status,
      body.message || 'The request could not be completed',
      body
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const qs = (
  values: Record<string, string | number | boolean | undefined>
) => {
  const search = new URLSearchParams();

  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      search.set(key, String(value));
    }
  });

  return search.toString();
};

export function pageFrom<T>(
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