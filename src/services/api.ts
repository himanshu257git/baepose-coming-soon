async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body) headers.set('Content-Type', 'application/json');
  const res = await fetch('/api' + path, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data as T;
}

export type Attribution = { source: string; medium: string; campaign: string; referrer: string };
export type LaunchReport = {
  rows: (Attribution & { views: number; signups: number })[];
  emails: (Attribution & { email: string; created_at: string })[];
};

export const usesNetlify = import.meta.env.VITE_WAITLIST_PROVIDER === 'netlify';

async function join(data: Attribution & { email: string; website: string }) {
  if (!usesNetlify) {
    return request('/launch/waitlist', { method: 'POST', body: JSON.stringify(data) });
  }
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
    view: (data: Attribution) => usesNetlify ? Promise.resolve() :
      request('/launch/view', { method: 'POST', body: JSON.stringify(data), keepalive: true }),
    join,
    report: (days: string, page: number, password?: string) => request<LaunchReport>(
      '/launch/report' + '?days=' + days + '&page=' + page,
      password ? { headers: { Authorization: 'Bearer ' + password }, cache: 'no-store' } : {}
    )
  },
};
