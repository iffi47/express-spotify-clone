import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { API_BASE_URL } from '@/constants/config';

export const api = (path: string) => `${API_BASE_URL}${path}`;

/** The backend answers 500 for every thrown error, whatever the cause. */
export const backendError = (message: string) =>
  HttpResponse.json({ message, status: 'error' }, { status: 500 });

/** An empty catalogue and no session. Tests override what they need. */
export const server = setupServer(
  http.get(api('/song'), () => HttpResponse.json({ songs: [], totalSongs: 0 })),
  http.get(api('/song/top'), () => HttpResponse.json({ songs: [] })),
  http.get(api('/song/new-releases'), () => HttpResponse.json({ songs: [] })),
  http.get(api('/artist'), () => HttpResponse.json({ artists: [], totalArtist: 0 })),
  http.get(api('/artist/top'), () => backendError('Data not found!')),
  http.get(api('/album'), () => HttpResponse.json({ albums: [], totalAlbums: 0 })),
  http.get(api('/playlist'), () => HttpResponse.json({ playlists: [], totalPlaylist: 0 })),
  http.get(api('/playlist/featured'), () => HttpResponse.json({ playlists: [] })),
  http.get(api('/playlist/user/me'), () => HttpResponse.json({ playlists: [] })),
  http.get(api('/users/profile'), () => backendError('Not Authorized user!')),
);
