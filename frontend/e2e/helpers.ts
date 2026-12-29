import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Browser, Page } from '@playwright/test';

const ENV_FILE = join(__dirname, '../../.env');

if (existsSync(ENV_FILE)) {
  process.loadEnvFile(ENV_FILE);
}

const API = `${process.env.API_URL || 'http://127.0.0.1:3000'}/api/v1`;
const PASSWORD = 'LocalBrowserTest-2026!';

export const CLIP = join(__dirname, 'fixtures/clip.mp4');

export type Account = { token: string };

export const unique = (name: string) =>
  `${name}-${randomUUID().slice(0, 8)}`;

export async function api<T = any>(
  method: string,
  path: string,
  token?: string,
  body?: object
): Promise<T> {
  const isForm = body instanceof FormData;

  const response = await fetch(API + path, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body && !isForm
        ? { 'Content-Type': 'application/json' }
        : {})
    },
    body: isForm ? body : body && JSON.stringify(body)
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      `${method} ${path}: ${response.status} ${JSON.stringify(result)}`
    );
  }

  return result;
}

async function login(email: string, password: string) {
  const result = await api('POST', '/auth/login', undefined, {
    email,
    password
  });

  return result.accessToken as string;
}

let admin: Promise<string> | undefined;

export function adminToken() {
  admin ??= login(
    process.env.ADMIN_EMAIL!,
    process.env.ADMIN_PASSWORD!
  );

  return admin;
}

export async function createViewer(): Promise<Account> {
  const username = `e2e_${randomUUID().slice(0, 12).replace('-', '')}`;
  const email = `${username}@anistream.test`;

  // The API allows 12 sign-ups a minute, so wait when it says to.
  for (;;) {
    try {
      await api('POST', '/auth/register', undefined, {
        username,
        email,
        password: PASSWORD
      });
      break;
    } catch (error) {
      if (!String(error).includes(': 429 ')) {
        throw error;
      }

      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }

  return { token: await login(email, PASSWORD) };
}

export async function reviewRequest(
  account: Account,
  decision: 'approved' | 'rejected',
  note?: string
) {
  const requests = await api(
    'GET',
    '/uploader-requests',
    account.token
  );

  await api(
    'PATCH',
    `/admin/uploader-requests/${requests.data[0].id}`,
    await adminToken(),
    { decision, note }
  );
}

export async function createCreator() {
  const account = await createViewer();

  await api('POST', '/uploader-requests', account.token, {
    reason: 'I make short original animations.'
  });
  await reviewRequest(account, 'approved');

  return account;
}

let shared: Promise<Account> | undefined;

// One creator per worker, for tests that do not count uploads.
export function sharedCreator() {
  shared ??= createCreator();

  return shared;
}

export async function openAs(browser: Browser, account?: Account) {
  const context = await browser.newContext();

  if (account) {
    await context.addCookies([
      {
        name: process.env.SESSION_COOKIE || 'anistream_session',
        value: account.token,
        domain: 'localhost',
        path: '/',
        httpOnly: true
      }
    ]);
  }

  const page = await context.newPage();

  page.on('dialog', (dialog) => dialog.accept());

  return page;
}

export async function addClip(
  account: Account,
  title: string,
  visibility: 'public' | 'private'
) {
  const form = new FormData();

  form.set('title', title);
  form.set('synopsis', 'A generated test pattern.');
  form.set('visibility', visibility);
  form.set('rightsConfirmed', 'true');
  form.set(
    'file',
    new Blob([readFileSync(CLIP)], { type: 'video/mp4' }),
    'clip.mp4'
  );

  const clip = await api('POST', '/uploads', account.token, form);

  return clip.id as string;
}

// Publishes an anime with one 20 second episode that plays the clip.
export async function publishEpisode(uploadId: string) {
  const token = await adminToken();
  const slug = unique('e2e');

  const anime = await api('POST', '/admin/anime', token, {
    slug,
    title: slug,
    synopsis: 'A browser test title.',
    releaseYear: 2026,
    status: 'completed',
    isPublished: true
  });

  const season = await api('POST', '/admin/seasons', token, {
    animeId: anime.id,
    seasonNumber: 1,
    title: 'Season 1',
    isPublished: true
  });

  const episode = await api('POST', '/admin/episodes', token, {
    seasonId: season.id,
    episodeNumber: 1,
    title: `Episode ${slug}`,
    synopsis: 'A browser test episode.',
    durationSeconds: 20,
    isPublished: true,
    playback: { type: 'upload', uploadId }
  });

  return {
    animeId: anime.id as string,
    title: slug,
    episodeId: episode.id as string,
    remove: () => api('DELETE', `/admin/anime/${anime.id}`, token)
  };
}

export async function videoReady(page: Page) {
  await page.waitForFunction(
    () => (document.querySelector('video')?.readyState ?? 0) >= 2
  );
}
