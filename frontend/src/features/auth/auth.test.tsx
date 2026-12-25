import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { makeProfile } from '@/test/fixtures';
import { renderApp } from '@/test/render';
import { api, backendError, server } from '@/test/server';

const loginResponse = {
  _id: 'user-1',
  email: 'sana@example.com',
  isAdmin: false,
  profilePicture: '',
  token: 'new-token',
};

const useProfile = (profile = makeProfile()) =>
  server.use(
    http.get(api('/users/profile'), ({ request }) =>
      request.headers.get('Authorization')?.startsWith('Bearer ')
        ? HttpResponse.json(profile)
        : backendError('A Bearer token is required in the Authorization header.'),
    ),
  );

describe('logging in', () => {
  it('starts a session and returns to the page that asked for it', async () => {
    useProfile();
    server.use(http.post(api('/users/login'), () => HttpResponse.json(loginResponse)));
    const { user, router } = renderApp('/library');

    await user.type(await screen.findByLabelText('Email'), 'sana@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret1');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('heading', { name: 'Your library' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/library');
    expect(localStorage.getItem('spindle.token')).toBe('new-token');
  });

  it('shows the reason when it fails', async () => {
    server.use(http.post(api('/users/login'), () => backendError('Invalid email and password!')));
    const { user } = renderApp('/login');
    await user.type(await screen.findByLabelText('Email'), 'sana@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByText('Invalid email and password!')).toBeInTheDocument();
  });
});

describe('registering', () => {
  it('checks the form before sending anything', async () => {
    const { user } = renderApp('/register');
    await user.type(await screen.findByLabelText('Email'), 'nope');
    await user.type(screen.getByLabelText('Password'), '123');
    await user.type(screen.getByLabelText('Repeat password'), '1234');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText('Enter your name.')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Use at least 6 characters.')).toBeInTheDocument();
  });

  it('logs in straight after, because registering returns no token', async () => {
    useProfile();
    const register = vi.fn();
    server.use(
      http.post(api('/users/register'), async ({ request }) => {
        register(await request.json());
        return HttpResponse.json({ _id: 'user-1' }, { status: 201 });
      }),
      http.post(api('/users/login'), () => HttpResponse.json(loginResponse)),
    );
    const { user, store } = renderApp('/register');
    await user.type(await screen.findByLabelText('Name'), 'Sana');
    await user.type(screen.getByLabelText('Email'), 'sana@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret1');
    await user.type(screen.getByLabelText('Repeat password'), 'secret1');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => expect(store.getState().auth.token).toBe('new-token'));
    expect(register).toHaveBeenCalledWith({
      name: 'Sana',
      email: 'sana@example.com',
      password: 'secret1',
    });
  });
});

describe('route guards', () => {
  it('sends guests to log in', async () => {
    const { router } = renderApp('/profile');
    await screen.findByRole('heading', { name: 'Log in' });
    expect(router.state.location.pathname).toBe('/login');
  });

  it('keeps logged-in users off the login page', async () => {
    useProfile();
    const { router } = renderApp('/login', { token: 'token' });
    await waitFor(() => expect(router.state.location.pathname).toBe('/'));
  });

  it('blocks people who are not admins', async () => {
    useProfile();
    renderApp('/admin/songs', { token: 'token' });
    expect(await screen.findByText('Admins only')).toBeInTheDocument();
  });

  it('lets admins in', async () => {
    useProfile(makeProfile({ isAdmin: true }));
    renderApp('/admin/songs', { token: 'token' });
    expect(await screen.findByRole('button', { name: 'Upload song' })).toBeInTheDocument();
  });

  it('ends the session when the backend rejects the token', async () => {
    localStorage.setItem('spindle.token', 'expired');
    const { store } = renderApp('/profile', { token: 'expired' });
    await screen.findByRole('heading', { name: 'Log in' });
    expect(store.getState().auth.token).toBeNull();
    expect(localStorage.getItem('spindle.token')).toBeNull();
  });

  it('shows a page for unknown addresses', async () => {
    renderApp('/nowhere');
    expect(await screen.findByText('Page not found')).toBeInTheDocument();
  });
});
