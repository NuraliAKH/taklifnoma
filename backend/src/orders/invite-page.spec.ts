import { renderInvitePage } from './invite-page';

const INDEX = `<html><head>
<title>Site</title>
<meta name="description" content="site desc" />
<link rel="canonical" href="https://web-taklifnoma.uz/" />
<meta property="og:url" content="https://web-taklifnoma.uz/" />
<meta property="og:title" content="Site" />
<meta property="og:description" content="site desc" />
<meta property="og:image" content="https://web-taklifnoma.uz/logo_text.png" />
<meta name="twitter:title" content="Site" />
<meta name="twitter:description" content="site desc" />
<meta name="twitter:image" content="https://web-taklifnoma.uz/logo_text.png" />
</head></html>`;
const SITE = 'https://web-taklifnoma.uz';

describe('renderInvitePage', () => {
  it('fills names, date, venue and absolute photo url', () => {
    const html = renderInvitePage(INDEX, {
      id: 'abc',
      user_data: { groomName: 'Алишер', brideName: 'Малика', date: '2027-06-12', venue: 'Ресторан', photoUrl: '/uploads/a.jpg' },
    }, SITE);
    expect(html).toContain('<title>Алишер &amp; Малика — приглашение на свадьбу</title>');
    expect(html).toContain('<meta property="og:description" content="2027-06-12 · Ресторан" />');
    expect(html).toContain('<meta property="og:image" content="https://web-taklifnoma.uz/api/uploads/a.jpg" />');
    expect(html).toContain('<meta property="og:url" content="https://web-taklifnoma.uz/invite/abc" />');
    expect(html).toContain('<link rel="canonical" href="https://web-taklifnoma.uz/invite/abc" />');
  });

  it('escapes user content and keeps the site image without a photo', () => {
    const html = renderInvitePage(INDEX, { id: 'x', user_data: { groomName: '"><script>alert(1)</script>' } }, SITE);
    expect(html).not.toContain('<script>');
    expect(html).toContain('&quot;&gt;&lt;script&gt;');
    expect(html).toContain('content="https://web-taklifnoma.uz/logo_text.png"');
  });
});
