<?php

namespace App\Services;

use App\Models\EmailSetting;
use App\Models\User;
use App\Models\WebsiteSetting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\DB;

class SettingsService
{
    public const PUBLIC_CACHE_KEY = 'jds_public_settings_v1';

    /**
     * @return array<string, mixed>
     */
    public function getPublicSettings(): array
    {
        return Cache::remember(self::PUBLIC_CACHE_KEY, 300, function (): array {
            $rows = WebsiteSetting::query()
                ->where('is_public', true)
                ->get(['setting_key', 'value']);

            $result = [];
            foreach ($rows as $row) {
                $result[$row->setting_key] = $this->decodeSettingValue($row->setting_key, $row->value);
            }

            return $result;
        });
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function getAllSettings(): array
    {
        return WebsiteSetting::query()
            ->orderBy('setting_group')
            ->orderBy('setting_key')
            ->get()
            ->map(fn (WebsiteSetting $row) => [
                'setting_key' => $row->setting_key,
                'setting_group' => $row->setting_group,
                'value' => $this->decodeSettingValue($row->setting_key, $row->value),
                'is_public' => $row->is_public,
                'updated_at' => $row->updated_at?->toIso8601String(),
            ])
            ->all();
    }

    /**
     * @param array<string, mixed> $settings
     */
    public function updateWebsiteSettings(array $settings, User $actor, AuditLogService $audit): void
    {
        $before = WebsiteSetting::query()->pluck('value', 'setting_key')->all();

        DB::transaction(function () use ($settings, $actor): void {
            foreach ($settings as $key => $value) {
                $encoded = is_array($value) ? json_encode(array_values($value)) : (string) ($value ?? '');
                $existing = WebsiteSetting::query()->where('setting_key', $key)->first();

                if ($existing) {
                    $existing->update([
                        'value' => $encoded,
                        'updated_by' => $actor->id,
                    ]);
                } else {
                    WebsiteSetting::create([
                        'setting_key' => $key,
                        'setting_group' => 'general',
                        'value' => $encoded,
                        'is_public' => true,
                        'updated_by' => $actor->id,
                    ]);
                }
            }
        });

        Cache::forget(self::PUBLIC_CACHE_KEY);

        $audit->record(
            action: 'settings.updated',
            entityType: 'WebsiteSetting',
            oldValues: array_intersect_key($before, $settings),
            newValues: $settings,
            actor: $actor,
        );
    }

    public function getOrCreateEmailSetting(): EmailSetting
    {
        return EmailSetting::query()->first() ?? EmailSetting::create([
            'mailer' => 'smtp',
            'port' => 587,
            'encryption' => 'tls',
            'from_name' => 'JDS Properties',
            'admin_recipients' => [],
            'send_customer_ack' => false,
            'is_active' => false,
        ]);
    }

    /**
     * Never returns the decrypted SMTP password in plain text.
     *
     * @return array<string, mixed>
     */
    public function formatEmailSettingSafe(EmailSetting $setting): array
    {
        return [
            'id' => $setting->id,
            'mailer' => $setting->mailer,
            'host' => $setting->host,
            'port' => $setting->port,
            'username' => $setting->username,
            'has_password' => filled($setting->getRawOriginal('password_encrypted')),
            'encryption' => $setting->encryption,
            'from_address' => $setting->from_address,
            'from_name' => $setting->from_name,
            'admin_recipients' => $setting->admin_recipients ?? [],
            'send_customer_ack' => $setting->send_customer_ack,
            'is_active' => $setting->is_active,
            'updated_at' => $setting->updated_at?->toIso8601String(),
        ];
    }

    /**
     * @param array<string, mixed> $payload
     */
    public function updateEmailSettings(array $payload, User $actor, AuditLogService $audit): EmailSetting
    {
        $setting = $this->getOrCreateEmailSetting();
        $oldSafe = $this->formatEmailSettingSafe($setting);

        $data = [
            'mailer' => $payload['mailer'] ?? $setting->mailer,
            'host' => $payload['host'] ?? null,
            'port' => (int) ($payload['port'] ?? 587),
            'username' => $payload['username'] ?? null,
            'encryption' => $payload['encryption'] ?? 'tls',
            'from_address' => $payload['from_address'] ?? null,
            'from_name' => $payload['from_name'] ?? 'JDS Properties',
            'admin_recipients' => $payload['admin_recipients'] ?? [],
            'send_customer_ack' => (bool) ($payload['send_customer_ack'] ?? false),
            'is_active' => (bool) ($payload['is_active'] ?? false),
            'updated_by' => $actor->id,
        ];

        if (! empty($payload['password'])) {
            $data['password_encrypted'] = $payload['password'];
        }

        $setting->update($data);

        $audit->record(
            action: 'email_settings.updated',
            entityType: 'EmailSetting',
            entityId: $setting->id,
            oldValues: $oldSafe,
            newValues: $this->formatEmailSettingSafe($setting->fresh()),
            actor: $actor,
        );

        return $setting->fresh();
    }

    /**
     * Dynamically applies DB-stored SMTP config at runtime if active, falling back to .env.
     */
    public function applyRuntimeMailerConfig(): ?EmailSetting
    {
        $setting = EmailSetting::query()->first();

        if (! $setting || ! $setting->is_active || blank($setting->host)) {
            return $setting;
        }

        Config::set('mail.default', 'smtp');
        Config::set('mail.mailers.smtp.host', $setting->host);
        Config::set('mail.mailers.smtp.port', $setting->port ?: 587);
        Config::set('mail.mailers.smtp.username', $setting->username);
        Config::set('mail.mailers.smtp.password', $setting->password_encrypted);
        Config::set('mail.mailers.smtp.scheme', match ($setting->encryption) {
            'ssl', 'smtps' => 'smtps',
            default => 'smtp',
        });

        if (filled($setting->from_address)) {
            Config::set('mail.from.address', $setting->from_address);
        }
        if (filled($setting->from_name)) {
            Config::set('mail.from.name', $setting->from_name);
        }

        return $setting;
    }

    private function decodeSettingValue(string $key, ?string $raw): mixed
    {
        if ($key === 'enabled_languages' && $raw !== null) {
            $decoded = json_decode($raw, true);
            return is_array($decoded) ? $decoded : ['en', 'mr', 'hi'];
        }

        return $raw ?? '';
    }
}
