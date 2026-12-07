<?php

namespace App\Console\Commands;

use App\Models\Property;
use Database\Seeders\ShowcasePropertiesSeeder;
use Illuminate\Console\Command;
use Throwable;

class SeedShowcasePropertiesCommand extends Command
{
    protected $signature = 'jds:seed-showcase-properties
                            {--confirm-production : Explicitly confirm seeding showcase sample properties in production}';

    protected $description = 'Safely populate the 12 JDS showcase properties (6 Featured + 6 Latest) idempotently without modifying genuine records';

    public function handle(ShowcasePropertiesSeeder $seeder): int
    {
        $isProduction = app()->isProduction();

        if ($isProduction && ! $this->option('confirm-production')) {
            $this->error(
                'Production safety guard: Pass --confirm-production to seed showcase sample properties when APP_ENV=production.'
            );
            $this->line('Example: php artisan jds:seed-showcase-properties --confirm-production');

            return self::FAILURE;
        }

        try {
            $result = $seeder->seedShowcaseData();
        } catch (Throwable $e) {
            $this->error($e->getMessage());

            return self::FAILURE;
        }

        $totalShowcaseFeatured = Property::query()
            ->published()
            ->whereIn('property_code', ShowcasePropertiesSeeder::SHOWCASE_CODES)
            ->featured()
            ->count();

        $totalShowcaseLatest = Property::query()
            ->published()
            ->whereIn('property_code', ShowcasePropertiesSeeder::SHOWCASE_CODES)
            ->where('is_featured', false)
            ->count();

        $totalPublished = Property::query()->published()->count();

        $this->info('JDS Properties showcase listings processed successfully.');
        $this->table(
            ['Metric', 'Value'],
            [
                ['Environment', app()->environment()],
                ['Created', (string) $result['created']],
                ['Updated', (string) $result['updated']],
                ['Skipped (Genuine / Admin-modified / Trashed)', (string) $result['skipped']],
                ['Showcase Featured Count', (string) $totalShowcaseFeatured],
                ['Showcase Latest Count', (string) $totalShowcaseLatest],
                ['Total Published Properties', (string) $totalPublished],
            ]
        );

        return self::SUCCESS;
    }
}
