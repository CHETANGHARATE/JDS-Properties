# API Documentation — JDS Properties (`/api/v1`)

**Base URL:** `/api/v1` (proxied same-origin via Nginx or Next.js rewrites)  
**Authentication:** Laravel Sanctum Stateful HttpOnly Cookie + CSRF (`GET /sanctum/csrf-cookie`)  
**Localization:** Pass `?locale=en|mr|hi` or header `X-Locale: en|mr|hi` (defaults to `en`, automatic English fallback for missing translations).

---

## Response Envelope

Success responses return:
```json
{
  "success": true,
  "message": "Optional status message",
  "data": { ... },
  "meta": { "current_page": 1, "last_page": 1, "per_page": 15, "total": 1 }
}
```

Validation errors return HTTP `422` with `message` and `errors`. Authorization failures return `401` (unauthenticated) or `403` (missing permission / inactive account).

---

## 1. Public Endpoints (No Login Required)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Service & MySQL connectivity check (`200` ok / `503` degraded) |
| `GET` | `/api/v1/settings/public` | Public brand, contact, social, and language settings (excludes SMTP secrets) |
| `GET` | `/api/v1/pages/{pageKey}` | Localized CMS page (`home`, `about_us`, `privacy_policy`, `terms_and_conditions`, `contact_us`) |
| `GET` | `/api/v1/property-categories` | Active property categories (`?group=residential\|commercial\|land`) |
| `GET` | `/api/v1/locations` | Active Maharashtra locations (`?city=Nashik`) |
| `GET` | `/api/v1/amenities` | Active localized amenities |
| `GET` | `/api/v1/properties` | Paginated **published** listings only. Filters: `listing_type`, `category`, `category_group`, `location`, `city`, `min_price`, `max_price`, `bedrooms`, `bathrooms`, `min_area`, `max_area`, `area_unit`, `furnishing`, `availability`, `search`, `sort` (`latest`, `price_asc`, `price_desc`), `per_page`, `page` |
| `GET` | `/api/v1/featured-properties` | Published featured listings (`?limit=6`) |
| `GET` | `/api/v1/latest-properties` | Recently published listings (`?limit=6`) |
| `GET` | `/api/v1/properties/{slug}` | Single published property by localized slug or `property_code`, plus `alternate_slugs` and `similar_properties` |
| `POST` | `/api/v1/enquiries` | Rate-limited (`10/min/IP`), honeypot-protected property/general/site-visit enquiry submission. Returns `reference_number` (`ENQ-YYYYMM-XXXX`) |
| `POST` | `/api/v1/sell-property-enquiries` | `multipart/form-data` sell-property enquiry with optional image (`jpg/jpeg/png/webp`, max 5MB). Does not auto-publish inventory |
| `POST` | `/api/v1/contact` | Rate-limited contact form submission (`MSG-YYYYMM-XXXX`) |

---

## 2. Admin Authentication Endpoints

| Method | Endpoint | Rate Limit | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/sanctum/csrf-cookie` | — | Issues `XSRF-TOKEN` cookie for SPA requests |
| `POST` | `/api/v1/admin/login` | `5/min/email+IP` | Validates credentials + `is_active`, starts HttpOnly session cookie |
| `POST` | `/api/v1/admin/logout` | — | Invalidates session & records `auth.logout` audit log |
| `GET` | `/api/v1/admin/me` | — | Returns authenticated `UserResource` with `roles` & `permissions` |
| `POST` | `/api/v1/admin/forgot-password` | `5/min/email+IP` | Sends password reset email pointing to `/admin/reset-password` |
| `POST` | `/api/v1/admin/reset-password` | `5/min/email+IP` | Resets password via token |

---

## 3. Admin Protected Endpoints (`auth:sanctum` + `active.user`)

### Dashboard
- `GET /api/v1/admin/dashboard` (`dashboard.view`) — Live property/enquiry KPIs, 6-month chart, category/source stats, recent enquiries, latest properties, follow-up reminders.

### Properties
- `GET /api/v1/admin/properties` (`properties.view`) — Searchable/filterable paginated list
- `POST /api/v1/admin/properties` (`properties.create`) — Auto-generates `JDS-XXXX`, supports `draft` & category-conditional validation
- `GET /api/v1/admin/properties/{id}` (`properties.view`) — Full record with `en`/`mr`/`hi` translations
- `PUT /api/v1/admin/properties/{id}` (`properties.edit_own` or `properties.edit_any`) — Enforced via `PropertyPolicy`
- `PATCH /api/v1/admin/properties/{id}/status` (`properties.publish`) — `draft | published | unpublished | sold | rented`
- `PATCH /api/v1/admin/properties/{id}/featured` (`properties.publish`)
- `POST /api/v1/admin/properties/{id}/images` (`properties.edit_own|properties.edit_any`) — Multipart upload, optimizes to WebP + thumbnail
- `PATCH /api/v1/admin/properties/{id}/images/reorder` (`properties.edit_own|properties.edit_any`)
- `DELETE /api/v1/admin/properties/{id}/images/{imageId}` (`properties.edit_own|properties.edit_any`)
- `DELETE /api/v1/admin/properties/{id}` (`properties.delete`) — Soft delete

### Enquiry CRM & Contact Messages
- `GET /api/v1/admin/enquiries` (`enquiries.view`) — Filter by `search`, `status`, `enquiry_type`, `assigned_to`, `preferred_language`, `from`, `to`
- `GET /api/v1/admin/enquiries/export` (`enquiries.export`) — Streams UTF-8 BOM CSV download
- `GET /api/v1/admin/enquiries/{id}` (`enquiries.view`) — Full enquiry + private `notes`, `assignments`, `status_histories`
- `PUT /api/v1/admin/enquiries/{id}` (`enquiries.update_status`) — Updates `status`, `follow_up_at`, records history
- `POST /api/v1/admin/enquiries/{id}/notes` (`enquiries.notes`) — Adds private internal note
- `POST /api/v1/admin/enquiries/{id}/assign` (`enquiries.assign`) — Assigns team member & dispatches queued notification
- `GET /api/v1/admin/contact-messages` & `PATCH /api/v1/admin/contact-messages/{id}` (`contact_messages.manage`)

### Taxonomies, CMS, Settings, RBAC & Audit Logs
- `GET/POST/PUT/DELETE /api/v1/admin/categories` (`categories.manage`)
- `GET/POST/PUT/DELETE /api/v1/admin/locations` (`locations.manage`)
- `GET/POST/PUT/DELETE /api/v1/admin/amenities` (`amenities.manage`)
- `GET/PUT /api/v1/admin/pages` & `/api/v1/admin/pages/{pageKey}` (`content.manage`)
- `GET/PUT /api/v1/admin/settings` (`settings.manage`)
- `GET/PUT /api/v1/admin/email-settings` & `POST /api/v1/admin/email-settings/test` (`email_settings.manage`)
- `GET/POST/PUT/PATCH/DELETE /api/v1/admin/users` (`users.manage`)
- `GET/POST/PUT/DELETE /api/v1/admin/roles` & `GET /api/v1/admin/permissions` (`roles.manage`)
- `GET /api/v1/admin/audit-logs` (`audit_logs.view`)
