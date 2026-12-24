export const APP_NAME = 'Spindle';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * The current backend corrupts data on playlist delete, song unlike and
 * playlist unfollow. Those controls stay disabled until this flag is on.
 */
export const BACKEND_FIXES_APPLIED = import.meta.env.VITE_BACKEND_FIXES_APPLIED === 'true';

export const PAGE_SIZE = 12;
export const TABLE_PAGE_SIZE = 10;
export const SHELF_SIZE = 6;

/** MongoDB treats a limit of 0 as "no limit", which the list endpoints pass through. */
export const NO_LIMIT = 0;
