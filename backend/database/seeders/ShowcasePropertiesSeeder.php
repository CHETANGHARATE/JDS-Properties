<?php

namespace Database\Seeders;

use App\Models\Amenity;
use App\Models\Location;
use App\Models\Property;
use App\Models\PropertyCategory;
use App\Models\PropertyImage;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * Populates the 12 JDS Properties showcase sample listings:
 * - JDS-0001 .. JDS-0006: Featured Properties (`is_featured = true`)
 * - JDS-0007 .. JDS-0012: Latest Properties (`is_featured = false`, newer timestamps)
 *
 * Designed to be strictly idempotent, transactional, and safe alongside
 * genuine user-created records (`created_by !== null` / `updated_by !== null` / soft-deleted).
 * In production, direct execution is blocked unless explicitly confirmed via
 * `php artisan jds:seed-showcase-properties --confirm-production`.
 */
class ShowcasePropertiesSeeder extends Seeder
{
    /**
     * @var array<int, string>
     */
    public const SHOWCASE_CODES = [
        'JDS-0001',
        'JDS-0002',
        'JDS-0003',
        'JDS-0004',
        'JDS-0005',
        'JDS-0006',
        'JDS-0007',
        'JDS-0008',
        'JDS-0009',
        'JDS-0010',
        'JDS-0011',
        'JDS-0012',
    ];

    public function run(): void
    {
        if (app()->isProduction()) {
            $this->command?->warn(
                'ShowcasePropertiesSeeder skipped in production. Use: php artisan jds:seed-showcase-properties --confirm-production'
            );
            return;
        }

        $this->seedShowcaseData();
    }

