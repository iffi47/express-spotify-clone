import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { server } from './server';

// jsdom has no media playback, so play and pause only record the calls.
Object.defineProperties(HTMLMediaElement.prototype, {
  play: { configurable: true, writable: true, value: vi.fn(() => Promise.resolve()) },
  pause: { configurable: true, writable: true, value: vi.fn() },
  load: { configurable: true, writable: true, value: vi.fn() },
});
// The first render of a route also has to import its code.
configure({ asyncUtilTimeout: 5000 });
window.scrollTo = vi.fn();

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
  localStorage.clear();
  vi.clearAllMocks();
});
afterAll(() => server.close());
