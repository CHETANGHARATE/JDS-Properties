# Environment Setup — JDS Properties

## Verified Local Tooling

- **Node.js:** `v24.16.0` (`npm 11.13.0`)
- **PHP:** `8.3.30` (Laragon)
- **Composer:** `2.9.4`
- **MySQL:** `8.4.3` (Laragon `C:\laragon\bin\mysql\mysql-8.4.3-winx64`)
- **Nginx:** `1.28.2` (Laragon `C:\laragon\bin\nginx\nginx-1.28.2`)

## 1. MySQL Database Setup

Start MySQL 8.4.3 (via Laragon or `mysqld.exe`) on port `3306` and create the database:

```sql
CREATE DATABASE IF NOT EXISTS jds_properties
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

## 2. Backend Setup (`backend/`)

```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate
php artisan storage:link
```

Key `.env` variables (never commit real secrets or production passwords):

- `DB_CONNECTION=mysql`
- `DB_HOST=127.0.0.1`
- `DB_PORT=3306`
- `DB_DATABASE=jds_properties`
- `DB_USERNAME=root`
- `DB_PASSWORD=`
- `SESSION_DOMAIN=localhost`
- `SANCTUM_STATEFUL_DOMAINS=localhost:3000,localhost:8080`
- `QUEUE_CONNECTION=database`

Run backend development server & queue worker:

```bash
php artisan serve --port=8000
php artisan queue:work --tries=3
```

Run backend tests:

```bash
php artisan test
```

## 3. Frontend Setup (`frontend/`)

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

In development, `frontend/next.config.ts` proxies `/api/v1/*`, `/sanctum/*`, and `/storage/*` to `BACKEND_URL` (`http://127.0.0.1:8000`) so Sanctum cookies work under a single origin (`http://localhost:3000`). Alternatively, use `nginx/jds-properties.local.conf` on port `8080`.
