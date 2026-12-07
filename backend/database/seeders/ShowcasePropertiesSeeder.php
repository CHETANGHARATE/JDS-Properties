<?php

namespace Database\Seeders;

use App\Models\Amenity;
use App\Models\Location;
use App\Models\Property;
use App\Models\PropertyCategory;
use Illuminate\Database\Seeder;

/**
 * DEVELOPMENT-ONLY SHOWCASE SAMPLE SEEDER.
 * Adds additional sample listings (`JDS-0007`..`JDS-0012`) alongside `DemoDataSeeder`
 * so Featured Properties (`JDS-0001`..`JDS-0006`) and Latest Properties (`JDS-0007`..`JDS-0012`)
 * display distinct curated collections without overwriting genuine user-created records.
 */
class ShowcasePropertiesSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->isProduction()) {
            $this->command?->warn('ShowcasePropertiesSeeder skipped in production environment.');
            return;
        }

        // Ensure Featured collection has 6 distinct older showcase properties
        Property::query()
            ->whereIn('property_code', ['JDS-0001', 'JDS-0002', 'JDS-0003', 'JDS-0004', 'JDS-0005', 'JDS-0006'])
            ->whereNull('created_by')
            ->get()
            ->each(function (Property $p, int $idx): void {
                $p->update([
                    'is_featured' => true,
                    'published_at' => now()->subDays(15 - $idx),
                ]);
            });

        $categories = PropertyCategory::query()->get()->keyBy('slug');
        $locations = Location::query()->get()->keyBy('slug');
        $amenities = Amenity::query()->get()->keyBy('slug');

        $showcaseListings = [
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
                'days_ago' => 6,
                'amenities' => ['covered-parking', '24x7-water', 'power-backup', 'security-cctv', 'lift', 'landscaped-garden'],
                'translations' => [
                    'en' => [
                        'title' => '3 BHK Premium Residence in Kothrud, Pune',
                        'slug' => '3-bhk-premium-residence-kothrud-pune-jds-0007',
                        'description' => 'Sample listing: Contemporary 3 BHK apartment in a prime residential enclave of Kothrud with panoramic hills view, landscaped podium, and metro proximity.',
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
                'days_ago' => 5,
                'amenities' => ['covered-parking', '24x7-water', 'power-backup', 'security-cctv', 'landscaped-garden'],
                'translations' => [
                    'en' => [
                        'title' => '4 BHK Coastal Luxury Pool Villa in Alibaug',
                        'slug' => '4-bhk-coastal-luxury-pool-villa-alibaug-jds-0008',
                        'description' => 'Sample listing: Architectural 4 BHK designer villa near Mandwa Jetty featuring a private plunge pool, courtyard deck, and lush palm estate.',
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
                'days_ago' => 4,
                'amenities' => ['covered-parking', 'power-backup', 'security-cctv', 'lift'],
                'translations' => [
                    'en' => [
                        'title' => 'Grade-A Commercial Corporate Suite in Andheri West',
                        'slug' => 'commercial-corporate-suite-andheri-west-mumbai-jds-0009',
                        'description' => 'Sample listing: High-visibility commercial office suite off Link Road, Andheri West with glass facade, executive lobby, and seamless metro connectivity.',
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
                'days_ago' => 3,
                'amenities' => ['covered-parking', '24x7-water', 'power-backup', 'landscaped-garden', 'clear-title'],
                'translations' => [
                    'en' => [
                        'title' => '3 BHK Independent Garden Bungalow in Dharampeth, Nagpur',
                        'slug' => '3-bhk-independent-bungalow-dharampeth-nagpur-jds-0010',
                        'description' => 'Sample listing: Refined independent 3 BHK bungalow in Nagpur’s sought-after Dharampeth neighborhood featuring teakwood finishes and private lawn.',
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
                'days_ago' => 2,
                'amenities' => ['clear-title', 'borewell-water', 'electricity-pole', 'landscaped-garden', 'security-cctv'],
                'translations' => [
                    'en' => [
                        'title' => 'Scenic 3 BHK Weekend Farmhouse Estate in Igatpuri',
                        'slug' => 'scenic-3-bhk-weekend-farmhouse-igatpuri-jds-0011',
                        'description' => 'Sample listing: Tranquil furnished weekend farmhouse set on 15,000 sq.ft orchard grounds overlooking Sahyadri misty peaks.',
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
                'days_ago' => 1,
                'amenities' => ['clear-title', 'highway-road-touch', 'electricity-pole', 'landscaped-garden'],
                'translations' => [
                    'en' => [
                        'title' => 'Gated 2800 Sq.Ft Residential Corner Plot on Gangapur Road',
                        'slug' => 'gated-2800-sqft-residential-plot-gangapur-road-jds-0012',
                        'description' => 'Sample listing: Ready-for-construction east-north corner residential plot inside an established gated layout with internal concrete roads and streetlights.',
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

        foreach ($showcaseListings as $item) {
            $category = $categories->get($item['category_slug']);
            $location = $locations->get($item['location_slug']);
            if (! $category || ! $location) {
                continue;
            }

            $existing = Property::query()->where('property_code', $item['property_code'])->first();
            if ($existing && $existing->created_by !== null) {
                continue;
            }

            $property = Property::updateOrCreate(
                ['property_code' => $item['property_code']],
                [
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
                    'is_featured' => false,
                    'published_at' => now()->subDays((int) $item['days_ago']),
                ]
            );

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
        }
    }
}
