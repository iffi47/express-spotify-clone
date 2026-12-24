import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { makeProfile, makeSong } from '@/test/fixtures';
import { renderApp } from '@/test/render';
import { api, server } from '@/test/server';

it('filters by genre in the browser, because the backend filter matches nothing', async () => {
  const songs = [makeSong('a'), makeSong('b', { genre: ['Rock'] })];
  server.use(
    http.get(api('/song'), ({ request }) => {
      expect(new URL(request.url).searchParams.has('genre')).toBe(false);
      return HttpResponse.json({ songs, totalSongs: 2 });
    }),
  );
  renderApp('/songs?genre=Rock');
  expect(await screen.findByRole('link', { name: 'Song b' })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Song a' })).not.toBeInTheDocument();
});

it('offers a retry when songs fail to load', async () => {
  server.use(http.get(api('/song'), () => HttpResponse.error(), { once: false }));
  const { user } = renderApp('/songs');
  expect(await screen.findByText(/Can't reach the server/)).toBeInTheDocument();

  server.use(
    http.get(api('/song'), () => HttpResponse.json({ songs: [makeSong('a')], totalSongs: 1 })),
  );
  await user.click(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByRole('link', { name: 'Song a' })).toBeInTheDocument();
});

it('likes a song, then locks the button because unliking is broken', async () => {
  let likedSongs: { _id: string; title: string; duration: number }[] = [];
  server.use(
    http.get(api('/song'), () => HttpResponse.json({ songs: [makeSong('a')], totalSongs: 1 })),
    http.get(api('/users/profile'), () => HttpResponse.json(makeProfile({ likedSongs }))),
    http.put(api('/users/like-songs/a'), () => {
      likedSongs = [{ _id: 'a', title: 'Song a', duration: 200 }];
      return HttpResponse.json({ message: 'Song added to the liked songs!' });
    }),
  );
  const { user } = renderApp('/songs', { token: 'token' });
  await user.click(await screen.findByRole('button', { name: 'Like Song a' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Unlike Song a' })).toBeDisabled());
});

it('asks guests to log in before liking', async () => {
  server.use(
    http.get(api('/song'), () => HttpResponse.json({ songs: [makeSong('a')], totalSongs: 1 })),
  );
  const { user, router } = renderApp('/songs');
  await user.click(await screen.findByRole('button', { name: 'Like Song a' }));
  await waitFor(() => expect(router.state.location.pathname).toBe('/login'));
});
