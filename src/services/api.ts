async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body) headers.set('Content-Type', 'application/json');
  const res = await fetch('/api' + path, { ...options, headers });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error || 'Service unavailable. Please try again later.');
  return data as T;
}

export type Attribution = { source: string; medium: string; campaign: string; referrer: string };
export type LaunchReport = {
  rows: (Attribution & { views: number; signups: number })[];
  emails: (Attribution & { email: string; created_at: string })[];
};

// Keep the same provider on Render's default URL and custom domains.
const provider = import.meta.env.VITE_WAITLIST_PROVIDER ||
  (import.meta.env.DEV && !import.meta.env.VITE_GOOGLE_SCRIPT_URL ? 'node' : 'sheets');
// Public submission endpoint only. No spreadsheet ID or editor access is needed.
const sheetUrl = import.meta.env.VITE_GOOGLE_SCRIPT_URL?.trim() ||
  'https://script.google.com/macros/s/AKfycby6uHGptKwlSgSaXc7CtU9NS13Rjk3w5sGQCUOCl2smpougEdcwHcWZowWJsgjVKClN/exec';
export const staticWaitlist = provider !== 'node';

async function join(data: Attribution & { email: string; website: string }) {
  if (provider === 'sheets') {
    if (!sheetUrl || !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(sheetUrl)) {
      throw new Error('The waitlist is temporarily unavailable. Please try again later.');
    }
    const response = await fetch(sheetUrl, {
      method: 'POST',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      body: new URLSearchParams({...data}),
      signal: AbortSignal.timeout(30000),
    });
    const result = response.ok && await response.json().catch(() => null);
    if (result?.ok !== true) throw new Error('We could not confirm your signup. Please try again.');
    return;
  }
  if (provider === 'node') {
    const result = await request<{ok: boolean}>('/launch/waitlist', { method: 'POST', body: JSON.stringify(data) });
    if (result.ok !== true) throw new Error('We could not confirm your signup. Please try again.');
    return;
  }
  if (provider !== 'netlify') throw new Error('The waitlist is temporarily unavailable.');
  const response = await fetch('/', {
    method: 'POST',
    body: new URLSearchParams({
      'form-name': 'waitlist',
      ...data,
      email: data.email.trim().toLowerCase(),
    }),
  });
  if (!response.ok) throw new Error('Unable to join the waitlist. Please try again.');
}

export const api = {
  launch: {
    view: (data: Attribution) => staticWaitlist ? Promise.resolve() :
      request('/launch/view', { method: 'POST', body: JSON.stringify(data), keepalive: true }),
    join,
    report: (days: string, page: number, password?: string) => request<LaunchReport>(
      '/launch/report' + '?days=' + days + '&page=' + page,
      password ? { headers: { Authorization: 'Bearer ' + password }, cache: 'no-store' } : {}
    )
  },
};
