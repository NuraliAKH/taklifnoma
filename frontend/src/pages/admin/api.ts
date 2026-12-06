export type AnalyticsTab = 'overview' | 'visitors' | 'users' | 'events' | 'invites';

export type PeriodKey = '1d' | '7d' | '30d' | '90d';

export type ExportKind = 'users' | 'events' | 'visitors';

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
}

export interface OverviewTotals {
  visitors: number;
  sessions: number;
  pageviews: number;
  registrations: number;
  orders: number;
  paidOrders: number;
  revenue: number;
}

export interface OverviewDailyPoint {
  date: string;
  visitors: number;
  pageviews: number;
  registrations: number;
  orders: number;
  paidOrders: number;
}

export interface OverviewFunnelStep {
  key: 'visit' | 'editor' | 'order' | 'paid' | string;
  label: string;
  count: number;
}

export interface OverviewTopPage {
  path: string;
  views: number;
  visitors: number;
}

export interface OverviewSource {
  source: string;
  visitors: number;
}

export interface OverviewDevice {
  device: string;
  visitors: number;
}

export interface OverviewCountry {
  country: string | null;
  city: string | null;
  visitors: number;
}

export interface OverviewResponse {
  online: number;
  totals: OverviewTotals;
  daily: OverviewDailyPoint[];
  funnel: OverviewFunnelStep[];
  topPages: OverviewTopPage[];
  sources: OverviewSource[];
  devices: OverviewDevice[];
  countries: OverviewCountry[];
}

export interface VisitorItem {
  visitorId: string;
  userId: number | null;
  email: string | null;
  firstSeen: string;
  lastSeen: string;
  pageviews: number;
  sessions: number;
  device: string | null;
  browser: string | null;
  os: string | null;
  country: string | null;
  city: string | null;
  source: string | null;
}

export interface AdminUserItem {
  id: number;
  email: string;
  name: string | null;
  role: string;
  createdAt: string;
  googleId: boolean;
  ordersCount: number;
  paidSum: number;
  lastSeen: string | null;
}

export interface UserDetailProfile {
  id: number;
  email: string;
  name: string | null;
  avatar: string | null;
  role: string;
  createdAt: string;
}

export interface UserDetailOrder {
  id: string;
  status: string;
  total_price: number;
  createdAt: string;
  templateId: number | null;
}

export interface UserDetailEvent {
  createdAt: string;
  path: string;
  device: string | null;
  city: string | null;
  country: string | null;
  referrer: string | null;
}

export interface UserDetailResponse {
  user: UserDetailProfile;
  orders: UserDetailOrder[];
  visitorIds: string[];
  events: UserDetailEvent[];
}

export interface EventItem {
  id: number | string;
  createdAt: string;
  visitorId: string;
  userId: number | null;
  email: string | null;
  path: string;
  referrer: string | null;
  device: string | null;
  browser: string | null;
  os: string | null;
  country: string | null;
  city: string | null;
}

export interface InviteStatItem {
  orderId: string;
  ownerEmail: string | null;
  templateId: number | null;
  opens: number;
  uniqueVisitors: number;
  lastOpen: string;
  devices: {
    mobile: number;
    desktop: number;
    tablet: number;
  };
}

export const API_URL = import.meta.env.VITE_API_URL || '/api';

export const TASHKENT_TIMEZONE = 'Asia/Tashkent';

const PERIOD_DAYS: Record<PeriodKey, number> = {
  '1d': 1,
  '7d': 7,
  '30d': 30,
  '90d': 90,
};

export function getAuthToken(propToken?: string): string {
  if (propToken) return propToken;
  if (typeof window !== 'undefined') {
    return window.localStorage.getItem('token') || '';
  }
  return '';
}

function getTodayInTashkent(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: TASHKENT_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60_000;
    const tashkent = new Date(utcMs + 5 * 3600_000);
    return tashkent.toISOString().slice(0, 10);
  }
}

export function getPeriodRange(period: PeriodKey): { from: string; to: string } {
  const to = getTodayInTashkent();
  const days = PERIOD_DAYS[period];
  if (days <= 1) {
    return { from: to, to };
  }
  const [y, m, d] = to.split('-').map(Number);
  const startUtc = new Date(Date.UTC(y, m - 1, d - (days - 1)));
  return {
    from: startUtc.toISOString().slice(0, 10),
    to,
  };
}

export function formatNumber(value: number | string | null | undefined): string {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return '0';
  return num.toLocaleString('ru-RU');
}

