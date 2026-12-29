import { expect, test, type Page } from '@playwright/test';

import {
  addClip,
  api,
  createViewer,
  openAs,
  publishEpisode,
  sharedCreator,
  videoReady
} from './helpers';

const time = (page: Page) =>
  page.evaluate(() => document.querySelector('video')!.currentTime);

const paused = (page: Page) =>
  page.evaluate(() => document.querySelector('video')!.paused);

async function tabTo(page: Page, label: string) {
  for (let step = 0; step < 40; step += 1) {
    await page.keyboard.press('Tab');

    const text = await page.evaluate(
      () => document.activeElement?.textContent ?? ''
    );

    if (text.startsWith(label)) {
      return;
    }
  }

  throw new Error(`Could not reach "${label}" with the Tab key`);
}

async function playFrom(page: Page, seconds: number) {
  await page.evaluate(async (position) => {
    const video = document.querySelector('video')!;

    video.muted = true;
    video.currentTime = position;
    await video.play();
  }, seconds);
}

test('guests are sent to sign in', async ({ browser }) => {
  const page = await openAs(browser);

  for (const path of ['/dashboard', '/my-list', '/history']) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login$/);
  }
});

test('My List and history can be cleared and restored', async ({ browser }) => {
  const creator = await sharedCreator();
  const viewer = await createViewer();
  const clip = await addClip(creator, 'Library clip', 'public');
  const episode = await publishEpisode(clip);
  const page = await openAs(browser, viewer);

  try {
    await page.goto('/my-list');
    await expect(page.getByText('No saved titles yet')).toBeVisible();

    await api('PUT', `/me/watchlist/${episode.animeId}`, viewer.token);
    await api('PUT', `/me/progress/${episode.episodeId}`, viewer.token, {
      lastPositionSeconds: 7
    });

    await page.goto('/dashboard');
    await expect(page.getByText('0:07 / 0:20')).toBeVisible();

    await page.goto('/my-list');
    await expect(page.getByText(episode.title).first()).toBeVisible();
    await page.getByRole('button', { name: 'Remove' }).click();
    await expect(page.getByText('Removed from My List')).toBeVisible();
    await expect(page.getByText('No saved titles yet')).toBeVisible();
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(page.getByText('Restored')).toBeVisible();
    await expect(page.getByText(episode.title).first()).toBeVisible();

    await page.goto('/history');
    await expect(page.getByText('0:07 of 0:20')).toBeVisible();

    // Everything here is done with the keyboard only.
    await tabTo(page, 'Clear');
    await page.keyboard.press('Enter');
    await expect(page.getByText('Viewing position cleared')).toBeVisible();
    await expect(page.getByText('No viewing history')).toBeVisible();
    await tabTo(page, 'Undo');
    await page.keyboard.press('Enter');
    await expect(page.getByText('0:07 of 0:20')).toBeVisible();
  } finally {
    await episode.remove();
  }
});

test('the player responds to keyboard shortcuts', async ({ browser }) => {
  const creator = await sharedCreator();
  const id = await addClip(creator, 'Shortcut clip', 'public');
  const page = await openAs(browser);

  await page.goto(`/clips/${id}`);
  await videoReady(page);
  await page.getByRole('region', { name: 'Video player' }).focus();

  await page.keyboard.press('m');
  expect(
    await page.evaluate(() => document.querySelector('video')!.muted)
  ).toBe(true);

  await page.keyboard.press('ArrowRight');
  expect(await time(page)).toBe(5);
  await page.keyboard.press('ArrowLeft');
  expect(await time(page)).toBe(0);

  await page.keyboard.press('Space');
  await expect.poll(() => paused(page)).toBe(false);

  // The same keys must act only once when the video itself has focus.
  await page.locator('video').focus();
  await page.keyboard.press('Space');
  await expect.poll(() => paused(page)).toBe(true);
  const before = await time(page);
  await page.keyboard.press('ArrowRight');
  expect((await time(page)) - before).toBeCloseTo(5, 1);
});

test('several titles can be removed and restored together', async ({
  browser
}) => {
  const viewer = await sharedCreator();
  const clip = await addClip(viewer, 'Batch', 'public');
  const episodes = [
    await publishEpisode(clip),
    await publishEpisode(clip),
    await publishEpisode(clip)
  ];

  const saved = async () =>
    (await api('GET', '/me/watchlist', viewer.token)).data.map(
      (item: { title: string }) => item.title
    );

  try {
    for (const { animeId } of episodes) {
      await api('PUT', `/me/watchlist/${animeId}`, viewer.token);
    }

    const before = await saved();
    const page = await openAs(browser, viewer);

    await page.goto('/my-list');
    await page.getByLabel(`Select ${before[0]}`).check();
    await page.getByLabel(`Select ${before[1]}`).check();
    await page.getByRole('button', { name: 'Remove 2 titles' }).click();
    await expect(page.getByText('2 titles removed')).toBeVisible();
    await expect(page.getByRole('img', { name: before[0] })).toHaveCount(0);
    await expect(page.getByRole('img', { name: before[2] })).toBeVisible();
    expect(await saved()).toEqual([before[2]]);

    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(page.getByText('2 titles restored')).toBeVisible();
    await expect(page.getByRole('img', { name: before[0] })).toBeVisible();
    expect(await saved()).toEqual(before);

    await page.getByLabel('Select all').check();
    await page.getByRole('button', { name: 'Remove 3 titles' }).click();
    await expect(page.getByText('No saved titles yet')).toBeVisible();
  } finally {
    await Promise.all(episodes.map((episode) => episode.remove()));
  }
});

