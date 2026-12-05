# JDS Properties — Multilingual Real Estate Website & Admin CRM

**Tagline:** Building Trust, Creating Opportunities.  
**Location:** Maharashtra, India  
**Supported Languages:** English (`en`), Marathi (`mr`), Hindi (`hi`)

## Architecture Summary

- **Frontend (`frontend/`):** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, `lucide-react`, self-hosted `@fontsource` typography (`Cormorant Garamond`, `Plus Jakarta Sans`, `Noto Sans Devanagari`).
  - Public SSR/SEO website under `/en`, `/mr`, `/hi` with `hreflang`, canonical URLs, JSON-LD, `sitemap.xml`, and `robots.txt`.
  - Isolated Admin CRM dashboard under `/admin` (`noindex, nofollow`) using Sanctum HttpOnly cookie + CSRF authentication.
- **Backend (`backend/`):** Laravel 13 REST API (`/api/v1`), PHP 8.3, Laravel Sanctum 4.x, Intervention Image v4 (GD WebP optimization), Role-Based Access Control (5 roles, 22 granular permissions), queued SMTP email notifications, and audit logging.
- **Database:** MySQL 8.4 (`jds_properties`, `utf8mb4_unicode_ci`, 24 domain tables).
- **Proxy (`nginx/`):** Same-origin reverse proxy templates for local dev and production HTTPS/SSL.

## Documentation

- [ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md) — Local environment setup & running dev servers
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) — MySQL schema, relationships, seeders & CLI Super Admin provisioning
- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) — Complete `/api/v1` public & admin REST API reference
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) — Production Nginx, SSL, Supervisor queues, cron & backup guide
- [DEVELOPMENT_STATUS.md](./DEVELOPMENT_STATUS.md) — Phase-by-phase progress & verification log

## Testing

```bash
# Backend feature & security tests
cd backend && php artisan test

# Frontend lint, unit/component tests & production build
cd frontend && npm run lint && npm test && npm run build
```
