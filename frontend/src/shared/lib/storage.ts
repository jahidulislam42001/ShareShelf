/** Web storage that never throws: private windows and sandboxed frames can refuse access. */
type Kind = 'local' | 'session';
const area = (kind: Kind) => (kind === 'local' ? window.localStorage : window.sessionStorage);

export const storage = {
  get(kind: Kind, key: string): string | null {
    try {
      return area(kind).getItem(key);
    } catch {
      return null;
    }
  },
  set(kind: Kind, key: string, value: string): void {
    try {
      area(kind).setItem(key, value);
    } catch {
      /* Storage is unavailable or full: carry on without persistence. */
    }
  },
  remove(kind: Kind, key: string): void {
    try {
      area(kind).removeItem(key);
    } catch {
      /* Nothing to clean up. */
    }
  },
};