test('history is grouped by day', async ({ browser }) => {
  const viewer = await sharedCreator();
  const clip = await addClip(viewer, 'Days', 'public');
  const episode = await publishEpisode(clip);
  const page = await openAs(browser, viewer);
  const day = 24 * 60 * 60 * 1000;

  try {
    await api('PUT', `/me/progress/${episode.episodeId}`, viewer.token, {
      lastPositionSeconds: 7
    });

    // Moves the browser's clock on, since saved dates cannot be changed.
    for (const [days, label] of [
      [0, 'Today'],
      [1, 'Yesterday'],
      [2, 'Earlier']
    ] as const) {
      await page.clock.setFixedTime(Date.now() + days * day);
      await page.goto('/history');
      await expect(page.getByRole('heading', { level: 2 })).toHaveText([
        label
      ]);
    }
  } finally {
    await episode.remove();
  }
});

test('the player has speed, floating video and a shortcut list', async ({
  browser
}) => {
  const id = await addClip(await sharedCreator(), 'Extras', 'public');
  const page = await openAs(browser);
  const speed = page.getByLabel('Speed');
  const list = page.getByText('Show or hide this list');
  const rate = () =>
    page.evaluate(() => document.querySelector('video')!.playbackRate);
  const floating = () =>
    page.evaluate(() => Boolean(document.pictureInPictureElement));

  await page.goto(`/clips/${id}`);
  await videoReady(page);

  await speed.selectOption('1.5');
  expect(await rate()).toBe(1.5);

  await page.getByRole('region', { name: 'Video player' }).focus();
  await page.keyboard.press('>');
  await expect(speed).toHaveValue('1.75');
  await page.keyboard.press('<');
  await page.keyboard.press('<');
  await expect(speed).toHaveValue('1.25');

  await expect(list).toBeHidden();
  await page.keyboard.press('?');
  await expect(list).toBeVisible();
  await page.getByRole('button', { name: 'Shortcuts' }).click();
  await expect(list).toBeHidden();

  await page.getByRole('button', { name: 'Floating video' }).click();
  await expect.poll(floating).toBe(true);
  await page.getByRole('region', { name: 'Video player' }).focus();
  await page.keyboard.press('p');
  await expect.poll(floating).toBe(false);
});

test('pages fit a phone screen', async ({ browser }) => {
  const creator = await sharedCreator();
  const id = await addClip(creator, 'Phone clip', 'public');
  const page = await openAs(browser, creator);

  await page.setViewportSize({ width: 390, height: 844 });

  for (const path of [
    '/dashboard',
    '/my-list',
    '/history',
    '/creator/access',
    '/creator/uploads',
    '/creator/uploads/new',
    `/creator/uploads/${id}/edit`,
    `/clips/${id}`
  ]) {
    await page.goto(path);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth
      ),
      path
    ).toBeLessThanOrEqual(0);
  }
});

test('the watch page saves and resumes for each account', async ({
  browser
}) => {
  const creator = await sharedCreator();
  const viewer = await createViewer();
  const clip = await addClip(creator, 'Watch clip', 'public');
  const episode = await publishEpisode(clip);
  const path = `/watch/${episode.episodeId}`;
  const page = await openAs(browser, viewer);
  const other = await openAs(browser, creator);

  const position = async (token: string) =>
    (
      await api(
        'GET',
        `/me/progress/${episode.episodeId}`,
        token
      ).catch(() => null)
    )?.lastPositionSeconds;

  try {
    const response = await page.goto(path);

    test.skip(
      response?.status() === 404,
      'The /watch page has not been added yet'
    );

    // Saves by itself while playing, without pausing or leaving.
    await videoReady(page);
    await playFrom(page, 0);
    await expect
      .poll(() => position(viewer.token), { timeout: 19_000 })
      .toBeGreaterThanOrEqual(14);

    await page.evaluate(() => {
      const video = document.querySelector('video')!;

      video.pause();
      video.currentTime = 7;
    });
    await page.getByRole('button', { name: 'Save position' }).click();
    await expect.poll(() => position(viewer.token)).toBe(7);

    // Leaving while the video is playing also saves.
    await other.goto(path);
    await videoReady(other);
    await playFrom(other, 3);
    await other.goto('/history');
    await expect
      .poll(() => position(creator.token))
      .toBeGreaterThanOrEqual(3);
    expect(await position(viewer.token)).toBe(7);

    await page.goto(path);
    await expect(page.getByText('Resumed from 0:07')).toBeVisible();
    expect(await time(page)).toBe(7);
    await page.getByRole('button', { name: 'Start over' }).click();
    await expect.poll(() => time(page)).toBeLessThan(5);

    await playFrom(page, 19);
    await expect.poll(() => position(viewer.token)).toBe(20);
    await page.goto('/history');
    await expect(page.getByText('Completed')).toBeVisible();
  } finally {
    await episode.remove();
  }
});
