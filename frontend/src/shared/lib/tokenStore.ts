import { storage } from './storage';

const KEY = 'shareshelf.token';
let memoryToken: string | null = null;

/** "Remember me" keeps the token in localStorage; otherwise it ends with the browser tab. */
export const tokenStore = {
  get(): string | null {
    return memoryToken ?? (memoryToken = storage.get('session', KEY) ?? storage.get('local', KEY));
  },
  set(token: string, remember: boolean): void {
    this.clear();
    memoryToken = token;
    storage.set(remember ? 'local' : 'session', KEY, token);
  },
  clear(): void {
    memoryToken = null;
    storage.remove('local', KEY);
    storage.remove('session', KEY);
  },
};
