import type {
  TournamentListResponse,
  WebsiteRegistrationInput,
  WebsiteRegistrationResponse,
} from './types';

const apiBaseUrl = (
  import.meta.env.MODE === 'development'
    ? import.meta.env.VITE_API_BASE_URL_DEVELOPMENT
    : import.meta.env.VITE_API_BASE_URL_PRODUCTION
).replace(/\/$/, '');

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const headers = new Headers(options?.headers);
  if (options?.body) headers.set('Content-Type', 'application/json');

  const response = await fetch(`${apiBaseUrl}/api/site${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error || 'The request could not be completed. Please try again.');
  }

  return response.json() as Promise<T>;
}

export function getTournaments(signal?: AbortSignal) {
  return request<TournamentListResponse>('/tournaments', { signal });
}

export function registerForTournament(input: WebsiteRegistrationInput) {
  return request<WebsiteRegistrationResponse>('/registrations', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
