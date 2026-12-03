# Changelog

## v1.2.1 (2026-12-03)

- Fix the clipped CDN dot outline on the toolbar flag icon

## v1.2.0 (2026-11-24)

- Add a badge for domains served through a CDN (e.g. Cloudflare, Fastly)

## v1.1.0 (2026-06-29)

- Fix: handle unknown/local IPs gracefully
- Switch storage backend from `browser.storage.local` to IndexedDB

## v1.0.0 (2026-06-21)

- Initial release
- Intercept network requests and display server location info (country flag, IP, ASN)
- Toolbar icon shows the main domain's country flag
- Popup with full domain breakdown and donut chart
- Options page with manual DB fetch
