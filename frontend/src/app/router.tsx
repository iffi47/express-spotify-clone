import type { ComponentType } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorBoundaryPage } from '@/components/feedback/ErrorBoundaryPage';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { paths } from '@/constants/paths';
import { GuestOnly, RequireAdmin, RequireAuth } from '@/features/auth/components/RouteGuards';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { MainLayout } from '@/layouts/MainLayout';
import { RootLayout } from '@/layouts/RootLayout';

type PageModule = Promise<{ default: ComponentType }>;
type Guard = typeof RequireAuth;

/** Loads a page's code only when its route is first visited. */
const page = (path: string, load: () => PageModule, Guard?: Guard): RouteObject => ({
  path,
  lazy: async () => {
    const { default: Page } = await load();
    return {
      Component: Guard
        ? () => (
            <Guard>
              <Page />
            </Guard>
          )
        : Page,
    };
  },
});

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    HydrateFallback: LoadingSpinner,
    errorElement: <ErrorBoundaryPage />,
    children: [
      {
        element: <MainLayout />,
        children: [
          {
            // Keeps the navigation on screen when a single page fails.
            errorElement: <ErrorBoundaryPage />,
            children: [
              page(paths.home, () => import('@/features/home/pages/HomePage')),
              page(paths.search, () => import('@/features/search/pages/SearchPage')),
              page(paths.songs, () => import('@/features/songs/pages/SongsPage')),
              page(paths.song(':songId'), () => import('@/features/songs/pages/SongPage')),
              page(paths.artists, () => import('@/features/artists/pages/ArtistsPage')),
              page(paths.artist(':artistId'), () => import('@/features/artists/pages/ArtistPage')),
              page(paths.albums, () => import('@/features/albums/pages/AlbumsPage')),
              page(paths.album(':albumId'), () => import('@/features/albums/pages/AlbumPage')),
              page(paths.playlists, () => import('@/features/playlists/pages/PlaylistsPage')),
              page(
                paths.playlist(':playlistId'),
                () => import('@/features/playlists/pages/PlaylistPage'),
              ),
              page(
                paths.library,
                () => import('@/features/library/pages/LibraryPage'),
                RequireAuth,
              ),
              page(
                paths.likedSongs,
                () => import('@/features/library/pages/LikedSongsPage'),
                RequireAuth,
              ),
              page(
                paths.profile,
                () => import('@/features/profile/pages/ProfilePage'),
                RequireAuth,
              ),
              {
                path: '*',
                element: (
                  <EmptyState
                    title="Page not found"
                    hint="The address may be wrong, or the page may have moved."
                  />
                ),
              },
            ],
          },
        ],
      },
      {
        element: <AuthLayout />,
        children: [
          page(paths.login, () => import('@/features/auth/pages/LoginPage'), GuestOnly),
          page(paths.register, () => import('@/features/auth/pages/RegisterPage'), GuestOnly),
        ],
      },
      {
        element: (
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        ),
        errorElement: <ErrorBoundaryPage />,
        children: [
          page(paths.admin, () => import('@/features/admin/pages/AdminOverviewPage')),
          page(paths.adminSongs, () => import('@/features/admin/pages/AdminSongsPage')),
          page(paths.adminArtists, () => import('@/features/admin/pages/AdminArtistsPage')),
          page(paths.adminAlbums, () => import('@/features/admin/pages/AdminAlbumsPage')),
        ],
      },
    ],
  },
];

export const createAppRouter = () => createBrowserRouter(routes);
