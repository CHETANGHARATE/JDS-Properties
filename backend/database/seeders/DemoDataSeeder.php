<?php

namespace Database\Seeders;

use App\Models\Amenity;
use App\Models\Enquiry;
use App\Models\Location;
use App\Models\Property;
use App\Models\PropertyCategory;
use Illuminate\Database\Seeder;

/**
 * DEVELOPMENT-ONLY DEMO DATA SEEDER.
 * Do NOT run in production. Clearly marked sample listings for local UI & filter testing.
 */
class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->isProduction()) {
            $this->command?->warn('DemoDataSeeder skipped in production environment.');
            return;
        }

        $categories = PropertyCategory::query()->get()->keyBy('slug');
        $locations = Location::query()->get()->keyBy('slug');
        $amenities = Amenity::query()->get()->keyBy('slug');

        $demoListings = [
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
                'amenities' => ['covered-parking', '24x7-water', 'power-backup', 'security-cctv', 'lift'],
                'translations' => [
                    'en' => [
                        'title' => '2 BHK Spacious Flat on Gangapur Road, Nashik',
                        'slug' => '2-bhk-spacious-flat-gangapur-road-nashik-jds-0001',
                        'description' => 'Well-ventilated 2 BHK residence with east-facing balcony, modern modular kitchen, covered parking, and quick access to schools and colleges.',
                    ],
                    'mr' => [
                        'title' => 'गंगापूर रोड, नाशिक येथे प्रशस्त २ बीएचके फ्लॅट',
                        'slug' => '2-bhk-flat-gangapur-road-nashik-mr-jds-0001',
                        'description' => 'पूर्वमुखी बाल्कनी, मॉड्युलर किचन आणि कव्हर्ड पार्किंगसह प्रशस्त २ बीएचके घर.',
                    ],
                    'hi' => [
                        'title' => 'गंगापुर रोड, नाशिक में विशाल 2 BHK फ्लैट',
                        'slug' => '2-bhk-flat-gangapur-road-nashik-hi-jds-0001',
                        'description' => 'पूर्वमुखी बालकनी, मॉड्यूलर किचन और कवर्ड पार्किंग के साथ सुसज्जित 2 BHK आवास।',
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
                'amenities' => ['covered-parking', '24x7-water', 'power-backup', 'security-cctv', 'landscaped-garden'],
                'translations' => [
                    'en' => [
                        'title' => '4 BHK Luxury Valley View Villa in Lonavala',
                        'slug' => '4-bhk-luxury-valley-view-villa-lonavala-jds-0002',
                        'description' => 'Elegant 4 BHK furnished villa surrounded by Sahyadri greenery, featuring a landscaped lawn and private terrace.',
                    ],
                    'mr' => [
                        'title' => 'लोणावळा येथे ४ बीएचके लक्झरी व्हिला',
                        'slug' => '4-bhk-villa-lonavala-mr-jds-0002',
                        'description' => 'निसर्गरम्य सह्याद्रीच्या कुशीत सुंदर बगीचा आणि प्रशस्त टेरेससह ४ बीएचके व्हिला.',
                    ],
                    'hi' => [
                        'title' => 'लोनावला में 4 BHK लग्जरी वैली व्यू विला',
                        'slug' => '4-bhk-villa-lonavala-hi-jds-0002',
                        'description' => 'सह्याद्री की हरियाली के बीच निजी लॉन और टेरेस के साथ सुसज्जित 4 BHK विला।',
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
                'amenities' => ['covered-parking', 'power-backup', 'security-cctv', 'lift'],
                'translations' => [
                    'en' => [
                        'title' => 'Furnished Commercial Office Space in Baner, Pune',
                        'slug' => 'furnished-commercial-office-baner-pune-jds-0003',
                        'description' => 'Ready-to-move commercial office on main Baner High Street with conference room, cabins, and power backup.',
                    ],
                    'mr' => [
                        'title' => 'बाणेर, पुणे येथे सुसज्ज व्यावसायिक कार्यालय',
                        'slug' => 'commercial-office-baner-pune-mr-jds-0003',
                        'description' => 'बाणेर मुख्य रस्त्यावर कॉन्फरन्स रूम आणि पॉवर बॅकअपसह तयार व्यावसायिक ऑफिस.',
                    ],
                    'hi' => [
                        'title' => 'बानेर, पुणे में सुसज्जित व्यावसायिक कार्यालय',
                        'slug' => 'commercial-office-baner-pune-hi-jds-0003',
                        'description' => 'बानेर मुख्य मार्ग पर कॉन्फ्रेंस रूम और पावर बैकअप के साथ रेडी-टू-मूव ऑफिस स्पेस।',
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
                'is_featured' => false,
                'amenities' => ['clear-title', 'highway-road-touch', 'electricity-pole'],
                'translations' => [
                    'en' => [
                        'title' => '4000 Sq.Ft Clear Title NA Plot in Igatpuri',
                        'slug' => '4000-sqft-clear-title-na-plot-igatpuri-jds-0004',
                        'description' => 'Corner NA plot near Mumbai-Nashik Highway with compound demarcation, water line, and scenic mountain views.',
                    ],
                    'mr' => [
                        'title' => 'इगतपुरी येथे ४००० चौ.फूट क्लिअर टायटल एन.ए. प्लॉट',
                        'slug' => 'na-plot-igatpuri-mr-jds-0004',
                        'description' => 'मुंबई-नाशिक महामार्गाजवळ स्वतंत्र ७/१२ आणि पाणी-वीज सुविधेसह एन.ए. प्लॉट.',
                    ],
                    'hi' => [
                        'title' => 'इगतपुरी में 4000 वर्ग फीट क्लियर टाइटल एनए प्लॉट',
                        'slug' => 'na-plot-igatpuri-hi-jds-0004',
                        'description' => 'मुंबई-नाशिक हाईवे के पास पानी व बिजली सुविधा सहित क्लियर टाइटल एनए प्लॉट।',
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
                'amenities' => ['clear-title', 'highway-road-touch', 'borewell-water', 'electricity-pole'],
                'translations' => [
                    'en' => [
                        'title' => '3.5 Acre Fertile Agricultural Land in Karjat',
                        'slug' => '3-5-acre-fertile-agricultural-land-karjat-jds-0005',
                        'description' => 'Flat fertile agricultural parcel with highway touch access, abundant borewell water, and 3-phase electricity.',
                    ],
                    'mr' => [
                        'title' => 'कर्जत येथे ३.५ एकर सुपीक शेतजमीन',
                        'slug' => 'agricultural-land-karjat-mr-jds-0005',
                        'description' => 'मुख्य रस्त्यालगत, मुबलक पाणी आणि ३-फेज वीज जोडणीसह ३.५ एकर सुपीक शेतजमीन.',
                    ],
                    'hi' => [
                        'title' => 'कर्जत में 3.5 एकड़ उपजाऊ कृषि भूमि',
                        'slug' => 'agricultural-land-karjat-hi-jds-0005',
                        'description' => 'मुख्य सड़क से जुड़ी हुई, बोरवेल पानी और 3-फेज बिजली के साथ 3.5 एकड़ उपजाऊ कृषि भूमि।',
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
                'is_featured' => false,
                'amenities' => ['covered-parking', '24x7-water', 'security-cctv', 'lift', 'landscaped-garden'],
                'translations' => [
                    'en' => [
                        'title' => '2 BHK High-Rise Apartment for Rent in Thane West',
                        'slug' => '2-bhk-apartment-rent-thane-west-jds-0006',
                        'description' => 'Modern gated-community 2 BHK apartment on Ghodbunder Road with clubhouse access, lift, and 24x7 security.',
                    ],
                    'mr' => [
                        'title' => 'ठाणे पश्चिम येथे भाड्याने २ बीएचके अपार्टमेंट',
                        'slug' => '2-bhk-apartment-rent-thane-mr-jds-0006',
                        'description' => 'घोडबंदर रोडवरील सुरक्षित गेटेड कम्युनिटीमध्ये आधुनिक २ बीएचके अपार्टमेंट भाड्याने उपलब्ध.',
                    ],
                    'hi' => [
                        'title' => 'ठाणे पश्चिम में किराए के लिए 2 BHK अपार्टमेंट',
                        'slug' => '2-bhk-apartment-rent-thane-hi-jds-0006',
                        'description' => 'घोड़बंदर रोड पर सुरक्षित गेटेड सोसाइटी में आधुनिक 2 BHK अपार्टमेंट किराए के लिए उपलब्ध।',
                    ],
                ],
            ],
        ];

        foreach ($demoListings as $item) {
            $category = $categories->get($item['category_slug']);
            $location = $locations->get($item['location_slug']);
            if (! $category || ! $location) {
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
                    'is_featured' => $item['is_featured'],
                    'published_at' => now(),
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

        if (Enquiry::query()->count() === 0) {
            $firstProperty = Property::query()->where('property_code', 'JDS-0001')->first();
            Enquiry::create([
                'reference_number' => 'ENQ-' . now()->format('Ym') . '-0001',
                'enquiry_type' => Enquiry::TYPE_BUY,
                'property_id' => $firstProperty?->id,
                'property_code_snapshot' => $firstProperty?->property_code,
                'property_title_snapshot' => '2 BHK Spacious Flat on Gangapur Road, Nashik',
                'property_url_snapshot' => '/en/property/2-bhk-spacious-flat-gangapur-road-nashik-jds-0001',
                'full_name' => 'Demo Visitor (Sample Lead)',
                'mobile_number' => '+919000000001',
                'email' => 'demo.visitor@example.test',
                'preferred_contact_method' => 'call',
                'preferred_location' => 'Nashik',
                'budget_max' => 7000000,
                'message' => 'Sample development enquiry for CRM testing.',
                'source_page' => '/en/property/2-bhk-spacious-flat-gangapur-road-nashik-jds-0001',
                'preferred_language' => 'en',
                'status' => Enquiry::STATUS_NEW,
            ]);
        }
    }
}
