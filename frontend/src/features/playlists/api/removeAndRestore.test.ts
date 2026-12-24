import type { FetchArgs } from '@reduxjs/toolkit/query';
import type { ApiError } from '@/api/apiError';
import { removeAndRestore } from './removeAndRestore';

const PLAYLIST = 'p1';

/** A tiny backend. `isFixed` decides whether removal behaves. */
const createBackend = (initial: string[], { isFixed = false, failAdds = 0 } = {}) => {
  let songs = [...initial];
  let failures = failAdds;
  const writes: string[] = [];
  const request = async (
    args: string | FetchArgs,
  ): Promise<{ data?: unknown; error?: ApiError }> => {
    if (typeof args === 'string') {
      return { data: { playlists: [{ _id: PLAYLIST, songs: [...songs], collaborators: [] }] } };
    }
    writes.push(args.url);
    if (args.url === 'remove') {
      songs = isFixed ? songs.filter((id) => id !== 'b') : [];
      return { data: {} };
    }
    if (failures > 0) {
      failures -= 1;
      return { error: { kind: 'network', message: 'Offline' } };
    }
    songs.push(...(args.body as string[]));
    return { data: {} };
  };
  return { request, writes, getSongs: () => songs };
};

const run = (backend: ReturnType<typeof createBackend>) =>
  removeAndRestore({
    request: backend.request,
    playlistId: PLAYLIST,
    list: 'songs',
    memberId: 'b',
    remove: { url: 'remove', method: 'PUT' },
    restore: (ids) => [{ url: 'add', method: 'PUT', body: ids }],
  });

it('puts back the songs the backend wrongly cleared, in order', async () => {
  const backend = createBackend(['a', 'b', 'c']);
  expect(await run(backend)).toEqual({ data: null });
  expect(backend.getSongs()).toEqual(['a', 'c']);
});

it('adds nothing back once the backend is fixed', async () => {
  const backend = createBackend(['a', 'b', 'c'], { isFixed: true });
  await run(backend);
  expect(backend.writes).toEqual(['remove']);
});

it('retries a failed restore once', async () => {
  const backend = createBackend(['a', 'b'], { failAdds: 1 });
  expect(await run(backend)).toEqual({ data: null });
  expect(backend.getSongs()).toEqual(['a']);
});

it('says so when the songs cannot be restored', async () => {
  const backend = createBackend(['a', 'b'], { failAdds: 2 });
  expect(await run(backend)).toMatchObject({
    error: { message: expect.stringContaining("couldn't all be restored") },
  });
});
