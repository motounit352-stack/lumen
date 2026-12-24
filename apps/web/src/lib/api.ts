
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || 'https://lumen-1-xmll.onrender.com/api/v1';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function readCookie(name: string): string | undefined {
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=')[1] ?? '') : undefined;
}

async function ensureCsrfToken(): Promise<string | undefined> {
  const existing = readCookie('lumen_csrf_token');
  if (existing) return existing;

  try {
    const res = await fetch(`${API_BASE_URL}/auth/csrf`, {
      method: 'GET',
      credentials: 'include',
    });
    if (res.ok) {
      const json = (await res.json()) as { data?: { csrfToken?: string } };
      return json.data?.csrfToken ?? readCookie('lumen_csrf_token');
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const method = (options.method ?? 'GET').toUpperCase();
  const headers = new Headers(options.headers);

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrfToken = await ensureCsrfToken();
    if (csrfToken) {
      headers.set('X-CSRF-Token', csrfToken);
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      method,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiClientError(
      0,
      'NETWORK_ERROR',
      'Unable to reach the Lumen AI backend server. Ensure the API server is running.',
    );
  }

  const json = (await response.json().catch(() => null)) as {
    success?: boolean;
    message?: string;
    data?: T;
    error?: { code?: string; message?: string; details?: unknown };
  } | null;

  if (!response.ok || !json?.success) {
    throw new ApiClientError(
      response.status,
      json?.error?.code ?? 'REQUEST_FAILED',
      json?.error?.message ?? 'Request failed',
      json?.error?.details,
    );
  }

  return json.data as T;
}
