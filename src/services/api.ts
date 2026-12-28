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

const usesNetlify = import.meta.env.VITE_WAITLIST_PROVIDER === 'netlify';
const sheetUrl = import.meta.env.VITE_GOOGLE_SCRIPT_URL?.trim();
const renderStatic = location.hostname === 'baepose-coming-soon.onrender.com';
export const staticWaitlist = usesNetlify || !!sheetUrl || renderStatic;

async function join(data: Attribution & { email: string; website: string }) {
  if (sheetUrl || (renderStatic && !usesNetlify)) {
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
    view: (data: Attribution) => staticWaitlist ? Promise.resolve() :
      request('/launch/view', { method: 'POST', body: JSON.stringify(data), keepalive: true }),
    join,
    report: (days: string, page: number, password?: string) => request<LaunchReport>(
      '/launch/report' + '?days=' + days + '&page=' + page,
      password ? { headers: { Authorization: 'Bearer ' + password }, cache: 'no-store' } : {}
    )
  },
};
