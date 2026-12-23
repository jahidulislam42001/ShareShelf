import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { installMocks, resetDatabase } from '@/mocks';
import { tokenStore } from '@/shared/lib/tokenStore';

// Browser features that jsdom does not implement.
HTMLDialogElement.prototype.showModal = function showModal() { this.open = true; };
HTMLDialogElement.prototype.close = function close() { this.open = false; };
window.scrollTo = () => undefined;
window.matchMedia = (query: string) => ({
  matches: false, media: query, onchange: null, addEventListener: () => undefined, removeEventListener: () => undefined,
  addListener: () => undefined, removeListener: () => undefined, dispatchEvent: () => false,
});
window.IntersectionObserver = class implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = '';
  readonly scrollMargin = '';
  readonly thresholds = [];
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return []; }
};
URL.createObjectURL = () => 'blob:preview';
URL.revokeObjectURL = () => undefined;

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  tokenStore.clear();
  resetDatabase();
  installMocks({ latency: 0 });
});
afterEach(cleanup);
