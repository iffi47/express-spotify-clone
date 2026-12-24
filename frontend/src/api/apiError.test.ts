import { toApiError } from './apiError';

const backendError = (message: string, status = 500) =>
  toApiError({ status, data: { message, status: 'error' } });

it.each([
  ['Not Authorized user!', 'unauthorized'],
  ['A Bearer token is required in the Authorization header.', 'unauthorized'],
  ['User is not authorized for admin tasks!', 'forbidden'],
  ['Not Authorized to modify this playlist', 'forbidden'],
  ['This playlist is private', 'forbidden'],
  ['Playlist not found!', 'notFound'],
  ['Cast to ObjectId failed for value "x"', 'notFound'],
  ['User already exists!', 'server'],
])('reads the cause of a 500 from its message: %s', (message, kind) => {
  expect(backendError(message)).toEqual({ kind, message });
});

it('trusts a real status code', () => {
  expect(backendError('Nope', 401).kind).toBe('unauthorized');
  expect(backendError('Nope', 403).kind).toBe('forbidden');
  expect(backendError('Nope', 404).kind).toBe('notFound');
});

it('reports an unreachable server', () => {
  expect(toApiError({ status: 'FETCH_ERROR', error: 'failed' }).kind).toBe('network');
  expect(toApiError({ status: 500, data: null }).kind).toBe('network');
});