    /**
     * Execute idempotent showcase seeding inside a database transaction.
     *
     * @return array{created: int, updated: int, skipped: int}
     */
    public function seedShowcaseData(): array
    {
        $categories = PropertyCategory::query()->get()->keyBy('slug');
        $locations = Location::query()->get()->keyBy('slug');
        $amenities = Amenity::query()->get()->keyBy('slug');

        if ($categories->isEmpty() || $locations->isEmpty()) {
            throw new RuntimeException(
                'Property categories or locations are not seeded yet. Run: php artisan db:seed --class=TaxonomySeeder'
            );
        }

        $showcaseListings = $this->showcaseDefinitions();

        return DB::transaction(function () use ($showcaseListings, $categories, $locations, $amenities): array {
            $created = 0;
            $updated = 0;
            $skipped = 0;

            foreach ($showcaseListings as $item) {
                $category = $categories->get($item['category_slug']);
                $location = $locations->get($item['location_slug']);
                if (! $category || ! $location) {
                    $skipped++;
                    continue;
                }

                $existing = Property::withTrashed()
                    ->where('property_code', $item['property_code'])
                    ->first();

                // Never overwrite genuine user-authored, admin-modified, or intentionally removed properties
                if (
                    $existing
                    && ($existing->created_by !== null || $existing->updated_by !== null || $existing->trashed())
                ) {
                    $skipped++;
                    continue;
                }

                $attributes = [
                    'listing_type' => $item['listing_type'],
                    'property_category_id' => $category->id,
                    'location_id' => $location->id,
                    'price' => $item['price'],
                    'price_unit' => $item['price_unit'],
                    'area_locality' => $location->area_locality,
                    'city' => $location->city,
                    'district' => $location->district,
                    'state' => $location->state,
                    'pin_code' => $location->pin_code,
                    'property_area' => $item['property_area'] ?? null,
                    'property_area_unit' => $item['property_area_unit'] ?? null,
                    'bedrooms' => $item['bedrooms'] ?? null,
                    'bathrooms' => $item['bathrooms'] ?? null,
                    'balconies' => $item['balconies'] ?? null,
                    'furnishing_status' => $item['furnishing_status'] ?? null,
                    'floor_number' => $item['floor_number'] ?? null,
                    'total_floors' => $item['total_floors'] ?? null,
                    'facing' => $item['facing'] ?? null,
                    'parking' => $item['parking'] ?? null,
                    'land_area' => $item['land_area'] ?? null,
                    'land_area_unit' => $item['land_area_unit'] ?? null,
                    'road_access' => $item['road_access'] ?? null,
                    'land_type' => $item['land_type'] ?? null,
                    'water_availability' => $item['water_availability'] ?? null,
                    'electricity_availability' => $item['electricity_availability'] ?? null,
                    'land_documents_info' => $item['land_documents_info'] ?? null,
                    'availability_status' => Property::AVAILABILITY_AVAILABLE,
                    'status' => Property::STATUS_PUBLISHED,
                    'is_featured' => (bool) $item['is_featured'],
                    'published_at' => now()->subDays((int) $item['days_ago']),
                ];

                if ($existing) {
                    $existing->update($attributes);
                    $property = $existing;
                    $updated++;
                } else {
                    $property = Property::create(array_merge(
                        ['property_code' => $item['property_code']],
                        $attributes
                    ));
                    $created++;
                }

                foreach ($item['translations'] as $locale => $trans) {
                    $property->translations()->updateOrCreate(
                        ['locale' => $locale],
                        array_merge($trans, [
                            'seo_title' => $trans['title'] . ' | JDS Properties',
                            'seo_description' => $trans['description'],
                        ])
                    );
                }

                $amenityIds = collect($item['amenities'])
                    ->map(fn (string $slug) => $amenities->get($slug)?->id)
                    ->filter()
                    ->values()
                    ->all();
                $property->amenities()->sync($amenityIds);

                // Preserve any genuine uploaded images; otherwise idempotently ensure static showcase gallery images
                $hasUploadedImages = $property->images()->where('disk', '!=', 'static')->exists();
                if (! $hasUploadedImages && ! empty($item['images'])) {
                    foreach ($item['images'] as $idx => $imgPath) {
                        PropertyImage::updateOrCreate(
                            [
                                'property_id' => $property->id,
                                'path' => $imgPath,
                            ],
                            [
                                'disk' => 'static',
                                'thumbnail_path' => $imgPath,
                                'alt_text' => $item['translations']['en']['title'] . ' - View ' . ($idx + 1),
                                'is_primary' => $idx === 0,
                                'sort_order' => $idx + 1,
                            ]
                        );
                    }
                }
            }

            return [
                'created' => $created,
                'updated' => $updated,
                'skipped' => $skipped,
            ];
        });
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function showcaseDefinitions(): array
    {
        return [
            // --- Featured Properties Collection (JDS-0001 .. JDS-0006) ---
            [
                'property_code' => 'JDS-0001',
                'listing_type' => Property::LISTING_SALE,
                'category_slug' => 'flat',
                'location_slug' => 'gangapur-road-nashik',
                'price' => 6850000,
                'price_unit' => 'total',
                'property_area' => 1180,
                'property_area_unit' => 'sq_ft',
                'bedrooms' => 2,
                'bathrooms' => 2,
                'balconies' => 2,
                'furnishing_status' => 'semi_furnished',
                'floor_number' => '5',
                'total_floors' => 10,
                'facing' => 'East',
                'parking' => '1 Covered Car Parking',
                'is_featured' => true,
                'days_ago' => 15,
                'images' => [
                    '/images/properties/jds-0001.jpg',
                    '/images/categories/residential-apartments.jpg',
                    '/images/hero/hero-penthouse.jpg',
                ],
                'amenities' => ['covered-parking', '24x7-water', 'power-backup', 'security-cctv', 'lift'],
                'translations' => [
                    'en' => [
                        'title' => '2 BHK Spacious Flat on Gangapur Road, Nashik',
                        'slug' => '2-bhk-spacious-flat-gangapur-road-nashik-jds-0001',
                        'description' => 'Sample showcase listing: Well-ventilated 2 BHK residence with east-facing balcony, modern modular kitchen, covered parking, and quick access to schools and colleges.',
                    ],
                    'mr' => [
                        'title' => 'गंगापूर रोड, नाशिक येथे प्रशस्त २ बीएचके फ्लॅट',
                        'slug' => '2-bhk-flat-gangapur-road-nashik-mr-jds-0001',
                        'description' => 'नमुना यादी: पूर्वमुखी बाल्कनी, मॉड्युलर किचन आणि कव्हर्ड पार्किंगसह प्रशस्त २ बीएचके घर.',
                    ],
                    'hi' => [
                        'title' => 'गंगापुर रोड, नाशिक में विशाल 2 BHK फ्लैट',
                        'slug' => '2-bhk-flat-gangapur-road-nashik-hi-jds-0001',
                        'description' => 'सैंपल प्रॉपर्टी: पूर्वमुखी बालकनी, मॉड्युलर किचन और कवर्ड पार्किंग के साथ सुसज्जित 2 BHK आवास।',
                    ],
                ],
            ],
            [
                'property_code' => 'JDS-0002',
                'listing_type' => Property::LISTING_SALE,
                'category_slug' => 'villa',
                'location_slug' => 'lonavala-pune',
                'price' => 24500000,
                'price_unit' => 'total',
                'property_area' => 3200,
                'property_area_unit' => 'sq_ft',
                'bedrooms' => 4,
                'bathrooms' => 4,
                'balconies' => 3,
                'furnishing_status' => 'fully_furnished',
                'facing' => 'North-East',
                'parking' => '2 Private Cars',
                'is_featured' => true,
                'days_ago' => 14,
                'images' => [
                    '/images/properties/jds-0002.jpg',
                    '/images/hero/hero-villa.jpg',
                    '/images/categories/luxury-villas.jpg',
                ],
                'amenities' => ['covered-parking', '24x7-water', 'power-backup', 'security-cctv', 'landscaped-garden'],
                'translations' => [
                    'en' => [
                        'title' => '4 BHK Luxury Valley View Villa in Lonavala',
                        'slug' => '4-bhk-luxury-valley-view-villa-lonavala-jds-0002',
                        'description' => 'Sample showcase listing: Elegant 4 BHK furnished villa surrounded by Sahyadri greenery, featuring a landscaped lawn and private terrace.',
                    ],
                    'mr' => [
                        'title' => 'लोणावळा येथे ४ बीएचके लक्झरी व्हिला',
                        'slug' => '4-bhk-villa-lonavala-mr-jds-0002',
                        'description' => 'नमुना यादी: निसर्गरम्य सह्याद्रीच्या कुशीत सुंदर बगीचा आणि प्रशस्त टेरेससह ४ बीएचके व्हिला.',
                    ],
                    'hi' => [
                        'title' => 'लोनावला में 4 BHK लग्जरी वैली व्यू विला',
                        'slug' => '4-bhk-villa-lonavala-hi-jds-0002',
                        'description' => 'सैंपल प्रॉपर्टी: सह्याद्री की हरियाली के बीच निजी लॉन और टेरेस के साथ सुसज्जित 4 BHK विला।',
                    ],
                ],
            ],
            [
                'property_code' => 'JDS-0003',
                'listing_type' => Property::LISTING_RENT,
                'category_slug' => 'commercial',
                'location_slug' => 'baner-pune',
                'price' => 85000,
                'price_unit' => 'per_month',
                'property_area' => 1450,
                'property_area_unit' => 'sq_ft',
                'bathrooms' => 2,
                'furnishing_status' => 'fully_furnished',
                'floor_number' => '3',
                'total_floors' => 8,
                'parking' => '2 Reserved Slots',
                'is_featured' => true,
                'days_ago' => 13,
                'images' => [
                    '/images/properties/jds-0003.jpg',
                    '/images/hero/hero-commercial.jpg',
                    '/images/categories/commercial-properties.jpg',
                ],
                'amenities' => ['covered-parking', 'power-backup', 'security-cctv', 'lift'],
                'translations' => [
                    'en' => [
                        'title' => 'Furnished Commercial Office Space in Baner, Pune',
                        'slug' => 'furnished-commercial-office-baner-pune-jds-0003',
                        'description' => 'Sample showcase listing: Ready-to-move commercial office on main Baner High Street with conference room, cabins, and power backup.',
                    ],
                    'mr' => [
                        'title' => 'बाणेर, पुणे येथे सुसज्ज व्यावसायिक कार्यालय',
                        'slug' => 'commercial-office-baner-pune-mr-jds-0003',
                        'description' => 'नमुना यादी: बाणेर मुख्य रस्त्यावर कॉन्फरन्स रूम आणि पॉवर बॅकअपसह तयार व्यावसायिक ऑफिस.',
                    ],
                    'hi' => [
                        'title' => 'बानेर, पुणे में सुसज्जित व्यावसायिक कार्यालय',
                        'slug' => 'commercial-office-baner-pune-hi-jds-0003',
                        'description' => 'सैंपल प्रॉपर्टी: बानेर मुख्य मार्ग पर कॉन्फ्रेंस रूम और पावर बैकअप के साथ रेडी-टू-मूव ऑफिस स्पेस।',
                    ],
                ],
            ],
            [
                'property_code' => 'JDS-0004',
                'listing_type' => Property::LISTING_SALE,
                'category_slug' => 'na-plot',
                'location_slug' => 'igatpuri-nashik',
                'price' => 3200000,
                'price_unit' => 'total',
                'land_area' => 4000,
                'land_area_unit' => 'sq_ft',
                'road_access' => '30 ft Internal Tar Road',
                'land_type' => 'Clear Title NA Residential Plot',
                'water_availability' => 'Central Water Line',
                'electricity_availability' => 'Available on Plot',
                'land_documents_info' => 'Collector NA Order & Individual 7/12 Extract',
                'is_featured' => true,
                'days_ago' => 12,
                'images' => [
                    '/images/properties/jds-0004.jpg',
                    '/images/categories/residential-plots.jpg',
                    '/images/hero/hero-land.jpg',
                ],
                'amenities' => ['clear-title', 'highway-road-touch', 'electricity-pole'],
                'translations' => [
                    'en' => [
                        'title' => '4000 Sq.Ft Clear Title NA Plot in Igatpuri',
                        'slug' => '4000-sqft-clear-title-na-plot-igatpuri-jds-0004',
                        'description' => 'Sample showcase listing: Corner NA plot near Mumbai-Nashik Highway with compound demarcation, water line, and scenic mountain views.',
                    ],
                    'mr' => [
                        'title' => 'इगतपुरी येथे ४००० चौ.फूट क्लिअर टायटल एन.ए. प्लॉट',
                        'slug' => 'na-plot-igatpuri-mr-jds-0004',
                        'description' => 'नमुना यादी: मुंबई-नाशिक महामार्गाजवळ स्वतंत्र ७/१२ आणि पाणी-वीज सुविधेसह एन.ए. प्लॉट.',
                    ],
                    'hi' => [
                        'title' => 'इगतपुरी में 4000 वर्ग फीट क्लियर टाइटल एनए प्लॉट',
                        'slug' => 'na-plot-igatpuri-hi-jds-0004',
                        'description' => 'सैंपल प्रॉपर्टी: मुंबई-नाशिक हाईवे के पास पानी व बिजली सुविधा सहित क्लियर टाइटल एनए प्लॉट।',
                    ],
                ],
            ],
            [
                'property_code' => 'JDS-0005',
                'listing_type' => Property::LISTING_SALE,
                'category_slug' => 'agricultural-land',
                'location_slug' => 'karjat-raigad',
                'price' => 11500000,
                'price_unit' => 'total',
                'land_area' => 3.5,
                'land_area_unit' => 'acre',
                'road_access' => 'Direct State Highway Frontage',
                'land_type' => 'Fertile Agricultural Land',
                'water_availability' => '2 Borewells & Seasonal Stream',
                'electricity_availability' => '3-Phase Agri Connection',
                'land_documents_info' => 'Single-owner 7/12 Extract & 8A verified',
                'is_featured' => true,
                'days_ago' => 11,
                'images' => [
                    '/images/properties/jds-0005.jpg',
                    '/images/categories/agricultural-land.jpg',
                    '/images/hero/hero-land.jpg',
                ],
                'amenities' => ['clear-title', 'highway-road-touch', 'borewell-water', 'electricity-pole'],
                'translations' => [
                    'en' => [
                        'title' => '3.5 Acre Fertile Agricultural Land in Karjat',
                        'slug' => '3-5-acre-fertile-agricultural-land-karjat-jds-0005',
                        'description' => 'Sample showcase listing: Flat fertile agricultural parcel with highway touch access, abundant borewell water, and 3-phase electricity.',
                    ],
                    'mr' => [
                        'title' => 'कर्जत येथे ३.५ एकर सुपीक शेतजमीन',
                        'slug' => 'agricultural-land-karjat-mr-jds-0005',
                        'description' => 'नमुना यादी: मुख्य रस्त्यालगत, मुबलक पाणी आणि ३-फेज वीज जोडणीसह ३.५ एकर सुपीक शेतजमीन.',
                    ],
                    'hi' => [
                        'title' => 'कर्जत में 3.5 एकड़ उपजाऊ कृषि भूमि',
                        'slug' => 'agricultural-land-karjat-hi-jds-0005',
                        'description' => 'सैंपल प्रॉपर्टी: मुख्य सड़क से जुड़ी हुई, बोरवेल पानी और 3-फेज बिजली के साथ 3.5 एकड़ उपजाऊ कृषि भूमि।',
                    ],
                ],
            ],
            [
                'property_code' => 'JDS-0006',
                'listing_type' => Property::LISTING_RENT,
                'category_slug' => 'apartment',
                'location_slug' => 'thane-west-thane',
                'price' => 42000,
                'price_unit' => 'per_month',
                'property_area' => 1050,
                'property_area_unit' => 'sq_ft',
                'bedrooms' => 2,
                'bathrooms' => 2,
                'balconies' => 1,
                'furnishing_status' => 'semi_furnished',
                'floor_number' => '11',
                'total_floors' => 22,
                'facing' => 'West',
                'parking' => '1 Stilt Parking',
                'is_featured' => true,
                'days_ago' => 10,
                'images' => [
                    '/images/properties/jds-0006.jpg',
                    '/images/categories/residential-apartments.jpg',
                    '/images/hero/hero-property.jpg',
                ],
                'amenities' => ['covered-parking', '24x7-water', 'security-cctv', 'lift', 'landscaped-garden'],
                'translations' => [
                    'en' => [
                        'title' => '2 BHK High-Rise Apartment for Rent in Thane West',
                        'slug' => '2-bhk-apartment-rent-thane-west-jds-0006',
                        'description' => 'Sample showcase listing: Modern gated-community 2 BHK apartment on Ghodbunder Road with clubhouse access, lift, and 24x7 security.',
                    ],
                    'mr' => [
                        'title' => 'ठाणे पश्चिम येथे भाड्याने २ बीएचके अपार्टमेंट',
                        'slug' => '2-bhk-apartment-rent-thane-mr-jds-0006',
                        'description' => 'नमुना यादी: घोडबंदर रोडवरील सुरक्षित गेटेड कम्युनिटीमध्ये आधुनिक २ बीएचके अपार्टमेंट भाड्याने उपलब्ध.',
                    ],
                    'hi' => [
                        'title' => 'ठाणे पश्चिम में किराए के लिए 2 BHK अपार्टमेंट',
                        'slug' => '2-bhk-apartment-rent-thane-hi-jds-0006',
                        'description' => 'सैंपल प्रॉपर्टी: घोड़बंदर रोड पर सुरक्षित गेटेड सोसाइटी में आधुनिक 2 BHK अपार्टमेंट किराए के लिए उपलब्ध।',
                    ],
                ],
            ],

            // --- Latest Properties Collection (JDS-0007 .. JDS-0012) ---
            [
                'property_code' => 'JDS-0007',
                'listing_type' => Property::LISTING_SALE,
                'category_slug' => 'apartment',
                'location_slug' => 'kothrud-pune',
                'price' => 13800000,
                'price_unit' => 'total',
                'property_area' => 1620,
                'property_area_unit' => 'sq_ft',
                'bedrooms' => 3,
                'bathrooms' => 3,
                'balconies' => 2,
                'furnishing_status' => 'semi_furnished',
                'floor_number' => '7',
                'total_floors' => 14,
                'facing' => 'East',
                'parking' => '2 Covered Parking',
                'is_featured' => false,
                'days_ago' => 6,
                'images' => [
                    '/images/properties/jds-0007.jpg',
                    '/images/hero/hero-penthouse.jpg',
                    '/images/categories/residential-apartments.jpg',
                ],
                'amenities' => ['covered-parking', '24x7-water', 'power-backup', 'security-cctv', 'lift', 'landscaped-garden'],
                'translations' => [
                    'en' => [
                        'title' => '3 BHK Premium Residence in Kothrud, Pune',
                        'slug' => '3-bhk-premium-residence-kothrud-pune-jds-0007',
                        'description' => 'Sample showcase listing: Contemporary 3 BHK apartment in a prime residential enclave of Kothrud with panoramic hills view, landscaped podium, and metro proximity.',
                    ],
                    'mr' => [
                        'title' => 'कोथरूड, पुणे येथे ३ बीएचके प्रीमियम अपार्टमेंट',
                        'slug' => '3-bhk-residence-kothrud-pune-mr-jds-0007',
                        'description' => 'नमुना यादी: कोथरूडच्या मध्यवर्ती परिसरात सुंदर बगीचा, २ कव्हर्ड पार्किंग आणि मेट्रो जवळ ३ बीएचके निवास.',
                    ],
                    'hi' => [
                        'title' => 'कोथरूड, पुणे में 3 BHK प्रीमियम अपार्टमेंट',
                        'slug' => '3-bhk-residence-kothrud-pune-hi-jds-0007',
                        'description' => 'सैंपल प्रॉपर्टी: कोथरूड के प्रमुख आवासीय क्षेत्र में लैंडस्केप गार्डन और मेट्रो कनेक्टिविटी के साथ 3 BHK फ्लैट।',
                    ],
                ],
            ],
            [
                'property_code' => 'JDS-0008',
                'listing_type' => Property::LISTING_SALE,
                'category_slug' => 'villa',
                'location_slug' => 'alibaug-raigad',
                'price' => 36000000,
                'price_unit' => 'total',
                'property_area' => 4100,
                'property_area_unit' => 'sq_ft',
                'bedrooms' => 4,
                'bathrooms' => 5,
                'balconies' => 3,
                'furnishing_status' => 'fully_furnished',
                'facing' => 'North',
                'parking' => '3 Private Bays',
                'is_featured' => false,
                'days_ago' => 5,
                'images' => [
                    '/images/properties/jds-0008.jpg',
                    '/images/categories/luxury-villas.jpg',
                    '/images/hero/hero-villa.jpg',
                ],
                'amenities' => ['covered-parking', '24x7-water', 'power-backup', 'security-cctv', 'landscaped-garden'],
                'translations' => [
                    'en' => [
                        'title' => '4 BHK Coastal Luxury Pool Villa in Alibaug',
                        'slug' => '4-bhk-coastal-luxury-pool-villa-alibaug-jds-0008',
                        'description' => 'Sample showcase listing: Architectural 4 BHK designer villa near Mandwa Jetty featuring a private plunge pool, courtyard deck, and lush palm estate.',
                    ],
                    'mr' => [
                        'title' => 'अलिबाग येथे ४ बीएचके लक्झरी पूल व्हिला',
                        'slug' => '4-bhk-pool-villa-alibaug-mr-jds-0008',
                        'description' => 'नमुना यादी: मांडवा जेट्टीजवळ खाजगी स्विमिंग पूल आणि हिरव्यागार बागेसह ४ बीएचके डिझायनर व्हिला.',
                    ],
                    'hi' => [
                        'title' => 'अलीबाग में 4 BHK तटीय लग्जरी पूल विला',
                        'slug' => '4-bhk-pool-villa-alibaug-hi-jds-0008',
                        'description' => 'सैंपल प्रॉपर्टी: मांडवा जेटी के पास निजी स्विमिंग पूल और सुंदर बगीचे के साथ 4 BHK लक्ज़री विला।',
                    ],
                ],
            ],
            [
                'property_code' => 'JDS-0009',
                'listing_type' => Property::LISTING_SALE,
                'category_slug' => 'commercial',
                'location_slug' => 'andheri-west-mumbai',
                'price' => 29000000,
                'price_unit' => 'total',
                'property_area' => 1850,
                'property_area_unit' => 'sq_ft',
                'bathrooms' => 2,
                'furnishing_status' => 'semi_furnished',
                'floor_number' => '6',
                'total_floors' => 16,
                'facing' => 'South-East',
                'parking' => '2 Reserved Car Bays',
                'is_featured' => false,
                'days_ago' => 4,
                'images' => [
                    '/images/properties/jds-0009.jpg',
                    '/images/categories/commercial-properties.jpg',
                    '/images/hero/hero-commercial.jpg',
                ],
                'amenities' => ['covered-parking', 'power-backup', 'security-cctv', 'lift'],
                'translations' => [
                    'en' => [
                        'title' => 'Grade-A Commercial Corporate Suite in Andheri West',
                        'slug' => 'commercial-corporate-suite-andheri-west-mumbai-jds-0009',
                        'description' => 'Sample showcase listing: High-visibility commercial office suite off Link Road, Andheri West with glass facade, executive lobby, and seamless metro connectivity.',
                    ],
                    'mr' => [
                        'title' => 'अंधेरी पश्चिम, मुंबई येथे ग्रेड-ए व्यावसायिक ऑफिस सूट',
                        'slug' => 'commercial-suite-andheri-west-mr-jds-0009',
                        'description' => 'नमुना यादी: लिंक रोडजवळ आधुनिक काचेच्या दर्शनी भागासह सुसज्ज कॉर्पोरेट ऑफिस सूट.',
                    ],
                    'hi' => [
                        'title' => 'अंधेरी पश्चिम, मुंबई में ग्रेड-ए कमर्शियल ऑफिस सूट',
                        'slug' => 'commercial-suite-andheri-west-hi-jds-0009',
                        'description' => 'सैंपल प्रॉपर्टी: लिंक रोड के पास ग्लास फसाड और मेट्रो कनेक्टिविटी वाला प्रीमियम कमर्शियल ऑफिस स्पेस।',
                    ],
                ],
            ],
            [
                'property_code' => 'JDS-0010',
                'listing_type' => Property::LISTING_SALE,
                'category_slug' => 'bungalow',
                'location_slug' => 'dharampeth-nagpur',
                'price' => 18500000,
                'price_unit' => 'total',
                'property_area' => 2400,
                'property_area_unit' => 'sq_ft',
                'bedrooms' => 3,
                'bathrooms' => 3,
                'balconies' => 2,
                'furnishing_status' => 'semi_furnished',
                'facing' => 'East',
                'parking' => 'Private Driveway + Porch',
                'is_featured' => false,
                'days_ago' => 3,
                'images' => [
                    '/images/properties/jds-0010.jpg',
                    '/images/categories/independent-houses.jpg',
                    '/images/about-estate.jpg',
                ],
                'amenities' => ['covered-parking', '24x7-water', 'power-backup', 'landscaped-garden', 'clear-title'],
                'translations' => [
                    'en' => [
                        'title' => '3 BHK Independent Garden Bungalow in Dharampeth, Nagpur',
                        'slug' => '3-bhk-independent-bungalow-dharampeth-nagpur-jds-0010',
                        'description' => 'Sample showcase listing: Refined independent 3 BHK bungalow in Nagpur’s sought-after Dharampeth neighborhood featuring teakwood finishes and private lawn.',
                    ],
                    'mr' => [
                        'title' => 'धरमपेठ, नागपूर येथे ३ बीएचके स्वतंत्र बंगला',
                        'slug' => '3-bhk-bungalow-dharampeth-nagpur-mr-jds-0010',
                        'description' => 'नमुना यादी: नागपूरमधील प्रतिष्ठित धरमपेठ परिसरात सुंदर बगीचा व स्वतंत्र पार्किंगसह ३ बीएचके बंगला.',
                    ],
                    'hi' => [
                        'title' => 'धरमपेठ, नागपुर में 3 BHK स्वतंत्र बंगला',
                        'slug' => '3-bhk-bungalow-dharampeth-nagpur-hi-jds-0010',
                        'description' => 'सैंपल प्रॉपर्टी: नागपुर के प्रमुख धरमपेठ क्षेत्र में निजी लॉन और ड्राइववे के साथ 3 BHK स्वतंत्र बंगला।',
                    ],
                ],
            ],
            [
                'property_code' => 'JDS-0011',
                'listing_type' => Property::LISTING_SALE,
                'category_slug' => 'farmhouse',
                'location_slug' => 'igatpuri-nashik',
                'price' => 14500000,
                'price_unit' => 'total',
                'property_area' => 2600,
                'property_area_unit' => 'sq_ft',
                'land_area' => 15000,
                'land_area_unit' => 'sq_ft',
                'bedrooms' => 3,
                'bathrooms' => 3,
                'furnishing_status' => 'fully_furnished',
                'road_access' => '24 ft Paved Approach Road',
                'land_type' => 'Gated Hilltop Farmhouse Estate',
                'water_availability' => 'Private Borewell + Overhead Tank',
                'electricity_availability' => '3-Phase Domestic + Solar Backup',
                'land_documents_info' => 'Clear Title NA Order & Updated 7/12',
                'parking' => '3 Cars Open Lawn Parking',
                'is_featured' => false,
                'days_ago' => 2,
                'images' => [
                    '/images/properties/jds-0011.jpg',
                    '/images/hero/hero-land.jpg',
                    '/images/categories/independent-houses.jpg',
                ],
                'amenities' => ['clear-title', 'borewell-water', 'electricity-pole', 'landscaped-garden', 'security-cctv'],
                'translations' => [
                    'en' => [
                        'title' => 'Scenic 3 BHK Weekend Farmhouse Estate in Igatpuri',
                        'slug' => 'scenic-3-bhk-weekend-farmhouse-igatpuri-jds-0011',
                        'description' => 'Sample showcase listing: Tranquil furnished weekend farmhouse set on 15,000 sq.ft orchard grounds overlooking Sahyadri misty peaks.',
                    ],
                    'mr' => [
                        'title' => 'इगतपुरी येथे निसर्गरम्य ३ बीएचके फार्महाऊस इस्टेट',
                        'slug' => 'weekend-farmhouse-igatpuri-mr-jds-0011',
                        'description' => 'नमुना यादी: १५,००० चौ.फूट जागेत हिरव्यागार फळबागेसह सुसज्ज ३ बीएचके फार्महाऊस.',
                    ],
                    'hi' => [
                        'title' => 'इगतपुरी में सुंदर 3 BHK वीकेंड फार्महाउस एस्टेट',
                        'slug' => 'weekend-farmhouse-igatpuri-hi-jds-0011',
                        'description' => 'सैंपल प्रॉपर्टी: 15,000 वर्ग फीट हरे-भरे परिसर और सह्याद्री दृश्य के साथ सुसज्जित 3 BHK फार्महाउस।',
                    ],
                ],
            ],
            [
                'property_code' => 'JDS-0012',
                'listing_type' => Property::LISTING_SALE,
                'category_slug' => 'na-plot',
                'location_slug' => 'gangapur-road-nashik',
                'price' => 4800000,
                'price_unit' => 'total',
                'land_area' => 2800,
                'land_area_unit' => 'sq_ft',
                'road_access' => '40 ft Concrete Colony Avenue',
                'land_type' => 'Gated Collector NA Residential Plot',
                'water_availability' => 'Corporation Tap + Common Borewell',
                'electricity_availability' => 'Underground Feeder Pillar',
                'land_documents_info' => 'NMRDA / PMRDA Sanctioned Layout & 7/12',
                'is_featured' => false,
                'days_ago' => 1,
                'images' => [
                    '/images/properties/jds-0012.jpg',
                    '/images/categories/residential-plots.jpg',
                    '/images/hero/hero-land.jpg',
                ],
                'amenities' => ['clear-title', 'highway-road-touch', 'electricity-pole', 'landscaped-garden'],
                'translations' => [
                    'en' => [
                        'title' => 'Gated 2800 Sq.Ft Residential Corner Plot on Gangapur Road',
                        'slug' => 'gated-2800-sqft-residential-plot-gangapur-road-jds-0012',
                        'description' => 'Sample showcase listing: Ready-for-construction east-north corner residential plot inside an established gated layout with internal concrete roads and streetlights.',
                    ],
                    'mr' => [
                        'title' => 'गंगापूर रोड येथे २८०० चौ.फूट कॉर्नर निवासी एन.ए. प्लॉट',
                        'slug' => 'residential-corner-plot-gangapur-road-mr-jds-0012',
                        'description' => 'नमुना यादी: सिमेंट रस्ते, स्ट्रीट लाईट्स आणि स्पष्ट कागदपत्रांसह गेटेड लेआउटमधील कॉर्नर निवासी प्लॉट.',
                    ],
                    'hi' => [
                        'title' => 'गंगापुर रोड पर 2800 वर्ग फीट गेटेड रेजिडेंशियल कॉर्नर प्लॉट',
                        'slug' => 'residential-corner-plot-gangapur-road-hi-jds-0012',
                        'description' => 'सैंपल प्रॉपर्टी: कंक्रीट रोड, स्ट्रीट लाइट और स्पष्ट दस्तावेजों के साथ गेटेड कॉलोनी में ईस्ट-नॉर्थ कॉर्नर प्लॉट।',
                    ],
                ],
            ],
        ];
    }
}
