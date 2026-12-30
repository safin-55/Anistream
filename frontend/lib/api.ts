import type { Page } from './types';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function getErrorMessage(
  body: unknown,
  fallback: string,
): string {
  if (typeof body === 'string' && body.trim()) {
    return body;
  }

  if (
    body &&
    typeof body === 'object' &&
    'message' in body
  ) {
    const message = (body as { message?: unknown })
      .message;

    if (Array.isArray(message)) {
      return message.join(', ');
    }

    if (typeof message === 'string') {
      return message;
    }
  }

  return fallback;
}

export async function clientApi<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(
    `/api/backend${
      path.startsWith('/') ? path : `/${path}`
    }`,
    {
      ...init,
      headers: {
        ...(init.body instanceof FormData
          ? {}
          : {
              'Content-Type': 'application/json',
            }),
        ...(init.headers || {}),
      },
      credentials: 'include',
    },
  );

  const rawBody = await response.text();

  let body: unknown = {};

  if (rawBody.trim()) {
    try {
      body = JSON.parse(rawBody);
    } catch {
      body = rawBody;
    }
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      getErrorMessage(
        body,
        `API request failed with status ${response.status}`,
      ),
      body,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  if (!rawBody.trim()) {
    return undefined as T;
  }

  return body as T;
}

export const qs = (
  values: Record<
    string,
    string | number | boolean | undefined
  >,
) => {
  const search = new URLSearchParams();

  Object.entries(values).forEach(
    ([key, value]) => {
      if (
        value !== undefined &&
        value !== ''
      ) {
        search.set(key, String(value));
      }
    },
  );

  return search.toString();
};

export function pageFrom<T>(
  value: Page<T> | T[],
): Page<T> {
  if (Array.isArray(value)) {
    return {
      data: value,
      meta: {
        page: 1,
        limit: value.length || 10,
        total: value.length,
        totalPages: 1,
      },
    };
  }

  return value;
}