// Server-side OG meta for /invite/:id: messengers (Telegram, WhatsApp) don't run JS,
// so the link preview must be baked into the HTML.

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function absoluteMediaUrl(url: string | undefined, siteUrl: string): string | null {
  if (!url || url.startsWith('data:') || url.startsWith('blob:')) return null;
  if (/^https?:\/\//.test(url)) return url;
  // Same mapping as frontend getMediaUrl: bundled static files at root, uploads behind /api.
  if (url.startsWith('/olive-editorial-') || url.startsWith('/swan-lake-') || url.startsWith('/wedding_doves')) return siteUrl + url;
  return `${siteUrl}/api${url.startsWith('/') ? url : `/${url}`}`;
}

export function renderInvitePage(indexHtml: string, order: any, siteUrl: string): string {
  const d = (order?.user_data ?? {}) as Record<string, any>;
  const names = [d.groomName, d.brideName].filter((n) => typeof n === 'string' && n.trim()).join(' & ');
  const title = names ? `${names} — приглашение на свадьбу` : 'Приглашение на торжество';
  const description =
    [d.date, d.time, d.venue].filter((v) => typeof v === 'string' && v.trim()).join(' · ') ||
    'Вы приглашены! Откройте, чтобы узнать подробности и подтвердить присутствие.';
  const image = absoluteMediaUrl(d.photoUrl || d.photos?.[0], siteUrl);
  const url = `${siteUrl}/invite/${order.id}`;

  const setMeta = (html: string, attr: 'name' | 'property', key: string, value: string) =>
    html.replace(
      new RegExp(`<meta ${attr}="${key}" content="[^"]*"\\s*/?>`),
      `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`,
    );

  let html = indexHtml.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${escapeHtml(url)}" />`);
  html = setMeta(html, 'name', 'description', description);
  html = setMeta(html, 'property', 'og:title', title);
  html = setMeta(html, 'property', 'og:description', description);
  html = setMeta(html, 'property', 'og:url', url);
  html = setMeta(html, 'name', 'twitter:title', title);
  html = setMeta(html, 'name', 'twitter:description', description);
  if (image) {
    html = setMeta(html, 'property', 'og:image', image);
    html = setMeta(html, 'name', 'twitter:image', image);
  }
  return html;
}
