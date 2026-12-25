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

it('likes and unlikes a song without refetching', async () => {
  const calls: string[] = [];
  server.events.on('request:start', ({ request }) => {
    calls.push(`${request.method} ${new URL(request.url).pathname}`);
  });
  let likedSongs: string[] = [];
  server.use(
    http.get(api('/song'), () => HttpResponse.json({ songs: [makeSong('a')], totalSongs: 1 })),
    http.get(api('/users/profile'), () => HttpResponse.json(makeProfile())),
    http.put(api('/users/like-songs/a'), () => {
      likedSongs = likedSongs.length ? [] : ['a'];
      return HttpResponse.json({ likedSongs, message: 'ok' });
    }),
  );
  const { user } = renderApp('/songs/a', { token: 'token' });
  const like = await screen.findByRole('button', { name: 'Like Song a' });
  await screen.findByRole('button', { name: 'Account menu' });
  calls.length = 0;

  await user.click(like);
  expect(await screen.findByText('1 like')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Unlike Song a' }));
  expect(await screen.findByText('0 likes')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Like Song a' })).toBeEnabled();

  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(calls).toEqual(['PUT /api/users/like-songs/a', 'PUT /api/users/like-songs/a']);
  server.events.removeAllListeners();
});

it('says so when the server keeps a song that was unliked', async () => {
  server.use(
    http.get(api('/song'), () => HttpResponse.json({ songs: [makeSong('a')], totalSongs: 1 })),
    http.get(api('/users/profile'), () =>
      HttpResponse.json(makeProfile({ likedSongs: [{ _id: 'a' }] })),
    ),
    http.put(api('/users/like-songs/a'), () =>
      HttpResponse.json({ likedSongs: ['a'], message: 'Song removed from the liked songs!' }),
    ),
  );
  const { user } = renderApp('/songs', { token: 'token' });
  await user.click(await screen.findByRole('button', { name: 'Unlike Song a' }));
  expect(await screen.findByText(/didn't remove "Song a"/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Unlike Song a' })).toBeEnabled();
});

it('asks guests to log in before liking', async () => {
  server.use(
    http.get(api('/song'), () => HttpResponse.json({ songs: [makeSong('a')], totalSongs: 1 })),
  );
  const { user, router } = renderApp('/songs');
  await user.click(await screen.findByRole('button', { name: 'Like Song a' }));
  await waitFor(() => expect(router.state.location.pathname).toBe('/login'));
});
