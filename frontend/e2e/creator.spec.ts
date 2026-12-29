import { readFileSync } from 'node:fs';

import { expect, test } from '@playwright/test';

import {
  addClip,
  api,
  CLIP,
  createCreator,
  createViewer,
  openAs,
  publishEpisode,
  reviewRequest,
  sharedCreator,
  videoReady
} from './helpers';

test('a viewer can request, be rejected, reapply and be approved', async ({
  browser
}) => {
  const viewer = await createViewer();
  const page = await openAs(browser, viewer);

  await page.goto('/creator/uploads/new');
  await expect(page).toHaveURL(/\/creator\/access$/);

  await page.getByRole('textbox').fill('short');
  await page.getByRole('button', { name: 'Submit request' }).click();
  await expect(page.getByText('Use at least 10 characters')).toBeVisible();

  await page.getByRole('textbox').fill('I animate short clips.');
  await page.getByRole('button', { name: 'Submit request' }).click();
  await expect(page.getByText('Request sent for review')).toBeVisible();
  await expect(page.getByText('pending')).toBeVisible();
  await expect(page.getByRole('textbox')).toHaveCount(0);

  await reviewRequest(viewer, 'rejected', 'Please add more detail');
  await page.reload();
  await expect(page.getByText('Please add more detail')).toBeVisible();

  await page.getByRole('textbox').fill('I animate short original clips.');
  await page.getByRole('button', { name: 'Submit request' }).click();
  await expect(page.getByText('pending')).toBeVisible();

  await reviewRequest(viewer, 'approved');
  await page.reload();
  await expect(page.getByText('Creator access is on')).toBeVisible();
});

test('the upload form checks, previews and uploads a file', async ({
  browser
}) => {
  const page = await openAs(browser, await createCreator());
  const file = page.getByLabel('MP4 file');
  const preview = page.getByLabel('Preview of the chosen clip');

  await page.goto('/creator/uploads/new');
  await expect(
    page.getByText('Only you and administrators can watch this clip.')
  ).toBeVisible();

  await page.getByRole('button', { name: 'Upload clip' }).click();
  await expect(page.getByText('Enter a title')).toBeVisible();
  await expect(page.getByText('Enter a synopsis')).toBeVisible();
  await expect(page.getByText('Confirm that you own')).toBeVisible();

  await file.setInputFiles({
    name: 'notes.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('text')
  });
  await expect(page.getByText('Choose an MP4 file.')).toBeVisible();

  await file.setInputFiles({
    name: 'big.mp4',
    mimeType: 'video/mp4',
    buffer: Buffer.alloc(13 * 1024 * 1024)
  });
  await expect(page.getByText('This file is 13.0 MB')).toBeVisible();
  await expect(preview).toHaveCount(0);

  await page.getByLabel('Title').fill('My first clip');
  await page.getByLabel('Synopsis').fill('A test pattern.');
  await page.getByLabel('Visibility').selectOption('public');
  await expect(
    page.getByText('Anyone can find and watch this clip.')
  ).toBeVisible();
  await page.getByRole('checkbox').check();

  await file.setInputFiles({
    name: 'fake.mp4',
    mimeType: 'video/mp4',
    buffer: Buffer.from('not a video')
  });
  await page.getByRole('button', { name: 'Upload clip' }).click();
  await expect(page.getByText('Clip not uploaded')).toBeVisible();
  await expect(page.getByText('valid MP4 container')).toBeVisible();

  await file.setInputFiles(CLIP);
  await expect(preview).toBeVisible();
  await videoReady(page);

  await page.getByRole('button', { name: 'Upload clip' }).click();
  await expect(page).toHaveURL(/\/creator\/uploads$/);
  await expect(page.getByText('Clip uploaded')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'My first clip' })
  ).toBeVisible();
});

test('a video can be dropped onto the upload form', async ({
  browser
}) => {
  const page = await openAs(browser, await sharedCreator());
  const area = page.getByText('Drag a video here');

  await page.goto('/creator/uploads/new');

  const drag = (names: string[]) =>
    page.evaluateHandle(
      ({ names, data }) => {
        const transfer = new DataTransfer();
        const bytes = Uint8Array.from(atob(data), (character) =>
          character.charCodeAt(0)
        );

        names.forEach((name) =>
          transfer.items.add(
            new File([bytes], name, { type: 'video/mp4' })
          )
        );

        return transfer;
      },
      { names, data: readFileSync(CLIP).toString('base64') }
    );

  await area.dispatchEvent('drop', {
    dataTransfer: await drag(['one.mp4', 'two.mp4'])
  });
  await expect(page.getByText('Drop one file at a time.')).toBeVisible();

  const dataTransfer = await drag(['dropped.mp4']);

  await area.dispatchEvent('dragover', { dataTransfer });
  await page
    .getByText('Drop the video to add it.')
    .dispatchEvent('drop', { dataTransfer });
  await expect(page.getByText('Drop one file at a time.')).toHaveCount(0);
  await expect(page.getByText('dropped.mp4')).toBeVisible();
  await videoReady(page);
  await expect(area).toBeVisible();
});

