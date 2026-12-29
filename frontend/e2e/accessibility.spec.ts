import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import {
  addClip,
  api,
  createCreator,
  createViewer,
  openAs,
  publishEpisode
} from './helpers';

async function expectAccessible(page: Page, name: string) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  expect(
    violations.map(({ id, nodes }) => ({
      rule: id,
      elements: nodes.map((node) => node.html.slice(0, 160))
    })),
    name
  ).toEqual([]);
}

test('viewer and creator pages pass accessibility checks', async ({
  browser
}) => {
  const creator = await createCreator();
  const id = await addClip(creator, 'Accessible clip', 'public');
  const episode = await publishEpisode(id);
  const second = await publishEpisode(id);
  const page = await openAs(browser, creator);

  await api('PUT', `/me/watchlist/${episode.animeId}`, creator.token);
  await api('PUT', `/me/watchlist/${second.animeId}`, creator.token);
  await api('PUT', `/me/progress/${episode.episodeId}`, creator.token, {
    lastPositionSeconds: 7
  });

  try {
    for (const [path, content] of [
      ['/dashboard', 'Continue watching'],
      ['/my-list', episode.title],
      ['/history', '0:07 of 0:20'],
      ['/creator/uploads', 'Accessible clip'],
      ['/creator/uploads?q=nothing', 'No matching clips'],
      ['/creator/uploads/new', 'Upload a clip'],
      [`/creator/uploads/${id}/edit`, 'Edit upload'],
      [`/clips/${id}`, 'Copy share link']
    ]) {
      await page.goto(path);
      await expect(page.getByText(content).first()).toBeVisible();
      await expectAccessible(page, path);
    }

    await page.getByRole('button', { name: 'Shortcuts' }).click();
    await expectAccessible(page, 'player with the shortcut list');

    await page.goto('/creator/uploads/new');
    await page.getByRole('button', { name: 'Upload clip' }).click();
    await expect(page.getByLabel('Title')).toHaveAccessibleDescription(
      'Enter a title'
    );
    await expectAccessible(page, 'upload form with errors');

    await page.goto('/my-list');
    await page.getByLabel(`Select ${episode.title}`).check();
    await expect(
      page.getByRole('button', { name: 'Remove 1 title' })
    ).toBeVisible();
    await expectAccessible(page, 'My List with a title selected');
    await page.getByRole('button', { name: 'Remove 1 title' }).click();
    await expect(page.getByText('1 title removed')).toBeVisible();
    await expectAccessible(page, 'message with an Undo button');
  } finally {
    await episode.remove();
    await second.remove();
  }
});

test('the access request form passes accessibility checks', async ({
  browser
}) => {
  const page = await openAs(browser, await createViewer());

  await page.goto('/creator/access');
  await page.getByRole('button', { name: 'Submit request' }).click();
  await expect(page.getByRole('textbox')).toHaveAttribute(
    'aria-invalid',
    'true'
  );
  await expectAccessible(page, 'access form with an error');
});
