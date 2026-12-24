const KEY = 'spindle.token';

/** See "Token storage" in the README for the trade-offs of localStorage. */
export const tokenStorage = {
  load: () => localStorage.getItem(KEY),
  save: (token: string) => localStorage.setItem(KEY, token),
  clear: () => localStorage.removeItem(KEY),
};
