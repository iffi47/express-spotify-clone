# API integration reference

Written from the backend source and checked by calling a running copy with a test database. Paths
are relative to `/api`.

## Endpoints

Auth: **public**, **user** (Bearer token) or **admin** (Bearer token of a user with `isAdmin`).

| Method and path                          | Auth   | Request                                                                                                                    | Response                                              |
| ---------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| POST `/users/register`                   | public | `name, email, password`                                                                                                    | User fields, **no token**                             |
| POST `/users/login`                      | public | `email, password`                                                                                                          | `_id, email, isAdmin, profilePicture, token`          |
| GET `/users/profile`                     | user   |                                                                                                                            | User with liked songs and follows                     |
| PUT `/users/profile`                     | user   | Multipart: `name, email, password, profilePicture`                                                                         | User fields                                           |
| PUT `/users/like-songs/:songId`          | user   |                                                                                                                            | `likedSongs, message`                                 |
| PUT `/users/follow-artist/:artistId`     | user   |                                                                                                                            | `followedArtists, message`                            |
| PUT `/users/follow-playlist/:id`         | user   |                                                                                                                            | `followedPlaylists, message`                          |
| GET `/song`                              | public | `search, page, limit`                                                                                                      | `songs, page, pages, totalSongs`                      |
| GET `/song/top`, `/song/new-releases`    | public | `limit`                                                                                                                    | `songs`                                               |
| GET `/song/:id`                          | public |                                                                                                                            | Song. **Adds one play**                               |
| POST `/song`                             | admin  | Multipart: `title, artistId, duration, albumId, genre, isExplicit, featuredArtist` (JSON text), `audio`, `cover`           | `song`                                                |
| PUT `/song/:id`                          | admin  | `title, artist, album, genre, isExplicit, featuredArtist` (JSON text)                                                      | Song                                                  |
| DELETE `/song/:id`                       | admin  |                                                                                                                            | `message`                                             |
| GET `/artist`                            | public | `search, genre, page, limit`                                                                                               | `artists, page, pages, totalArtist`                   |
| GET `/artist/top`                        | public | `limit`                                                                                                                    | `artists, message`                                    |
| GET `/artist/:id`                        | public |                                                                                                                            | Artist without `isVerified`                           |
| GET `/artist/:id/top-songs`              | public | `limit`                                                                                                                    | `songs, message`                                      |
| POST `/artist`                           | admin  | Multipart: `name, bio, genres` (JSON text), `image`                                                                        | Artist                                                |
| PUT `/artist/:id`                        | admin  | Multipart: `name, bio, isVerified, image`                                                                                  | Artist                                                |
| DELETE `/artist/:id`                     | admin  |                                                                                                                            | `message`. **Also deletes their songs and albums**    |
| GET `/album`                             | public | `title, search` (descriptions only), `page, limit`                                                                         | `albums, page, pages, totalAlbums`                    |
| GET `/album/:id`                         | public |                                                                                                                            | Album without `isExplicit`                            |
| POST `/album`                            | admin  | Multipart: `title` (5 to 50 characters), `artistId, releaseDate, genre, description` (10 to 300), `isExplicit, coverImage` | Album                                                 |
| PUT `/album/:id`                         | admin  | Multipart: `title, artistId, releaseDate, description, isExplicit, coverImage`                                             | Album                                                 |
| DELETE `/album/:id`                      | admin  |                                                                                                                            | `message`                                             |
| GET `/playlist`                          | public | `search, page, limit`                                                                                                      | `playlists, page, pages, totalPlaylist` (public only) |
| GET `/playlist/featured`                 | public | `limit`                                                                                                                    | `playlists`                                           |
| GET `/playlist/user/me`                  | user   |                                                                                                                            | `playlists` you created or collaborate on             |
| GET `/playlist/:id`                      | public |                                                                                                                            | `playlist`, with songs as ids                         |
| POST `/playlist`                         | user   | Multipart: `name` (3 to 50 characters), `description` (10 to 100), `isPublic, coverImage`                                  | `playlist, message`                                   |
| PUT `/playlist/:id`                      | user   | Multipart: `name, description, isPublic, coverImage`                                                                       | Playlist                                              |
| DELETE `/playlist/:id`                   | user   |                                                                                                                            | `message`                                             |
| PUT `/playlist/:id/add-songs`            | user   | `songIds` (list)                                                                                                           | Playlist                                              |
| PUT `/playlist/:id/remove-songs/:songId` | user   |                                                                                                                            | `message`                                             |
| PUT `/playlist/:id/add-colaborator`      | user   | `userId`                                                                                                                   | `message`                                             |
| PUT `/playlist/:id/remove-colaborator`   | user   | `userId`                                                                                                                   | `message`                                             |

Uploads accept MP3, WAV, JPG and PNG up to 100 MB. A `limit` of 0 returns everything.

## Differences from the project brief

- Paths are singular: `/song`, not `/songs`. Songs are removed with `remove-songs`, and collaborator
  routes are spelled `colaborator`.
- Your own playlists are at `/playlist/user/me`. There is no `/playlist/user`.
- Registering returns no token, so the app logs in straight after.
- There is no endpoint for listing users, liking albums or refreshing a token, so the app has none
  of those features. Admins have no extra rights over playlists.

## Switched off until the backend is fixed

These would damage data, so the buttons are disabled. After fixing the backend, set
`VITE_BACKEND_FIXES_APPLIED=true` and restart the dev server or rebuild.

| Feature           | What the backend does                                                                                                | Where                                       |
| ----------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| Delete playlist   | `Playlist.deleteOne()` has no filter, so it deletes the first playlist in the database                               | `playlistController.js`, `deletePlaylist`   |
| Unfollow playlist | The `findIndex` callback returns nothing, so every request adds another follow. The `splice` below it also needs `1` | `userController.js`, `toggleFollowPlaylist` |

## Needs a corrected backend

Unlike uses the same `PUT /users/like-songs/:songId` as like. It needs `splice(songIndex, 1)` in
`toggleLikeSongs` (`userController.js`). With `splice(songIndex, -1)`, the like stays and the song's
like count drops on every press. The app then says that the server didn't remove it.

## Problems the app works around

| Backend behaviour                                                              | What the app does                                                                                     |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Every thrown error is a 500, because the global handler ignores the status set | Reads the cause from the message, and prefers a real status when there is one (`src/api/apiError.ts`) |
| Removing one playlist song or collaborator clears the whole list               | Reads the list first, then adds the rest back (`removeAndRestore.ts`)                                 |
| `GET /playlist/:id` refuses private playlists even to their owner              | Finds your own private playlists in `/playlist/user/me`                                               |
| `/album/songs/new`, `add-songs` and `remove-songs` never answer                | Sorts albums by release date, and sets a song's `album` through `PUT /song/:id`                       |
| Genre filters on songs and albums do not work                                  | Fetches the list and filters it in the browser                                                        |
| Artist top songs ignore the artist                                             | Fetches the full ranking and keeps that artist's songs                                                |
| Search text is run as a regular expression                                     | Escapes special characters                                                                            |

Two people removing songs from the same playlist at the same moment could still lose a change,
because the restore takes several requests. Fixing the backend removes that risk.

## Not possible yet

- **Lyrics:** the song model has no `lyrics` field, so the backend drops them. The song page shows
  lyrics if they ever arrive.
- **Replacing a song's audio or cover:** the update saves them to fields the model does not have.
- **Changing an artist's or album's genre:** the update ignores it.
- **Finding collaborators by name:** there is no user search, so people share their user ID from
  their profile page.
