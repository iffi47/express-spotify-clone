import { act, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { makeSong } from '@/test/fixtures';
import { renderApp } from '@/test/render';
import { api, backendError, server } from '@/test/server';
import { audioEngine } from '../audioEngine';

const songs = [makeSong('a'), makeSong('b')];
const plays: string[] = [];

beforeEach(() => {
  plays.length = 0;
  server.use(
    http.get(api('/song'), () => HttpResponse.json({ songs, totalSongs: songs.length })),
    http.get(api('/song/:id'), ({ params }) => {
      plays.push(String(params.id));
      return HttpResponse.json(songs.find((song) => song._id === params.id));
    }),
  );
});

const startFirstSong = async () => {
  const load = vi.spyOn(audioEngine, 'load');
  const app = renderApp('/songs');
  await app.user.click(await screen.findByRole('button', { name: 'Play Song a' }));
  const player = within(await screen.findByRole('region', { name: 'Music player' }));
  await player.findByRole('button', { name: 'Pause Song a' });
  return { ...app, player, load };
};

it('loads the audio from the backend and plays it', async () => {
  const { load } = await startFirstSong();
  expect(load).toHaveBeenLastCalledWith(songs[0]!.audioUrl);
  await waitFor(() => expect(HTMLMediaElement.prototype.play).toHaveBeenCalled());
  expect(plays).toEqual(['a']);
});

it('pauses, skips and stays on screen across pages', async () => {
  const { user, player, router, load } = await startFirstSong();

  await user.click(player.getByRole('button', { name: 'Pause Song a' }));
  expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
  expect(player.getByRole('button', { name: 'Play Song a' })).toBeInTheDocument();

  await user.click(player.getByRole('button', { name: 'Next song' }));
  await player.findByRole('button', { name: 'Pause Song b' });
  expect(load).toHaveBeenLastCalledWith(songs[1]!.audioUrl);
  expect(player.getByRole('button', { name: 'Next song' })).toBeDisabled();

  await act(() => router.navigate('/artists'));
  await screen.findByRole('heading', { name: 'Artists' });
  expect(player.getByText('Song b')).toBeInTheDocument();
});

it('mutes, and lists the queue', async () => {
  const { user, player, store } = await startFirstSong();
  await user.click(player.getByRole('button', { name: 'Mute' }));
  expect(store.getState().player.isMuted).toBe(true);

  await user.click(player.getByRole('button', { name: 'Open queue' }));
  await user.click(await screen.findByRole('button', { name: 'Remove Song b from the queue' }));
  expect(store.getState().player.queue).toHaveLength(1);
});

it('shows why a song would not play', async () => {
  server.use(http.get(api('/song/:id'), () => backendError('Song not found')));
  const { user } = renderApp('/songs');
  await user.click(await screen.findByRole('button', { name: 'Play Song a' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Song not found');
});