export function formatCurrency(value: number | string | null | undefined): string {
  return `${formatNumber(value)} сум`;
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('ru-RU', {
    timeZone: TASHKENT_TIMEZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatDateOnly(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('ru-RU', {
    timeZone: TASHKENT_TIMEZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function formatChartDate(yyyyMmDd: string): string {
  const parts = yyyyMmDd.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return yyyyMmDd;
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12, 0, 0));
  return new Intl.DateTimeFormat('ru-RU', {
    timeZone: TASHKENT_TIMEZONE,
    day: '2-digit',
    month: 'short',
  })
    .format(date)
    .replace('.', '');
}

export function formatDeviceLabel(device: string | null | undefined): string {
  if (!device) return 'Не определено';
  const normalized = device.trim().toLowerCase();
  if (normalized === 'mobile') return 'Мобильные';
  if (normalized === 'desktop') return 'Десктоп';
  if (normalized === 'tablet') return 'Планшеты';
  if (normalized === 'unknown') return 'Не определено';
  return device;
}

export function formatLocation(city: string | null | undefined, country: string | null | undefined): string {
  const cleanCity = city?.trim();
  const cleanCountry = country?.trim();
  if (cleanCity && cleanCountry) return `${cleanCity}, ${cleanCountry}`;
  if (cleanCity) return cleanCity;
  if (cleanCountry) return cleanCountry;
  return 'Не определено';
}

export function shortenId(id: string | null | undefined, length = 8): string {
  if (!id) return '—';
  if (id.length <= length) return id;
  return `${id.slice(0, length)}…`;
}

async function requestJson<T>(
  path: string,
  token: string,
  signal?: AbortSignal,
): Promise<T> {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    method: 'GET',
    headers,
    signal,
  });

  if (!res.ok) {
    let message = `Ошибка запроса (${res.status})`;
    try {
      const data = (await res.json()) as { message?: string | string[] };
      if (Array.isArray(data?.message)) {
        message = data.message.join(', ');
      } else if (typeof data?.message === 'string' && data.message.trim()) {
        message = data.message;
      }
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(message);
  }

  return (await res.json()) as T;
}

export function fetchOverview(
  from: string,
  to: string,
  token: string,
  signal?: AbortSignal,
): Promise<OverviewResponse> {
  const qs = new URLSearchParams({ from, to });
  return requestJson<OverviewResponse>(`/analytics/admin/overview?${qs.toString()}`, token, signal);
}

export function fetchVisitors(
  from: string,
  to: string,
  page: number,
  token: string,
  signal?: AbortSignal,
): Promise<PaginatedResponse<VisitorItem>> {
  const qs = new URLSearchParams({ from, to, page: String(page) });
  return requestJson<PaginatedResponse<VisitorItem>>(`/analytics/admin/visitors?${qs.toString()}`, token, signal);
}

export function fetchUsers(
  search: string,
  page: number,
  token: string,
  signal?: AbortSignal,
): Promise<PaginatedResponse<AdminUserItem>> {
  const qs = new URLSearchParams({ page: String(page) });
  if (search.trim()) {
    qs.set('search', search.trim());
  }
  return requestJson<PaginatedResponse<AdminUserItem>>(`/analytics/admin/users?${qs.toString()}`, token, signal);
}

export function fetchUserDetail(
  userId: number,
  token: string,
  signal?: AbortSignal,
): Promise<UserDetailResponse> {
  return requestJson<UserDetailResponse>(`/analytics/admin/users/${userId}`, token, signal);
}

export function fetchEvents(
  from: string,
  to: string,
  page: number,
  pathFilter: string,
  token: string,
  signal?: AbortSignal,
): Promise<PaginatedResponse<EventItem>> {
  const qs = new URLSearchParams({ from, to, page: String(page) });
  if (pathFilter.trim()) {
    qs.set('path', pathFilter.trim());
  }
  return requestJson<PaginatedResponse<EventItem>>(`/analytics/admin/events?${qs.toString()}`, token, signal);
}

export async function fetchInvites(
  from: string,
  to: string,
  token: string,
  signal?: AbortSignal,
): Promise<InviteStatItem[]> {
  const qs = new URLSearchParams({ from, to });
  const data = await requestJson<InviteStatItem[] | { items?: InviteStatItem[] }>(
    `/analytics/admin/invites?${qs.toString()}`,
    token,
    signal,
  );
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

function parseFilenameFromContentDisposition(header: string | null, fallback: string): string {
  if (!header) return fallback;

  const utf8Match = header.match(/filename\*\s*=\s*UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim().replace(/^["']|["']$/g, ''));
    } catch {
      // fallback to plain filename
    }
  }

  const plainMatch = header.match(/filename\s*=\s*"?([^";]+)"?/i);
  if (plainMatch?.[1]) {
    return plainMatch[1].trim();
  }

  return fallback;
}

export async function downloadAnalyticsCsv(
  kind: ExportKind,
  from: string,
  to: string,
  token: string,
): Promise<void> {
  const qs = new URLSearchParams({ kind, from, to });
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}/analytics/admin/export?${qs.toString()}`, {
    method: 'GET',
    headers,
  });

  if (!res.ok) {
    throw new Error(`Не удалось выгрузить CSV (${res.status})`);
  }

  const blob = await res.blob();
  const fallbackName = `${kind}-${from}-${to}.csv`;
  const filename = parseFilenameFromContentDisposition(
    res.headers.get('Content-Disposition'),
    fallbackName,
  );

  const objectUrl = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
