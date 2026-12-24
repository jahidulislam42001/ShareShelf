import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { useTheme } from './useTheme';

const root = document.documentElement;
const KEY = 'shareshelf.theme';
afterEach(() => { root.classList.remove('dark'); localStorage.removeItem(KEY); });

it('switches the page between light and dark and remembers the choice', () => {
  const { result } = renderHook(() => useTheme());
  act(() => result.current.choose('dark'));
  expect(result.current.choice).toBe('dark');
  expect(root).toHaveClass('dark');
  expect(localStorage.getItem(KEY)).toBe('dark');
  act(() => result.current.choose('light'));
  expect(root).not.toHaveClass('dark');
  expect(localStorage.getItem(KEY)).toBe('light');
});

it('goes back to following the device', () => {
  const { result } = renderHook(() => useTheme());
  act(() => result.current.choose('dark'));
  act(() => result.current.choose('system'));
  expect(result.current.choice).toBe('system');
  expect(localStorage.getItem(KEY)).toBeNull();
});

it('follows a choice made in another tab', () => {
  const { result } = renderHook(() => useTheme());
  localStorage.setItem(KEY, 'dark');
  act(() => { window.dispatchEvent(new StorageEvent('storage', { key: KEY, newValue: 'dark' })); });
  expect(result.current.choice).toBe('dark');
  expect(root).toHaveClass('dark');
});
