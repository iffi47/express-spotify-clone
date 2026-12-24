import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { theme } from '@/theme';
import type { AppStore } from '../store';

interface AppProvidersProps {
  store: AppStore;
  children: ReactNode;
}

export const AppProviders = ({ store, children }: AppProvidersProps) => (
  <Provider store={store}>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  </Provider>
);
