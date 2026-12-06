# Production configuration

## Upload limit (nginx)

The public site proxies `/api/` through nginx. Nginx defaults to a 1 MB request
body limit and returns `413 Content Too Large` before NestJS receives the file.

Install the checked-in snippet on the server and include it in the
`web-taklifnoma.uz` server block:

```nginx
server {
    # Existing TLS, frontend and proxy configuration...
    include /home/nurali/www/taklifnoma/ops/nginx/upload-limits.conf;
}
```

Then validate and reload nginx:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

The configured limit is 100 MB. The NestJS upload interceptor enforces the same
limit, so requests larger than that still receive an intentional HTTP 413.

If Cloudflare proxies the domain, its plan-level upload limit also applies. A
file larger than that limit must use a DNS-only upload hostname or direct object
storage upload; changing nginx alone cannot raise Cloudflare's limit.

## HTTPS, canonical redirects and 404

Use `ops/nginx/seo-and-redirects.conf` as a reviewed template when updating the
production nginx virtual host. It adds HTTP-to-HTTPS and www-to-apex redirects,
normalizes legacy index URLs and trailing slashes, keeps known SPA routes working
on direct requests, and returns HTTP 404 for unknown routes.

The TLS certificate must cover both `web-taklifnoma.uz` and
`www.web-taklifnoma.uz`. After editing nginx, run `sudo nginx -t` before reload.

## Invitation link previews

Telegram/WhatsApp don't run JS, so `/invite/:id` is proxied to the backend
(`GET /invite-page/:id`), which returns `frontend/dist/index.html` with the
couple's names, date, venue and photo in the OG tags. The SPA boots as before.

- `proxy_pass` port in `seo-and-redirects.conf` must match the backend `PORT`
  used by the existing `/api/` proxy.
- Optional env: `FRONTEND_INDEX_PATH` (default `../frontend/dist/index.html`
  relative to the backend cwd), `SITE_URL` (default `https://web-taklifnoma.uz`).
- Check after deploy: `curl -s https://web-taklifnoma.uz/invite/<id> | grep og:`.
  Telegram caches previews; refresh one via @WebpageBot.
