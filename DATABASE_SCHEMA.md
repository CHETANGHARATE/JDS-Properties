# Database Schema — JDS Properties (`jds_properties`)

**Engine:** MySQL 8.4 (`utf8mb4` / `utf8mb4_unicode_ci`)  
**Total Domain Tables:** 24 (+ Laravel `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs`, `sessions`, `password_reset_tokens`, `personal_access_tokens`)

---

## 1. Identity & RBAC Tables

| Table | Key Columns | Relationships & Indexes |
| :--- | :--- | :--- |
| `users` | `id`, `name`, `email` (unique), `phone`, `password`, `is_active`, `last_login_at`, `last_login_ip`, `deleted_at` | `roles()` (M:N via `role_user`), `assignedEnquiries()`, `auditLogs()` |
| `roles` | `id`, `name` (unique), `slug` (unique), `description`, `is_system` | `permissions()` (M:N via `permission_role`), `users()` (M:N) |
| `permissions` | `id`, `name`, `slug` (unique), `module` (idx), `description` | `roles()` (M:N via `permission_role`) |
| `role_user` | `role_id` (FK), `user_id` (FK) | Composite PK `(role_id, user_id)` |
| `permission_role` | `permission_id` (FK), `role_id` (FK) | Composite PK `(permission_id, role_id)` |

---

## 2. Taxonomy & Master Data Tables

| Table | Key Columns | Relationships & Indexes |
| :--- | :--- | :--- |
| `property_categories` | `id`, `slug` (unique), `category_group` (`residential`/`commercial`/`land`), `icon`, `sort_order`, `is_active` | `translations()`, `properties()` |
| `property_category_translations` | `id`, `property_category_id` (FK), `locale`, `name`, `slug`, `description` | Unique `(property_category_id, locale)`, `(locale, slug)` |
| `locations` | `id`, `name`, `area_locality`, `city` (idx), `district` (idx), `state`, `pin_code`, `slug` (unique), `is_active` | `properties()` |
| `amenities` | `id`, `slug` (unique), `icon`, `category_group`, `sort_order`, `is_active` | `translations()`, `properties()` (M:N) |
| `amenity_translations` | `id`, `amenity_id` (FK), `locale`, `name` | Unique `(amenity_id, locale)` |

---

## 3. Property Listing Tables

| Table | Key Columns | Relationships & Indexes |
| :--- | :--- | :--- |
| `properties` | `id`, `property_code` (unique `JDS-0001`), `listing_type` (`sale`/`rent`), `property_category_id` (FK), `property_subcategory`, `location_id` (FK), `price`, `price_unit`, `is_price_negotiable`, `address`, `area_locality`, `city`, `district`, `state`, `pin_code`, `google_maps_url`, `latitude`, `longitude`, `property_area`, `property_area_unit`, `bedrooms`, `bathrooms`, `balconies`, `furnishing_status`, `floor_number`, `total_floors`, `facing`, `parking`, `land_area`, `land_area_unit`, `road_access`, `land_type`, `water_availability`, `electricity_availability`, `land_documents_info`, `availability_status`, `status` (`draft`/`published`/`unpublished`/`sold`/`rented`), `is_featured`, `video_url`, `published_at`, `created_by` (FK), `updated_by` (FK), `deleted_at` | Composite indexes on `(status, listing_type, property_category_id)`, `(status, is_featured, published_at)`, `(city, status)` |
| `property_translations` | `id`, `property_id` (FK), `locale` (`en`/`mr`/`hi`), `title`, `slug`, `description`, `seo_title`, `seo_description` | Unique `(property_id, locale)`, `(locale, slug)` |
| `property_images` | `id`, `property_id` (FK), `disk`, `path`, `thumbnail_path`, `alt_text`, `is_primary`, `sort_order` | `property()` |
| `property_amenities` | `property_id` (FK), `amenity_id` (FK) | Composite PK `(property_id, amenity_id)` |

---

## 4. Enquiry CRM & Contact Tables

| Table | Key Columns | Relationships & Indexes |
| :--- | :--- | :--- |
| `enquiries` | `id`, `reference_number` (unique `ENQ-YYYYMM-XXXX`), `enquiry_type`, `property_id` (FK nullable), `property_code_snapshot`, `property_title_snapshot`, `property_url_snapshot`, `full_name`, `mobile_number`, `email`, `preferred_contact_method`, `preferred_location`, `budget_min`, `budget_max`, `expected_price`, `property_category_input`, `property_area_input`, `message`, `attachment_path`, `source_page`, `preferred_language`, `status`, `assigned_to` (FK nullable), `follow_up_at`, `ip_address`, `user_agent`, `deleted_at` | Indexes on `(status, created_at)` and `(assigned_to, status)` |
| `enquiry_notes` | `id`, `enquiry_id` (FK), `user_id` (FK), `note` | Internal CRM notes only |
| `enquiry_assignments` | `id`, `enquiry_id` (FK), `assigned_by` (FK), `assigned_to` (FK), `note`, `created_at` | Assignment history |
| `enquiry_status_histories` | `id`, `enquiry_id` (FK), `changed_by` (FK nullable), `from_status`, `to_status`, `comment`, `created_at` | Status audit trail |
| `contact_messages` | `id`, `reference_number` (unique), `full_name`, `mobile_number`, `email`, `subject`, `message`, `preferred_language`, `source_page`, `status`, `ip_address` | General contact submissions |

---

## 5. CMS, Settings & Audit Tables

| Table | Key Columns | Notes |
| :--- | :--- | :--- |
| `website_pages` | `id`, `page_key` (unique), `is_active` | `home`, `about_us`, `privacy_policy`, `terms_and_conditions`, `contact_us` |
| `website_page_translations` | `id`, `website_page_id` (FK), `locale`, `title`, `content_json`, `seo_title`, `seo_description` | Unique `(website_page_id, locale)` |
| `website_settings` | `id`, `setting_key` (unique), `setting_group`, `value`, `is_public`, `updated_by` (FK) | Editable company/contact/social/SEO config |
| `email_settings` | `id`, `mailer`, `host`, `port`, `username`, `password_encrypted` (encrypted), `encryption`, `from_address`, `from_name`, `admin_recipients` (JSON), `send_customer_ack`, `is_active`, `updated_by` | SMTP password encrypted via Laravel `Crypt` and hidden from serialization |
| `audit_logs` | `id`, `user_id` (FK), `action`, `entity_type`, `entity_id`, `old_values` (JSON), `new_values` (JSON), `ip_address`, `user_agent`, `created_at` | Immutable administrative audit trail |

---

## Seeding & Super Admin Provisioning

```bash
# Production / Core Seed (Roles, Permissions, Categories, Amenities, Locations, CMS Pages & Placeholders)
php artisan db:seed

# Provision Super Admin securely (prompts for password interactively)
php artisan jds:create-super-admin

# Development-only Sample Properties & Enquiry (never run in production)
php artisan db:seed --class=DemoDataSeeder
```