test('unsaved text is protected and brought back', async ({
  browser
}) => {
  const creator = await sharedCreator();
  const id = await addClip(creator, 'Draft clip', 'private');
  const page = await openAs(browser, creator);
  const title = page.getByLabel('Title');
  const notice = page.getByText('We brought back your unsaved');

  await page.goto('/creator/uploads/new');
  await title.fill('Half written');
  await page.getByLabel('Synopsis').fill('Still thinking.');

  // Choosing Cancel in the warning keeps the page open.
  page.removeAllListeners('dialog');
  let message = '';

  page.once('dialog', (dialog) => {
    message = dialog.message();
    void dialog.dismiss();
  });
  await page.getByRole('link', { name: 'My List' }).click();
  expect(message).toContain('Leave without saving?');
  await expect(page).toHaveURL(/\/creator\/uploads\/new$/);
  await expect(title).toHaveValue('Half written');

  // Closing the tab asks too.
  const closing = page.waitForEvent('dialog');

  await page.close({ runBeforeUnload: true });
  const dialog = await closing;

  expect(dialog.type()).toBe('beforeunload');
  await Promise.all([page.waitForEvent('close'), dialog.accept()]);

  const reopened = await page.context().newPage();
  const newTitle = reopened.getByLabel('Title');

  reopened.on('dialog', (next) => next.accept());
  await reopened.goto('/creator/uploads/new');
  await expect(
    reopened.getByText('We brought back your unsaved')
  ).toBeVisible();
  await expect(newTitle).toHaveValue('Half written');
  await expect(reopened.getByLabel('Synopsis')).toHaveValue(
    'Still thinking.'
  );

  await reopened.getByRole('button', { name: 'Discard' }).click();
  await expect(newTitle).toHaveValue('');
  await reopened.reload();
  await expect(newTitle).toHaveValue('');

  // The edit form keeps its own draft and drops it once saved.
  await reopened.goto(`/creator/uploads/${id}/edit`);
  await newTitle.fill('Draft clip renamed');
  await reopened.reload();
  await expect(newTitle).toHaveValue('Draft clip renamed');
  await reopened.getByRole('button', { name: 'Save changes' }).click();
  await expect(reopened).toHaveURL(/\/creator\/uploads$/);
  expect(
    await reopened.evaluate(() => Object.keys(localStorage))
  ).toEqual([]);
});

test('a shared clip link has a preview, but only when public', async ({
  browser
}) => {
  const creator = await sharedCreator();
  const open = await addClip(creator, 'Preview clip', 'public');
  const hidden = await addClip(creator, 'Hidden clip', 'private');
  const guest = await openAs(browser);

  // Chat apps read the page without running it, as this request does.
  const html = await (
    await guest.request.get(`/clips/${open}`, {
      headers: { 'User-Agent': 'WhatsApp/2.23.20.0' }
    })
  ).text();
  const tag = (name: string) =>
    html.match(
      new RegExp(`<meta property="${name}" content="([^"]*)"`)
    )?.[1];

  expect(tag('og:title')).toBe('Preview clip');
  expect(tag('og:description')).toBe('A generated test pattern.');

  const picture = new URL(tag('og:image')!);
  const path = picture.pathname + picture.search;
  const image = await guest.request.get(path);

  expect(image.status()).toBe(200);
  expect(image.headers()['content-type']).toBe('image/png');
  expect(
    (await guest.request.get(path.replace(open, hidden))).status()
  ).toBe(404);
});

test('a slow upload shows progress and can be cancelled', async ({
  browser
}) => {
  const creator = await createCreator();
  const page = await openAs(browser, creator);

  await page.goto('/creator/uploads/new');
  await page.getByLabel('Title').fill('Cancelled clip');
  await page.getByLabel('Synopsis').fill('Never saved.');
  await page.getByRole('checkbox').check();
  await page.getByLabel('MP4 file').setInputFiles({
    name: 'slow.mp4',
    mimeType: 'video/mp4',
    buffer: Buffer.alloc(8 * 1024 * 1024)
  });

  const network = await page.context().newCDPSession(page);

  await network.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 0,
    downloadThroughput: -1,
    uploadThroughput: 400 * 1024
  });

  await page.getByRole('button', { name: 'Upload clip' }).click();
  await expect(page.getByText(/^Uploading [1-9]\d?%$/)).toBeVisible();
  await page.getByRole('button', { name: 'Cancel upload' }).click();

  await expect(page.getByText('Upload cancelled')).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Upload clip' })
  ).toBeEnabled();

  const uploads = await api('GET', '/uploads/me', creator.token);

  expect(uploads.meta.total).toBe(0);
});

