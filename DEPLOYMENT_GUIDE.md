# Production Deployment Guide — JDS Properties

## 1. Server Requirements

- Ubuntu 24.04 LTS (or equivalent Linux host)
- Nginx 1.24+ with Certbot (Let's Encrypt TLS/HTTPS)
- PHP 8.3 FPM with extensions: `pdo_mysql`, `mbstring`, `openssl`, `gd`, `exif`, `fileinfo`, `intl`, `bcmath`, `curl`, `xml`, `sodium`
- Composer 2.x
- Node.js 22+ / 24+ (`npm`)
- MySQL 8.4 (UTF8MB4)
- Supervisor (for Laravel queue worker) & PM2 or `systemd` (for Next.js)

---

## 2. Database Provisioning (MySQL 8.4)

```sql
CREATE DATABASE jds_properties CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'jds_app'@'localhost' IDENTIFIED BY '<STRONG_RANDOM_PASSWORD>';
GRANT ALL PRIVILEGES ON jds_properties.* TO 'jds_app'@'localhost';
FLUSH PRIVILEGES;
```

---

## 3. Backend Deployment (`backend/`)

```bash
cd /var/www/jds-properties/backend
composer install --no-dev --optimize-autoloader
cp .env.example .env
php artisan key:generate
```

Configure production `.env`:
```env
APP_NAME="JDS Properties"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://yourdomain.com
FRONTEND_URL=https://yourdomain.com

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=jds_properties
DB_USERNAME=jds_app
DB_PASSWORD=<STRONG_RANDOM_PASSWORD>

SESSION_DRIVER=database
SESSION_SECURE_COOKIE=true
SESSION_DOMAIN=yourdomain.com
SANCTUM_STATEFUL_DOMAINS=yourdomain.com,www.yourdomain.com
CORS_ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

QUEUE_CONNECTION=database
FILESYSTEM_DISK=public # or s3 (configure AWS_* keys if using S3)
```

Run migrations, production seeders (`RolesAndPermissionsSeeder`, `TaxonomySeeder`, `WebsiteContentSeeder`), storage link, Super Admin provisioning, and optionally populate the 12 showcase sample listings (`JDS-0001`–`JDS-0012`):
```bash
php artisan migrate --force
php artisan db:seed --force
php artisan jds:seed-showcase-properties --confirm-production
php artisan storage:link
php artisan jds:create-super-admin
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

---

## 4. Frontend Deployment (`frontend/`)

```bash
cd /var/www/jds-properties/frontend
cp .env.example .env.local
```

Set `.env.local`:
```env
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
NEXT_PUBLIC_API_BASE_URL=/api/v1
BACKEND_URL=http://127.0.0.1:8000
```

Build and start with PM2 (or systemd):
```bash
npm ci
npm run build
pm2 start npm --name "jds-frontend" -- start -- -p 3000
pm2 save
```

---

## 5. Nginx Reverse Proxy & SSL

Copy `nginx/jds-properties.prod.conf` to `/etc/nginx/sites-available/jds-properties`, update `server_name` and SSL paths, enable the site, and obtain TLS certificates:

```bash
sudo ln -s /etc/nginx/sites-available/jds-properties /etc/nginx/sites-enabled/
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
sudo nginx -t && sudo systemctl reload nginx
```

---

## 6. Queue Worker, Scheduler & Daily Backups

### Supervisor (`/etc/supervisor/conf.d/jds-worker.conf`)
```ini
[program:jds-worker]
process_name=%(program_name)s_%(process_num)02d
command=php /var/www/jds-properties/backend/artisan queue:work --sleep=3 --tries=3 --backoff=60 --max-time=3600
autostart=true
autorestart=true
user=www-data
numprocs=2
redirect_stderr=true
stdout_logfile=/var/www/jds-properties/backend/storage/logs/worker.log
```

### Cron (`crontab -e`)
```cron
* * * * * cd /var/www/jds-properties/backend && php artisan schedule:run >> /dev/null 2>&1
0 2 * * * mysqldump -u jds_app -p'<PASSWORD>' --single-transaction jds_properties | gzip > /var/backups/jds_properties_$(date +\%F).sql.gz
0 3 * * * find /var/backups -name "jds_properties_*.sql.gz" -mtime +30 -delete
```

---

## 7. Post-Deploy Checklist

1. Sign in at `https://yourdomain.com/admin/login` using the CLI-created Super Admin account.
2. Open **Settings & SMTP** to configure real JDS Properties contact numbers, WhatsApp, office address, social URLs, and encrypted SMTP credentials.
3. Click **Send Test Email** to verify SMTP delivery.
4. Confirm `https://yourdomain.com/api/v1/health` returns `200 OK` and `https://yourdomain.com/sitemap.xml` loads cleanly.
