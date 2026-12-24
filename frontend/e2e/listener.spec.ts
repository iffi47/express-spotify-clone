import { expect, test, type Page } from '@playwright/test';
import { registerUser, uniqueName } from './helpers';

const songRows = (page: Page, list: string | RegExp) =>
  page.getByRole('list', { name: list }).getByRole('listitem');

const addToPlaylist = async (page: Page, rowIndex: number, playlist: string) => {
  await songRows(page, 'Songs')
    .nth(rowIndex)
    .getByRole('button', { name: /More options/ })
    .click();
  await page.getByRole('menuitem', { name: 'Add to playlist' }).click();
  await page.getByRole('button', { name: new RegExp(playlist) }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
};

test('music keeps playing while pages change', async ({ page }) => {
  await page.goto('/songs');
  await songRows(page, 'Songs').first().getByRole('button', { name: /^Play/ }).click();

  const player = page.getByRole('region', { name: 'Music player' });
  await expect(player.getByRole('button', { name: /^Pause/ })).toBeVisible();
  const seek = player.getByRole('slider', { name: 'Seek' });
  await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThan(0);

  const before = Number(await seek.inputValue());
  await page.getByRole('link', { name: 'Artists' }).first().click();
  await expect(page.getByRole('heading', { name: 'Artists', level: 1 })).toBeVisible();
  await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThan(before);
});

test('protected pages return you after logging in', async ({ page }) => {
  await page.goto('/library');
  await expect(page).toHaveURL(/\/login$/);
  await page.getByRole('link', { name: 'Create an account' }).click();
  const name = uniqueName('Returning');
  await page.getByLabel('Name').fill(name);
  await page.getByLabel('Email').fill(`${name.replace(' ', '.')}@example.com`);
  await page.getByLabel('Password', { exact: true }).fill('secret-pass');
  await page.getByLabel('Repeat password').fill('secret-pass');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/\/library$/);
  await page.goto('/admin');
  await expect(page.getByText('Admins only')).toBeVisible();
});

test('a private playlist can be built and edited', async ({ page }) => {
  await registerUser(page);
  const name = uniqueName('Mix');

  await page.goto('/library');
  await page.getByRole('button', { name: 'New playlist' }).click();
  await page.getByLabel('Name').fill(name);
  await page.getByLabel('Description').fill('Made by an end-to-end test.');
  await page.getByLabel('Anyone can see this playlist').click();
  await page.getByRole('button', { name: 'Create playlist' }).click();
  await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
  const playlistUrl = page.url();

  await page.goto('/songs');
  for (const row of [0, 1, 2]) await addToPlaylist(page, row, name);

  await page.goto(playlistUrl);
  const rows = songRows(page, `Songs in ${name}`);
  await expect(rows).toHaveCount(3);
  const lastTitle = await rows.nth(2).getByRole('link').first().innerText();

  // The backend empties the list here; the app has to put the rest back.
  await rows
    .first()
    .getByRole('button', { name: /from this playlist/ })
    .click();
  await expect(page.getByText(/^Removed/)).toBeVisible();
  await page.reload();
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(1)).toContainText(lastTitle);
});

test('likes and follows appear in the library', async ({ page }) => {
  await registerUser(page);
  await page.goto('/songs');
  await songRows(page, 'Songs').first().getByRole('button', { name: /^Like/ }).click();
  await expect(
    songRows(page, 'Songs')
      .first()
      .getByRole('button', { name: /^Unlike/ }),
  ).toBeVisible();

  await page.goto('/artists');
  await page.getByRole('main').getByRole('article').first().getByRole('link').last().click();
  await page.getByRole('button', { name: 'Follow', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Unfollow' })).toBeVisible();

  await page.goto('/library');
  await expect(songRows(page, 'Recently liked songs')).toHaveCount(1);
  await expect(
    page.getByRole('region', { name: 'Artists you follow' }).getByRole('article'),
  ).toHaveCount(1);
});
