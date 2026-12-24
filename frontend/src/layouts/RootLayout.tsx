import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import { Outlet, ScrollRestoration, useNavigation } from 'react-router';
import { NavigationBar } from '@/components/navigation/NavigationBar/NavigationBar';
import { mobileItems } from '@/components/navigation/navItems';
import { NotificationHost } from '@/features/notifications/NotificationHost';
import { MusicPlayer } from '@/features/player/components/MusicPlayer';

/** Wraps every page. The player sits here so route changes never unmount it. */
export const RootLayout = () => {
  const isNavigating = useNavigation().state !== 'idle';
  return (
    <Box sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      {isNavigating && (
        <LinearProgress
          aria-label="Loading page"
          sx={{ position: 'fixed', insetInline: 0, top: 0, zIndex: 'tooltip', height: 3 }}
        />
      )}
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        <Outlet />
      </Box>
      <Box sx={{ position: 'sticky', bottom: 0, zIndex: 'appBar' }}>
        <MusicPlayer />
        <NavigationBar items={mobileItems} />
      </Box>
      <NotificationHost />
      <ScrollRestoration />
    </Box>
  );
};
