import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { makeProfile, makeSong } from '@/test/fixtures';
import { renderApp } from '@/test/render';
import { api, server } from '@/test/server';

beforeEach(() => {
  server.use(
    http.get(api('/users/profile'), () => HttpResponse.json(makeProfile({ isAdmin: true }))),
    http.get(api('/song'), () => HttpResponse.json({ songs: [makeSong('a')], totalSongs: 1 })),
    http.get(api('/artist'), () =>
      HttpResponse.json({
        artists: [
          { _id: 'artist-1', name: 'Nadia Farrow', image: '', genres: ['Soul'], followers: 0 },
        ],
        totalArtist: 1,
      }),
    ),
  );
});

it('requires an artist, audio and length for a new song', async () => {
  const { user } = renderApp('/admin/songs', { token: 'token' });
  await user.click(await screen.findByRole('button', { name: 'Upload song' }));
  const dialog = within(await screen.findByRole('dialog'));
  await user.click(dialog.getByRole('button', { name: 'Upload song' }));

  expect(await dialog.findByText('Enter a title.')).toBeInTheDocument();
  expect(dialog.getByText('Choose an artist.')).toBeInTheDocument();
  expect(dialog.getByText('Choose an audio file.')).toBeInTheDocument();
  expect(dialog.getByText('Enter the length in whole seconds.')).toBeInTheDocument();
});

it('sends edits with featured artists as JSON text', async () => {
  const update = vi.fn();
  server.use(
    http.put(api('/song/a'), async ({ request }) => {
      update(await request.json());
      return HttpResponse.json({});
    }),
  );
  const { user } = renderApp('/admin/songs', { token: 'token' });
  await user.click(await screen.findByRole('button', { name: 'Edit Song a' }));
  const dialog = within(await screen.findByRole('dialog'));
  await user.type(dialog.getByLabelText(/Title/), ' (live)');
  await user.click(dialog.getByRole('button', { name: 'Save song' }));

  expect(await screen.findByText('Song saved')).toBeInTheDocument();
  expect(update).toHaveBeenCalledWith({
    title: 'Song a (live)',
    artist: 'artist-1',
    genre: ['Soul'],
    isExplicit: false,
    featuredArtist: '[]',
  });
});

it('asks before deleting', async () => {
  const remove = vi.fn();
  server.use(
    http.delete(api('/song/a'), () => {
      remove();
      return HttpResponse.json({ message: 'Song deleted successfully!' });
    }),
  );
  const { user } = renderApp('/admin/songs', { token: 'token' });
  await user.click(await screen.findByRole('button', { name: 'Delete Song a' }));
  const dialog = within(await screen.findByRole('alertdialog'));
  expect(remove).not.toHaveBeenCalled();
  await user.click(dialog.getByRole('button', { name: 'Delete song' }));
  expect(await screen.findByText('Deleted "Song a"')).toBeInTheDocument();
  expect(remove).toHaveBeenCalledOnce();
});

it('lets admins upload from the Songs page', async () => {
  const { user } = renderApp('/songs', { token: 'token' });
  await user.click(await screen.findByRole('button', { name: 'Upload song' }));
  expect(await screen.findByRole('dialog', { name: 'Upload song' })).toBeInTheDocument();
});

it('hides the upload button from other listeners, because the backend refuses them', async () => {
  server.use(http.get(api('/users/profile'), () => HttpResponse.json(makeProfile())));
  renderApp('/songs', { token: 'token' });
  await screen.findByRole('link', { name: 'Song a' });
  await screen.findByRole('button', { name: 'Account menu' });
  expect(screen.queryByRole('button', { name: 'Upload song' })).not.toBeInTheDocument();
});
