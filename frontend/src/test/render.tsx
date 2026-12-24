import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { AppProviders } from '@/app/providers/AppProviders';
import { routes } from '@/app/router';
import { createStore } from '@/app/store';

/** Renders the whole app at a path, with the real routes, guards and store. */
export const renderApp = (path: string, { token = null }: { token?: string | null } = {}) => {
  const store = createStore({ auth: { token } });
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <AppProviders store={store}>
      <RouterProvider router={router} />
    </AppProviders>,
  );
  return { store, user: userEvent.setup(), router };
};
