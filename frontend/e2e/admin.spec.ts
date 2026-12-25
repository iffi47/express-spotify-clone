import { expect, test } from '@playwright/test';
import { logIn, silentWav, tinyPng, uniqueName } from './helpers';

const { E2E_ADMIN_EMAIL: email, E2E_ADMIN_PASSWORD: password } = process.env;

test('an admin manages an artist, album and song', async ({ page }) => {
  test.skip(!email || !password, 'Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to run this test.');
  await logIn(page, email!, password!);

  const artist = uniqueName('Artist');
  const album = uniqueName('Album');
  const song = uniqueName('Song');

  await page.goto('/admin/artists');
  await page.getByRole('button', { name: 'Add artist' }).click();
  let dialog = page.getByRole('dialog');
  await dialog.getByLabel('Name').fill(artist);
  await dialog.getByLabel('Biography').fill('Created by an end-to-end test.');
  await dialog.getByLabel('Genres').fill('Test pop');
  await dialog.getByLabel('Genres').press('Enter');
  await dialog.getByLabel('Choose photo').setInputFiles(tinyPng);
  await dialog.getByRole('button', { name: 'Add artist' }).click();
  await expect(dialog).toBeHidden();

  await page.getByRole('link', { name: 'Albums' }).click();
  await page.getByRole('button', { name: 'Add album' }).click();
  dialog = page.getByRole('dialog');
  await dialog.getByLabel('Title').fill(album);
  await dialog.getByLabel('Artist').fill(artist);
  await page.getByRole('option', { name: artist }).click();
  await dialog.getByLabel('Release date').fill('2026-01-15');
  await dialog.getByLabel('Genre').fill('Test pop');
  await dialog.getByLabel('Description').fill('Created by an end-to-end test.');
  await dialog.getByLabel('Choose cover').setInputFiles(tinyPng);
  await dialog.getByRole('button', { name: 'Add album' }).click();
  await expect(dialog).toBeHidden();

  await page.getByRole('link', { name: 'Songs' }).click();
  await page.getByRole('button', { name: 'Upload song' }).click();
  dialog = page.getByRole('dialog');
  await dialog.getByLabel('Title').fill(song);
  await dialog.getByRole('combobox', { name: /^Artist/ }).fill(artist);
  await page.getByRole('option', { name: artist }).click();
  await dialog.getByLabel('Choose audio').setInputFiles(silentWav(3));
  await expect(dialog.getByLabel('Length in seconds')).toHaveValue('3');
  await dialog.getByRole('button', { name: 'Upload song' }).click();
  await expect(dialog).toBeHidden();

  await page.getByRole('textbox', { name: 'Search songs' }).fill(song);
  await page.getByRole('button', { name: `Edit ${song}` }).click();
  dialog = page.getByRole('dialog');
  await dialog.getByLabel('Title').fill(`${song} edited`);
  await dialog.getByLabel('Explicit').click();
  await dialog.getByRole('button', { name: 'Save song' }).click();
  await expect(page.getByRole('link', { name: `${song} edited` })).toBeVisible();

  await page.goto(`/admin/albums?search=${encodeURIComponent(album)}`);
  await page.getByRole('button', { name: `Manage songs on ${album}` }).click();
  dialog = page.getByRole('dialog');
  await dialog.getByLabel('Add a song').fill(song);
  await page.getByRole('option', { name: new RegExp(song) }).click();
  const removeSong = dialog.getByRole('button', { name: /^Remove .* from the album$/ });
  await expect(removeSong).toBeVisible();
  await dialog.getByRole('button', { name: 'Done' }).click();

  await page.getByRole('link', { name: album }).click();
  await expect(page.getByRole('list', { name: `Songs on ${album}` })).toContainText(song);

  // Deleting the artist also removes the test album and song.
  await page.goto(`/admin/artists?search=${encodeURIComponent(artist)}`);
  await page.getByRole('button', { name: `Delete ${artist}` }).click();
  await page.getByRole('button', { name: 'Delete artist' }).click();
  await expect(page.getByText('No matches')).toBeVisible();
});
