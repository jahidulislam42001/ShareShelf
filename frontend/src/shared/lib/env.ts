export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  /** Hash URLs let the static preview build run from a single file. */
  hashRouting: import.meta.env.VITE_HASH_ROUTING === 'true',
};