test('uploads can be searched, filtered and paged from the URL', async ({
  browser
}) => {
  const creator = await createCreator();

  for (let number = 1; number <= 11; number += 1) {
    await addClip(
      creator,
      `Clip ${String(number).padStart(2, '0')}`,
      number === 3 ? 'public' : 'private'
    );
  }

  const page = await openAs(browser, creator);
  const clips = page.getByRole('heading', { level: 2 });

  await page.goto('/creator/uploads');
  await expect(clips).toHaveCount(10);

  // The first card shows a real frame from the clip.
  const thumbnail = page.locator('video').first();

  await expect(thumbnail).toHaveCSS('opacity', '1');
  expect(
    await thumbnail.evaluate(
      (video: HTMLVideoElement) => video.videoWidth
    )
  ).toBe(320);

  await page.getByRole('link', { name: 'Next' }).click();
  await expect(page).toHaveURL(/\?page=2$/);
  await expect(clips).toHaveText(['Clip 01']);

  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('Clip deleted')).toBeVisible();
  await expect(clips).toHaveCount(10);

  await page.getByLabel('Filter by visibility').selectOption('public');
  await expect(page).toHaveURL(/\?visibility=public$/);
  await expect(clips).toHaveText(['Clip 03']);
  await page.reload();
  await expect(clips).toHaveText(['Clip 03']);

  await page.getByLabel('Search your uploads').fill('nothing here');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.getByText('No matching clips')).toBeVisible();

  await page.getByRole('link', { name: 'Clear' }).click();
  await expect(page).toHaveURL(/\/creator\/uploads$/);
  await expect(clips).toHaveCount(10);

  await page.goto('/creator/uploads?page=abc&visibility=wrong');
  await expect(clips).toHaveCount(10);
});

test('private clips stay private until they are made public', async ({
  browser
}) => {
  const creator = await sharedCreator();
  const id = await addClip(creator, 'Secret clip', 'private');
  const owner = await openAs(browser, creator);
  const other = await openAs(browser, await createViewer());
  const guest = await openAs(browser);

  await owner.goto(`/clips/${id}`);
  await videoReady(owner);
  await expect(
    owner.getByRole('button', { name: 'Copy share link' })
  ).toHaveCount(0);

  await other.goto(`/clips/${id}`);
  await expect(other.getByText('This title wandered off.')).toBeVisible();
  expect((await other.request.get(`/api/media/${id}`)).status()).toBe(404);

  await owner.goto(`/creator/uploads/${id}/edit`);
  await owner.getByLabel('Title').fill('Shared clip');
  await owner.getByLabel('Visibility').selectOption('public');
  await owner.getByRole('button', { name: 'Save changes' }).click();
  await expect(owner.getByText('Changes saved')).toBeVisible();
  await expect(
    owner.getByRole('heading', { name: 'Shared clip' })
  ).toBeVisible();

  await other.goto(`/creator/uploads/${id}/edit`);
  await expect(other.getByText('This title wandered off.')).toBeVisible();

  await guest
    .context()
    .grantPermissions(['clipboard-read', 'clipboard-write']);
  await guest.goto(`/clips/${id}`);
  await videoReady(guest);
  await guest.getByRole('button', { name: 'Copy share link' }).click();
  await expect(guest.getByText('Share link copied')).toBeVisible();
  expect(
    await guest.evaluate(() => navigator.clipboard.readText())
  ).toBe(guest.url());

  const part = await guest.request.get(`/api/media/${id}`, {
    headers: { Range: 'bytes=0-31' }
  });

  expect(part.status()).toBe(206);
  expect((await part.body()).length).toBe(32);
});

test('a clip used by an episode cannot be deleted', async ({
  browser
}) => {
  const creator = await sharedCreator();
  const id = await addClip(creator, 'Linked clip', 'public');
  const episode = await publishEpisode(id);
  const page = await openAs(browser, creator);

  await page.goto(`/creator/uploads/${id}/edit`);
  await page.getByRole('button', { name: 'Delete clip' }).click();
  await expect(page.getByText('Unlink this upload')).toBeVisible();

  await episode.remove();
  await page.getByRole('button', { name: 'Delete clip' }).click();
  await expect(page.getByText('Clip deleted')).toBeVisible();
  await expect(page).toHaveURL(/\/creator\/uploads$/);
});
