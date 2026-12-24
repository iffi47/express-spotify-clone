import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { makeProfile, makeSong } from '@/test/fixtures';
import { renderApp } from '@/test/render';
import { api, backendError, server } from '@/test/server';

const playlist = {
  _id: 'p1',
  name: 'Rainy commute',
  description: 'Songs that suit the moment.',
  creator: { _id: 'user-1', name: 'Sana Malik' },
  songs: ['a'],
  isPublic: false,
  followers: 0,
  coverImage: '',
  collaborators: [],
};

beforeEach(() => {
  server.use(
    http.get(api('/users/profile'), () => HttpResponse.json(makeProfile())),
    http.get(api('/song'), () => HttpResponse.json({ songs: [makeSong('a')], totalSongs: 1 })),
    http.get(api('/playlist/user/me'), () => HttpResponse.json({ playlists: [playlist] })),
    http.get(api('/playlist/:id'), () => backendError('This playlist is private')),
  );
});

it("opens the owner's private playlist, which the detail endpoint refuses", async () => {
  renderApp('/playlists/p1', { token: 'token' });
  expect(await screen.findByRole('heading', { name: 'Rainy commute' })).toBeInTheDocument();
  expect(await screen.findByRole('link', { name: 'Song a' })).toBeInTheDocument();
});

it('keeps delete switched off while the backend deletes the wrong playlist', async () => {
  renderApp('/playlists/p1', { token: 'token' });
  expect(await screen.findByRole('button', { name: 'Delete playlist' })).toBeDisabled();
});

it('explains a private playlist to everyone else', async () => {
  renderApp('/playlists/p1');
  expect(await screen.findByText('This playlist is private')).toBeInTheDocument();
});

it('validates and creates a playlist as multipart form data', async () => {
  const created = vi.fn();
  server.use(
    http.post(api('/playlist'), async ({ request }) => {
      expect(request.headers.get('Content-Type')).toMatch(/^multipart\/form-data; boundary=/);
      created(Object.fromEntries(await request.formData()));
      return HttpResponse.json({ playlist: { _id: 'p1' } }, { status: 201 });
    }),
  );
  const { user, router } = renderApp('/library', { token: 'token' });
  await user.click(await screen.findByRole('button', { name: 'New playlist' }));
  const dialog = within(await screen.findByRole('dialog'));

  await user.type(dialog.getByLabelText(/Name/), 'Hi');
  await user.click(dialog.getByRole('button', { name: 'Create playlist' }));
  expect(await dialog.findByText('Use at least 3 characters.')).toBeInTheDocument();
  expect(dialog.getByText('Use at least 10 characters.')).toBeInTheDocument();
  expect(created).not.toHaveBeenCalled();

  await user.type(dialog.getByLabelText(/Name/), 'ghway');
  await user.type(dialog.getByLabelText(/Description/), 'Long drives only.');
  await user.click(dialog.getByRole('button', { name: 'Create playlist' }));
  await waitFor(() => expect(router.state.location.pathname).toBe('/playlists/p1'));
  expect(created).toHaveBeenCalledWith({
    name: 'Highway',
    description: 'Long drives only.',
    isPublic: 'true',
  });
});
