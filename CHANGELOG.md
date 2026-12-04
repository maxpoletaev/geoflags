# Changelog

## v1.3.1 (2026-12-05)

- Add an extension icon: a gray flag with a question mark
- Use the new icon on the toolbar when a page has no location data

## v1.3.0 (2026-12-04)

- Add MMDB provider dropdown (IPLocate, DB-IP Lite, IP66, and Custom URL) with `.mmdb.gz` support
- Add periodic background database refreshes (Off, Daily, Weekly, Monthly)
- Fix 28-bit record decoding in the MMDB reader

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
