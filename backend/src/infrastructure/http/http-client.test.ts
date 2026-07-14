import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchWithRetry } from './http-client';

beforeEach(() => {
  globalThis.fetch = vi.fn();
  vi.spyOn(globalThis, 'setTimeout').mockImplementation(((fn: () => void) => {
    fn();
    return 0;
  }) as any);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('fetchWithRetry', () => {
  it('should return response on success (200)', async () => {
    const response = new Response('ok', { status: 200 });
    vi.mocked(fetch).mockResolvedValue(response);

    const result = await fetchWithRetry('http://example.com');

    expect(result.status).toBe(200);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('should retry on 429', async () => {
    const response429 = new Response('too many', { status: 429 });
    const success = new Response('ok', { status: 200 });
    vi.mocked(fetch)
      .mockResolvedValueOnce(response429)
      .mockResolvedValueOnce(success);

    const result = await fetchWithRetry('http://example.com');

    expect(result.status).toBe(200);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('should retry on 500', async () => {
    const response500 = new Response('error', { status: 500 });
    const success = new Response('ok', { status: 200 });
    vi.mocked(fetch)
      .mockResolvedValueOnce(response500)
      .mockResolvedValueOnce(success);

    const result = await fetchWithRetry('http://example.com');

    expect(result.status).toBe(200);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('should use Retry-After header when present', async () => {
    const response429 = new Response('too many', {
      status: 429,
      headers: { 'Retry-After': '3' },
    });
    const success = new Response('ok', { status: 200 });
    vi.mocked(fetch)
      .mockResolvedValueOnce(response429)
      .mockResolvedValueOnce(success);

    const result = await fetchWithRetry('http://example.com');

    expect(result.status).toBe(200);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('should throw after exhausting retries', async () => {
    const response429 = new Response('too many', { status: 429 });
    vi.mocked(fetch).mockResolvedValue(response429);

    await expect(fetchWithRetry('http://example.com', undefined, 2)).rejects.toThrow();
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
