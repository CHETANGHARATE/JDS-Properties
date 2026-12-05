<?php

namespace Database\Seeders;

use App\Models\Amenity;
use App\Models\Location;
use App\Models\PropertyCategory;
use Illuminate\Database\Seeder;

class TaxonomySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            [
                'slug' => 'flat',
                'category_group' => PropertyCategory::GROUP_RESIDENTIAL,
                'icon' => 'building',
                'sort_order' => 1,
                'translations' => [
                    'en' => ['name' => 'Flat', 'slug' => 'flat', 'description' => 'Modern residential flats across prime localities.'],
                    'mr' => ['name' => 'फ्लॅट', 'slug' => 'flat-mr', 'description' => 'प्रमुख परिसरातील आधुनिक निवासी फ्लॅट्स.'],
                    'hi' => ['name' => 'फ्लैट', 'slug' => 'flat-hi', 'description' => 'प्रमुख क्षेत्रों में आधुनिक आवासीय फ्लैट्स।'],
                ],
            ],
            [
                'slug' => 'apartment',
                'category_group' => PropertyCategory::GROUP_RESIDENTIAL,
                'icon' => 'building-2',
                'sort_order' => 2,
                'translations' => [
                    'en' => ['name' => 'Apartment', 'slug' => 'apartment', 'description' => 'Well-planned apartment residences with modern amenities.'],
                    'mr' => ['name' => 'अपार्टमेंट', 'slug' => 'apartment-mr', 'description' => 'आधुनिक सुविधांसह सुसज्ज अपार्टमेंट घरे.'],
                    'hi' => ['name' => 'अपार्टमेंट', 'slug' => 'apartment-hi', 'description' => 'आधुनिक सुविधाओं के साथ सुव्यवस्थित अपार्टमेंट।'],
                ],
            ],
            [
                'slug' => 'villa',
                'category_group' => PropertyCategory::GROUP_RESIDENTIAL,
                'icon' => 'home',
                'sort_order' => 3,
                'translations' => [
                    'en' => ['name' => 'Villa', 'slug' => 'villa', 'description' => 'Luxury private villas designed for refined living.'],
                    'mr' => ['name' => 'व्हिला', 'slug' => 'villa-mr', 'description' => 'लक्झरी आणि प्रशस्त खाजगी व्हिला.'],
                    'hi' => ['name' => 'विला', 'slug' => 'villa-hi', 'description' => 'शानदार जीवनशैली के लिए प्रीमियम निजी विला।'],
                ],
            ],
            [
                'slug' => 'bungalow',
                'category_group' => PropertyCategory::GROUP_RESIDENTIAL,
                'icon' => 'castle',
                'sort_order' => 4,
                'translations' => [
                    'en' => ['name' => 'Bungalow', 'slug' => 'bungalow', 'description' => 'Independent bungalows with spacious surroundings.'],
                    'mr' => ['name' => 'बंगला', 'slug' => 'bungalow-mr', 'description' => 'प्रशस्त परिसरासह स्वतंत्र बंगले.'],
                    'hi' => ['name' => 'बंगला', 'slug' => 'bungalow-hi', 'description' => 'खुले परिवेश के साथ स्वतंत्र बंगले।'],
                ],
            ],
            [
                'slug' => 'residential',
                'category_group' => PropertyCategory::GROUP_RESIDENTIAL,
                'icon' => 'house',
                'sort_order' => 5,
                'translations' => [
                    'en' => ['name' => 'Residential', 'slug' => 'residential', 'description' => 'Diverse residential homes for families and investors.'],
                    'mr' => ['name' => 'निवासी मालमत्ता', 'slug' => 'residential-mr', 'description' => 'कुटुंबे आणि गुंतवणूकदारांसाठी निवासी मालमत्ता.'],
                    'hi' => ['name' => 'आवासीय संपत्ति', 'slug' => 'residential-hi', 'description' => 'परिवारों और निवेशकों के लिए आवासीय संपत्तियाँ।'],
                ],
            ],
            [
                'slug' => 'commercial',
                'category_group' => PropertyCategory::GROUP_COMMERCIAL,
                'icon' => 'briefcase',
                'sort_order' => 6,
                'translations' => [
                    'en' => ['name' => 'Commercial', 'slug' => 'commercial', 'description' => 'Offices, retail shops, showrooms, and commercial spaces.'],
                    'mr' => ['name' => 'व्यावसायिक मालमत्ता', 'slug' => 'commercial-mr', 'description' => 'कार्यालये, दुकाने, शोरूम्स आणि व्यावसायिक जागा.'],
                    'hi' => ['name' => 'व्यावसायिक संपत्ति', 'slug' => 'commercial-hi', 'description' => 'कार्यालय, दुकानें, शोरूम और व्यावसायिक स्थान।'],
                ],
            ],
            [
                'slug' => 'agricultural-land',
                'category_group' => PropertyCategory::GROUP_LAND,
                'icon' => 'trees',
                'sort_order' => 7,
                'translations' => [
                    'en' => ['name' => 'Agricultural Land', 'slug' => 'agricultural-land', 'description' => 'Fertile agricultural land and investment acreage across Maharashtra.'],
                    'mr' => ['name' => 'शेतजमीन', 'slug' => 'agricultural-land-mr', 'description' => 'महाराष्ट्रातील सुपीक शेतजमीन आणि गुंतवणूक संधी.'],
                    'hi' => ['name' => 'कृषि भूमि', 'slug' => 'agricultural-land-hi', 'description' => 'महाराष्ट्र में उपजाऊ कृषि भूमि और निवेश के अवसर।'],
                ],
            ],
            [
                'slug' => 'na-plot',
                'category_group' => PropertyCategory::GROUP_LAND,
                'icon' => 'map-pin',
                'sort_order' => 8,
                'translations' => [
                    'en' => ['name' => 'NA Plot', 'slug' => 'na-plot', 'description' => 'Non-agricultural plots with clear title and road connectivity.'],
                    'mr' => ['name' => 'एन.ए. प्लॉट', 'slug' => 'na-plot-mr', 'description' => 'स्पष्ट टायटल आणि रस्त्याच्या सुविधेसह एन.ए. प्लॉट्स.'],
                    'hi' => ['name' => 'एनए प्लॉट', 'slug' => 'na-plot-hi', 'description' => 'स्पष्ट स्वामित्व और सड़क संपर्क वाले एनए प्लॉट्स।'],
                ],
            ],
            [
                'slug' => 'farmhouse-plot',
                'category_group' => PropertyCategory::GROUP_LAND,
                'icon' => 'mountain',
                'sort_order' => 9,
                'translations' => [
                    'en' => ['name' => 'Farmhouse Plot', 'slug' => 'farmhouse-plot', 'description' => 'Scenic weekend getaway plots ideal for custom farmhouses.'],
                    'mr' => ['name' => 'फार्महाऊस प्लॉट', 'slug' => 'farmhouse-plot-mr', 'description' => 'निसर्गरम्य परिसरात फार्महाऊससाठी आदर्श प्लॉट्स.'],
                    'hi' => ['name' => 'फार्महाउस प्लॉट', 'slug' => 'farmhouse-plot-hi', 'description' => 'प्रकृति के बीच फार्महाउस बनाने के लिए आदर्श प्लॉट्स।'],
                ],
            ],
            [
                'slug' => 'farmhouse',
                'category_group' => PropertyCategory::GROUP_LAND,
                'icon' => 'tent',
                'sort_order' => 10,
                'translations' => [
                    'en' => ['name' => 'Farmhouse', 'slug' => 'farmhouse', 'description' => 'Ready farmhouses offering peace, privacy, and greenery.'],
                    'mr' => ['name' => 'फार्महाऊस', 'slug' => 'farmhouse-mr', 'description' => 'शांत आणि निसर्गरम्य वातावरणातील तयार फार्महाऊस.'],
                    'hi' => ['name' => 'फार्महाउस', 'slug' => 'farmhouse-hi', 'description' => 'शांत और हरियाली से भरपूर तैयार फार्महाउस।'],
                ],
            ],
        ];

        foreach ($categories as $item) {
            $category = PropertyCategory::updateOrCreate(
                ['slug' => $item['slug']],
                [
                    'category_group' => $item['category_group'],
                    'icon' => $item['icon'],
                    'sort_order' => $item['sort_order'],
                    'is_active' => true,
                ]
            );

            foreach ($item['translations'] as $locale => $trans) {
                $category->translations()->updateOrCreate(
                    ['locale' => $locale],
                    $trans
                );
            }
        }

        $amenities = [
            ['slug' => 'covered-parking', 'icon' => 'car', 'group' => 'residential', 'en' => 'Covered Parking', 'mr' => 'कव्हर्ड पार्किंग', 'hi' => 'कवर्ड पार्किंग'],
            ['slug' => '24x7-water', 'icon' => 'droplets', 'group' => 'general', 'en' => '24x7 Water Supply', 'mr' => '२४ तास पाणीपुरवठा', 'hi' => '24x7 पानी की आपूर्ति'],
            ['slug' => 'power-backup', 'icon' => 'zap', 'group' => 'general', 'en' => 'Power Backup', 'mr' => 'पॉवर बॅकअप', 'hi' => 'पावर बैकअप'],
            ['slug' => 'security-cctv', 'icon' => 'shield-check', 'group' => 'residential', 'en' => '24x7 Security & CCTV', 'mr' => '२४ तास सुरक्षा व सीसीटीव्ही', 'hi' => '24x7 सुरक्षा व सीसीटीवी'],
            ['slug' => 'lift', 'icon' => 'arrow-up-down', 'group' => 'residential', 'en' => 'Elevator / Lift', 'mr' => 'लिफ्ट सुविधा', 'hi' => 'लिफ्ट सुविधा'],
            ['slug' => 'landscaped-garden', 'icon' => 'flower-2', 'group' => 'residential', 'en' => 'Landscaped Garden', 'mr' => 'सुंदर बगीचा', 'hi' => 'लैंडस्केप गार्डन'],
            ['slug' => 'clear-title', 'icon' => 'file-check', 'group' => 'land', 'en' => 'Clear Title / 7/12 Extract', 'mr' => 'स्पष्ट टायटल / ७/१२ उतारा', 'hi' => 'स्पष्ट स्वामित्व / 7/12 दस्तावेज'],
            ['slug' => 'highway-road-touch', 'icon' => 'route', 'group' => 'land', 'en' => 'Road Touch Access', 'mr' => 'मुख्य रस्त्यालगत', 'hi' => 'मुख्य सड़क से जुड़ाव'],
            ['slug' => 'borewell-water', 'icon' => 'waves', 'group' => 'land', 'en' => 'Borewell / Well Water', 'mr' => 'बोअरवेल / विहीर पाणी', 'hi' => 'बोरवेल / कुआं पानी'],
            ['slug' => 'electricity-pole', 'icon' => 'plug', 'group' => 'land', 'en' => 'Electricity Connection', 'mr' => 'वीज जोडणी उपलब्ध', 'hi' => 'बिजली कनेक्शन उपलब्ध'],
        ];

        foreach ($amenities as $index => $item) {
            $amenity = Amenity::updateOrCreate(
                ['slug' => $item['slug']],
                [
                    'icon' => $item['icon'],
                    'category_group' => $item['group'],
                    'sort_order' => $index + 1,
                    'is_active' => true,
                ]
            );

            foreach (['en', 'mr', 'hi'] as $locale) {
                $amenity->translations()->updateOrCreate(
                    ['locale' => $locale],
                    ['name' => $item[$locale]]
                );
            }
        }

        $locations = [
            ['name' => 'Gangapur Road, Nashik', 'area_locality' => 'Gangapur Road', 'city' => 'Nashik', 'district' => 'Nashik', 'pin_code' => '422013', 'slug' => 'gangapur-road-nashik'],
            ['name' => 'Igatpuri, Nashik', 'area_locality' => 'Igatpuri', 'city' => 'Igatpuri', 'district' => 'Nashik', 'pin_code' => '422403', 'slug' => 'igatpuri-nashik'],
            ['name' => 'Kothrud, Pune', 'area_locality' => 'Kothrud', 'city' => 'Pune', 'district' => 'Pune', 'pin_code' => '411038', 'slug' => 'kothrud-pune'],
            ['name' => 'Baner, Pune', 'area_locality' => 'Baner', 'city' => 'Pune', 'district' => 'Pune', 'pin_code' => '411045', 'slug' => 'baner-pune'],
            ['name' => 'Lonavala, Pune', 'area_locality' => 'Lonavala', 'city' => 'Lonavala', 'district' => 'Pune', 'pin_code' => '410401', 'slug' => 'lonavala-pune'],
            ['name' => 'Thane West, Thane', 'area_locality' => 'Ghodbunder Road', 'city' => 'Thane', 'district' => 'Thane', 'pin_code' => '400607', 'slug' => 'thane-west-thane'],
            ['name' => 'Karjat, Raigad', 'area_locality' => 'Karjat', 'city' => 'Karjat', 'district' => 'Raigad', 'pin_code' => '410201', 'slug' => 'karjat-raigad'],
            ['name' => 'Alibaug, Raigad', 'area_locality' => 'Alibaug', 'city' => 'Alibaug', 'district' => 'Raigad', 'pin_code' => '402201', 'slug' => 'alibaug-raigad'],
            ['name' => 'Andheri West, Mumbai', 'area_locality' => 'Andheri West', 'city' => 'Mumbai', 'district' => 'Mumbai Suburban', 'pin_code' => '400053', 'slug' => 'andheri-west-mumbai'],
            ['name' => 'Dharampeth, Nagpur', 'area_locality' => 'Dharampeth', 'city' => 'Nagpur', 'district' => 'Nagpur', 'pin_code' => '440010', 'slug' => 'dharampeth-nagpur'],
        ];

        foreach ($locations as $loc) {
            Location::updateOrCreate(
                ['slug' => $loc['slug']],
                array_merge($loc, ['state' => 'Maharashtra', 'is_active' => true])
            );
        }
    }
}
