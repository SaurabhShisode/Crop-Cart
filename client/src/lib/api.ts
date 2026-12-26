import { readSession } from './storage';

export const API_URL: string = import.meta.env.VITE_API_URL || 'https://crop-cart-backend.onrender.com';

export class ApiError extends Error {
  readonly status: number;
  readonly details: Record<string, unknown>;
  constructor(status: number, message: string, details: Record<string, unknown> = {}) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

/** The message to show for anything that can go wrong while talking to the server. */
export const messageOf = (error: unknown, fallback = 'Something went wrong. Please try again.') =>
  error instanceof ApiError ? error.message : fallback;

let onSignedOut = () => {};
/** Called when the server no longer accepts the saved login. */
export const whenSignedOut = (callback: () => void) => {
  onSignedOut = callback;
};

export async function api<T>(path: string, options: { method?: string; body?: unknown; signal?: AbortSignal } = {}): Promise<T> {
  const token = readSession()?.token;
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method: options.method ?? (options.body === undefined ? 'GET' : 'POST'),
      headers: {
        ...(options.body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
    });
  } catch (error) {
    if ((error as Error).name === 'AbortError') throw error;
    throw new ApiError(0, 'The server could not be reached. Check your connection and try again.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && token) onSignedOut();
    throw new ApiError(response.status, data?.message || data?.error || 'Something went wrong. Please try again.', data ?? {});
  }
  return data as T;
}
