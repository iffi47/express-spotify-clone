import type { FetchArgs } from '@reduxjs/toolkit/query';
import type { ApiError } from '@/api/apiError';
import type { OwnPlaylist } from '../playlists.types';

type RequestResult = { data?: unknown; error?: ApiError };
type Request = (args: string | FetchArgs) => RequestResult | PromiseLike<RequestResult>;

interface Options {
  request: Request;
  playlistId: string;
  list: 'songs' | 'collaborators';
  memberId: string;
  remove: FetchArgs;
  restore: (ids: string[]) => FetchArgs[];
}

const NOT_FOUND: ApiError = { kind: 'notFound', message: 'Playlist not found.' };

/**
 * Removing one song or collaborator makes the current backend empty the whole
 * list. This reads the list first, removes the item, and puts back whatever
 * else disappeared. Once the backend is fixed nothing is missing, so the
 * restore step makes no requests.
 */
export const removeAndRestore = async ({
  request,
  playlistId,
  list,
  memberId,
  remove,
  restore,
}: Options): Promise<{ data: null } | { error: ApiError }> => {
  const readMembers = async () => {
    const { data, error } = await request('/playlist/user/me');
    if (error) return { error };
    const { playlists } = data as { playlists: OwnPlaylist[] };
    const playlist = playlists.find(({ _id }) => _id === playlistId);
    return playlist ? { members: playlist[list] } : { error: NOT_FOUND };
  };

  const before = await readMembers();
  if (before.error) return { error: before.error };

  const removal = await request(remove);
  if (removal.error) return { error: removal.error };

  // If this read fails, assume everything was lost: adding back is harmless.
  const after = await readMembers();
  const missing = before.members.filter((id) => id !== memberId && !after.members?.includes(id));
  if (missing.length === 0) return { data: null };

  for (const step of restore(missing)) {
    const attempt = await request(step);
    const { error } = attempt.error ? await request(step) : attempt;
    if (error) {
      return {
        error: {
          ...error,
          message: `The server cleared this playlist's ${list} and they couldn't all be restored. Add the missing ones again.`,
        },
      };
    }
  }
  return { data: null };
};
