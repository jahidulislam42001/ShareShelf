import { AxiosError, AxiosHeaders } from 'axios';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { installMocks } from '@/mocks';
import { renderApp } from '@/test/utils';
import { apiClient, http, toApiError } from './apiClient';

describe('API errors', () => {
  it('keeps the server’s code, message and field errors', async () => {
    apiClient.defaults.adapter = (config) => Promise.reject(new AxiosError('no', '422', config, null, {
      status: 422, statusText: '', headers: new AxiosHeaders(), config, data: { status: 422, code: 'VALIDATION_FAILED', message: 'Check the form.', fieldErrors: [{ field: 'title', message: 'Too short.' }] },
    }));
    await expect(http.post('/items', {})).rejects.toMatchObject({ status: 422, code: 'VALIDATION_FAILED', message: 'Check the form.', fieldErrors: [{ field: 'title', message: 'Too short.' }] });
  });

  it('describes a lost connection in plain words', () => {
    expect(toApiError(new AxiosError('Network Error', 'ERR_NETWORK'))).toMatchObject({ code: 'NETWORK', message: expect.stringContaining('Check your connection') as string });
  });

  it('shows an error with a retry that recovers', async () => {
    let calls = 0;
    // 400 is not retried automatically, so the error state appears at once.
    apiClient.defaults.adapter = (config) => {
      if (config.url === '/items' || config.url?.startsWith('/search')) calls++;
      return Promise.reject(new AxiosError('no', '400', config, null, { status: 400, statusText: '', headers: new AxiosHeaders(), config, data: { message: 'The search is not available.' } }));
    };
    const { user } = renderApp('/browse');
    expect(await screen.findByText('The search is not available.')).toBeVisible();
    expect(calls).toBeGreaterThan(0);
    installMocks({ latency: 0 });
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText(/^\d+ items$/)).toBeVisible();
  });
});
