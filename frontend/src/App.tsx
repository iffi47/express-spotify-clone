import { RouterProvider } from 'react-router/dom';
import { AppProviders } from '@/app/providers/AppProviders';
import { createAppRouter } from '@/app/router';
import { createStore } from '@/app/store';

const store = createStore();
const router = createAppRouter();

export const App = () => (
  <AppProviders store={store}>
    <RouterProvider router={router} />
  </AppProviders>
);
