const API_URL = import.meta.env.VITE_API_URL || '/api';

const VISITOR_ID_KEY = 'vid';
const SESSION_ID_KEY = 'sid';
const SESSION_TS_KEY = 'sid_ts';
const UTM_STORAGE_KEY = 'utm_params';
const SESSION_IDLE_MS = 30 * 60 * 1000;

interface UtmParams {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'.replace(/x/g, () =>
    Math.floor(Math.random() * 16).toString(16)
  );
}

export function getVisitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_ID_KEY);
    if (existing) return existing;
    const created = generateId();
    localStorage.setItem(VISITOR_ID_KEY, created);
    return created;
  } catch {
    return generateId();
  }
}

export function getSessionId(): string {
  const now = Date.now();
  try {
    let sid = sessionStorage.getItem(SESSION_ID_KEY);
    const tsRaw = localStorage.getItem(SESSION_TS_KEY);
    const ts = tsRaw ? Number(tsRaw) : 0;
    const isExpired = !sid || !ts || Number.isNaN(ts) || now - ts > SESSION_IDLE_MS;

    if (isExpired) {
      sid = generateId();
      sessionStorage.setItem(SESSION_ID_KEY, sid);
      sessionStorage.removeItem(UTM_STORAGE_KEY);
    }

    localStorage.setItem(SESSION_TS_KEY, String(now));
    return sid!;
  } catch {
    return generateId();
  }
}

function getUtmParams(): UtmParams {
  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get('utm_source') || undefined;
    const utmMedium = params.get('utm_medium') || undefined;
    const utmCampaign = params.get('utm_campaign') || undefined;

    if (utmSource || utmMedium || utmCampaign) {
      const fresh: UtmParams = {};
      if (utmSource) fresh.utmSource = utmSource;
      if (utmMedium) fresh.utmMedium = utmMedium;
      if (utmCampaign) fresh.utmCampaign = utmCampaign;
      sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }

    const saved = sessionStorage.getItem(UTM_STORAGE_KEY);
    return saved ? (JSON.parse(saved) as UtmParams) : {};
  } catch {
    return {};
  }
}

function getExternalReferrer(): string | undefined {
  try {
    if (typeof document === 'undefined' || !document.referrer) return undefined;
    const refUrl = new URL(document.referrer);
    if (refUrl.host && refUrl.host !== window.location.host) {
      return document.referrer;
    }
  } catch {
    // ignore invalid referrer
  }
  return undefined;
}

export function trackView(path: string): void {
  try {
    if (!path || path.startsWith('/admin')) return;

    const visitorId = getVisitorId().slice(0, 64);
    const sessionId = getSessionId().slice(0, 64);
    const utm = getUtmParams();
    const referrer = getExternalReferrer();
    const screen =
      typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : undefined;

    const body: Record<string, string> = {
      visitorId,
      sessionId,
      path: path.slice(0, 500),
    };
    if (referrer) body.referrer = referrer;
    if (utm.utmSource) body.utmSource = utm.utmSource;
    if (utm.utmMedium) body.utmMedium = utm.utmMedium;
    if (utm.utmCampaign) body.utmCampaign = utm.utmCampaign;
    if (screen) body.screen = screen;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    const token = localStorage.getItem('token');
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    fetch(`${API_URL}/analytics/track`, {
      method: 'POST',
      keepalive: true,
      headers,
      body: JSON.stringify(body),
    }).catch(() => {});
  } catch {
    // swallow tracking errors silently
  }
}
