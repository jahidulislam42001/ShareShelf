export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  /** True while the simulated backend answers. No real money or email is involved then. */
  useMocks: import.meta.env.VITE_USE_MOCKS === 'true',
  /** Hash URLs let the static preview build run from a single file. */
  hashRouting: import.meta.env.VITE_HASH_ROUTING === 'true',
};
