import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { useTheme } from './useTheme';

const root = document.documentElement;
afterEach(() => { root.classList.remove('dark'); localStorage.removeItem('shareshelf.theme'); });

it('switches the page between light and dark and remembers the choice', () => {
  const { result } = renderHook(() => useTheme());
  act(() => result.current.toggle());
  expect(result.current.dark).toBe(true);
  expect(root).toHaveClass('dark');
  expect(localStorage.getItem('shareshelf.theme')).toBe('dark');
  act(() => result.current.toggle());
  expect(root).not.toHaveClass('dark');
  expect(localStorage.getItem('shareshelf.theme')).toBe('light');
});

it('follows a choice made in another tab', () => {
  const { result } = renderHook(() => useTheme());
  act(() => { window.dispatchEvent(new StorageEvent('storage', { key: 'shareshelf.theme', newValue: 'dark' })); });
  expect(result.current.dark).toBe(true);
});
