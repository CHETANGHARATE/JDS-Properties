<?php

namespace Database\Seeders;

use App\Models\EmailSetting;
use App\Models\WebsitePage;
use App\Models\WebsiteSetting;
use Illuminate\Database\Seeder;

class WebsiteContentSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            // Brand & General (editable from Admin Dashboard)
            ['key' => 'company_name', 'group' => 'brand', 'value' => 'JDS Properties', 'public' => true],
            ['key' => 'tagline', 'group' => 'brand', 'value' => 'Building Trust, Creating Opportunities.', 'public' => true],
            ['key' => 'logo_url', 'group' => 'brand', 'value' => '', 'public' => true],
            ['key' => 'favicon_url', 'group' => 'brand', 'value' => '', 'public' => true],

            // Contact Placeholders (do not invent real numbers or addresses)
            ['key' => 'contact_phone', 'group' => 'contact', 'value' => '', 'public' => true],
            ['key' => 'whatsapp_number', 'group' => 'contact', 'value' => '', 'public' => true],
            ['key' => 'contact_email', 'group' => 'contact', 'value' => '', 'public' => true],
            ['key' => 'office_address', 'group' => 'contact', 'value' => 'Maharashtra, India (Update full office address in Admin Settings)', 'public' => true],
            ['key' => 'business_hours', 'group' => 'contact', 'value' => 'Mon - Sat: 10:00 AM - 7:00 PM', 'public' => true],
            ['key' => 'google_maps_url', 'group' => 'contact', 'value' => '', 'public' => true],

            // Social Links (empty until supplied in Admin Settings)
            ['key' => 'facebook_url', 'group' => 'social', 'value' => '', 'public' => true],
            ['key' => 'instagram_url', 'group' => 'social', 'value' => '', 'public' => true],
            ['key' => 'youtube_url', 'group' => 'social', 'value' => '', 'public' => true],

            // Localization & SEO
            ['key' => 'default_language', 'group' => 'localization', 'value' => 'en', 'public' => true],
            ['key' => 'enabled_languages', 'group' => 'localization', 'value' => json_encode(['en', 'mr', 'hi']), 'public' => true],
            ['key' => 'default_seo_title', 'group' => 'seo', 'value' => 'JDS Properties | Building Trust, Creating Opportunities.', 'public' => true],
            ['key' => 'default_seo_description', 'group' => 'seo', 'value' => 'Explore residential, commercial, agricultural land, NA plots, and premium property opportunities across Maharashtra with JDS Properties.', 'public' => true],
            ['key' => 'footer_about_text', 'group' => 'footer', 'value' => 'JDS Properties connects property buyers, sellers, owners, tenants, and investors with verified real estate opportunities across Maharashtra.', 'public' => true],
        ];

        foreach ($settings as $item) {
            WebsiteSetting::updateOrCreate(
                ['setting_key' => $item['key']],
                [
                    'setting_group' => $item['group'],
                    'value' => $item['value'],
                    'is_public' => $item['public'],
                ]
            );
        }

        if (EmailSetting::query()->count() === 0) {
            EmailSetting::create([
                'mailer' => 'smtp',
                'host' => null,
                'port' => 587,
                'username' => null,
                'password_encrypted' => null,
                'encryption' => 'tls',
                'from_address' => null,
                'from_name' => 'JDS Properties',
                'admin_recipients' => [],
                'send_customer_ack' => false,
                'is_active' => false,
            ]);
        }

        $pages = [
            'home' => [
                'en' => [
                    'title' => 'JDS Properties — Home',
                    'seo_title' => 'JDS Properties | Find Your Perfect Property in Maharashtra',
                    'seo_description' => 'Explore residential, commercial, agricultural land, NA plots, and premium property opportunities with trusted real estate assistance.',
                    'content_json' => [
                        'hero_headline' => 'Find Your Perfect Property with JDS Properties.',
                        'hero_subtext' => 'Explore residential, commercial, agricultural land and premium property opportunities with trusted real estate assistance.',
                        'about_heading' => 'About JDS Properties',
                        'about_summary' => 'JDS Properties is a real estate company committed to providing reliable, transparent and professional property services across Maharashtra.',
                        'cta_headline' => "Let's Find the Right Property for You!",
                    ],
                ],
                'mr' => [
                    'title' => 'जेडीएस प्रॉपर्टीज — मुख्यपृष्ठ',
                    'seo_title' => 'जेडीएस प्रॉपर्टीज | महाराष्ट्रातील विश्वासार्ह रिअल इस्टेट सेवा',
                    'seo_description' => 'निवासी, व्यावसायिक, शेतजमीन, एन.ए. प्लॉट्स आणि प्रीमियम मालमत्ता संधी विश्वासार्ह मार्गदर्शनासह शोधा.',
                    'content_json' => [
                        'hero_headline' => 'जेडीएस प्रॉपर्टीजसह तुमची परिपूर्ण मालमत्ता शोधा.',
                        'hero_subtext' => 'विश्वासार्ह रिअल इस्टेट मार्गदर्शनासह निवासी, व्यावसायिक, शेतजमीन आणि प्रीमियम मालमत्तेच्या संधी एक्सप्लोर करा.',
                        'about_heading' => 'जेडीएस प्रॉपर्टीज बद्दल',
                        'about_summary' => 'जेडीएस प्रॉपर्टीज ही महाराष्ट्रात विश्वासार्ह, पारदर्शक आणि व्यावसायिक रिअल इस्टेट सेवा देणारी कंपनी आहे.',
                        'cta_headline' => 'चला, तुमच्यासाठी योग्य मालमत्ता शोधूया!',
                    ],
                ],
                'hi' => [
                    'title' => 'जेडीएस प्रॉपर्टीज — होम',
                    'seo_title' => 'जेडीएस प्रॉपर्टीज | महाराष्ट्र में विश्वसनीय रियल एस्टेट सेवाएं',
                    'seo_description' => 'विश्वसनीय रियल एस्टेट सहायता के साथ आवासीय, व्यावसायिक, कृषि भूमि और प्रीमियम संपत्ति के अवसर खोजें।',
                    'content_json' => [
                        'hero_headline' => 'जेडीएस प्रॉपर्टीज के साथ अपनी सही संपत्ति खोजें।',
                        'hero_subtext' => 'विश्वसनीय रियल एस्टेट मार्गदर्शन के साथ आवासीय, व्यावसायिक, कृषि भूमि और प्रीमियम संपत्ति के अवसर देखें।',
                        'about_heading' => 'जेडीएस प्रॉपर्टीज के बारे में',
                        'about_summary' => 'जेडीएस प्रॉपर्टीज महाराष्ट्र में विश्वसनीय, पारदर्शी और पेशेवर रियल एस्टेट सेवाएं प्रदान करने के लिए प्रतिबद्ध है।',
                        'cta_headline' => 'आइए, आपके लिए सही संपत्ति खोजें!',
                    ],
                ],
            ],
            'about_us' => [
                'en' => [
                    'title' => 'About Us',
                    'seo_title' => 'About JDS Properties | Building Trust, Creating Opportunities',
                    'seo_description' => 'Learn about JDS Properties, our vision, mission, core values, and residential, commercial, and land property services.',
                    'content_json' => [
                        'intro_title' => 'JDS Properties – Building Trust, Creating Opportunities.',
                        'intro_body' => 'JDS Properties is a real estate company committed to providing reliable, transparent and professional property services. We aim to connect buyers, sellers, property owners, tenants and investors with suitable real estate opportunities across flats, apartments, bungalows, villas, commercial properties, agricultural land, NA plots, farmhouse plots and farmhouses.',
                        'vision' => 'To establish JDS Properties as a trusted, reputed and customer-focused brand in the real estate industry.',
                        'mission' => [
                            'Provide suitable property options.',
                            'Make buying, selling and renting simple.',
                            'Offer diverse land and plot opportunities.',
                            'Provide residential and commercial solutions.',
                            'Guide customers throughout their property journey.',
                            'Build long-term customer relationships.',
                        ],
                        'core_values' => [
                            'Trust & Transparency',
                            'Customer Satisfaction',
                            'Integrity',
                            'Quality & Reliability',
                            'Commitment',
                            'Professionalism',
                        ],
                    ],
                ],
                'mr' => [
                    'title' => 'आमच्याबद्दल',
                    'seo_title' => 'जेडीएस प्रॉपर्टीज बद्दल | विश्वास आणि संधींची निर्मिती',
                    'seo_description' => 'जेडीएस प्रॉपर्टीजची दृष्टी, ध्येय, मूल्ये आणि आमच्या रिअल इस्टेट सेवांबद्दल जाणून घ्या.',
                    'content_json' => [
                        'intro_title' => 'जेडीएस प्रॉपर्टीज – विश्वास निर्माण करणे, संधी निर्माण करणे.',
                        'intro_body' => 'जेडीएस प्रॉपर्टीज विश्वसनीय, पारदर्शक आणि व्यावसायिक मालमत्ता सेवा देण्यासाठी कटिबद्ध आहे. आम्ही खरेदीदार, विक्रेते, मालक, भाडेकरू आणि गुंतवणूकदारांना योग्य मालमत्ता संधींशी जोडतो.',
                        'vision' => 'रिअल इस्टेट क्षेत्रात जेडीएस प्रॉपर्टीजला एक विश्वासार्ह, प्रतिष्ठित आणि ग्राहक-केंद्रित ब्रँड म्हणून प्रस्थापित करणे.',
                    ],
                ],
                'hi' => [
                    'title' => 'हमारे बारे में',
                    'seo_title' => 'जेडीएस प्रॉपर्टीज के बारे में | विश्वास और अवसरों का निर्माण',
                    'seo_description' => 'जेडीएस प्रॉपर्टीज के विज़न, मिशन, मूल्यों और रियल एस्टेट सेवाओं के बारे में जानें।',
                    'content_json' => [
                        'intro_title' => 'जेडीएस प्रॉपर्टीज – विश्वास का निर्माण, अवसरों का सृजन।',
                        'intro_body' => 'जेडीएस प्रॉपर्टीज विश्वसनीय, पारदर्शी और पेशेवर प्रॉपर्टी सेवाएं प्रदान करने के लिए प्रतिबद्ध है। हम खरीदारों, विक्रेताओं, मालिकों, किरायेदारों और निवेशकों को सही प्रॉपर्टी अवसरों से जोड़ते हैं।',
                        'vision' => 'रियल एस्टेट उद्योग में जेडीएस प्रॉपर्टीज को एक विश्वसनीय, प्रतिष्ठित और ग्राहक-केंद्रित ब्रांड के रूप में स्थापित करना।',
                    ],
                ],
            ],
            'privacy_policy' => [
                'en' => [
                    'title' => 'Privacy Policy',
                    'seo_title' => 'Privacy Policy | JDS Properties',
                    'seo_description' => 'Privacy policy detailing how JDS Properties handles enquiry submissions and contact information.',
                    'content_json' => [
                        'body' => 'JDS Properties respects your privacy. Information submitted via property enquiry, sell property, or contact forms (such as your name, mobile number, email address, and property preferences) is used solely by our authorized team to respond to your request and assist with your property requirements. We do not sell or publicly expose visitor enquiry records.',
                    ],
                ],
                'mr' => [
                    'title' => 'गोपनीयता धोरण',
                    'seo_title' => 'गोपनीयता धोरण | जेडीएस प्रॉपर्टीज',
                    'seo_description' => 'जेडीएस प्रॉपर्टीज तुमची चौकशी आणि संपर्क माहिती कशी सुरक्षित ठेवते ते जाणून घ्या.',
                    'content_json' => [
                        'body' => 'जेडीएस प्रॉपर्टीज तुमच्या गोपनीयतेचा आदर करते. चौकशी किंवा संपर्क फॉर्मद्वारे दिलेली माहिती केवळ आमच्या अधिकृत टीमद्वारे तुमच्या मालमत्ता गरजांसाठी वापरली जाते.',
                    ],
                ],
                'hi' => [
                    'title' => 'गोपनीयता नीति',
                    'seo_title' => 'गोपनीयता नीति | जेडीएस प्रॉपर्टीज',
                    'seo_description' => 'जानें कि जेडीएस प्रॉपर्टीज आपकी पूछताछ और संपर्क जानकारी की सुरक्षा कैसे करती है।',
                    'content_json' => [
                        'body' => 'जेडीएस प्रॉपर्टीज आपकी गोपनीयता का सम्मान करती है। पूछताछ या संपर्क फ़ॉर्म के माध्यम से दी गई जानकारी का उपयोग केवल हमारी अधिकृत टीम द्वारा आपकी संपत्ति आवश्यकताओं में सहायता के लिए किया जाता है।',
                    ],
                ],
            ],
            'terms_and_conditions' => [
                'en' => [
                    'title' => 'Terms & Conditions',
                    'seo_title' => 'Terms & Conditions | JDS Properties',
                    'seo_description' => 'Terms and conditions governing the use of the JDS Properties website and property listing information.',
                    'content_json' => [
                        'body' => 'Property listings, pricing, measurements, and specifications displayed on JDS Properties are provided for informational purposes and remain subject to final verification, title due diligence, and availability at the time of transaction. Submitting an enquiry or sell-property request does not constitute a binding contract.',
                    ],
                ],
                'mr' => [
                    'title' => 'नियम व अटी',
                    'seo_title' => 'नियम व अटी | जेडीएस प्रॉपर्टीज',
                    'seo_description' => 'जेडीएस प्रॉपर्टीज वेबसाइट वापरण्याचे नियम व अटी.',
                    'content_json' => [
                        'body' => 'वेबसाइटवर दर्शविलेली मालमत्तेची माहिती, किंमत आणि क्षेत्रफळ अंतिम कागदपत्रांच्या पडताळणीच्या अधीन असते.',
                    ],
                ],
                'hi' => [
                    'title' => 'नियम एवं शर्तें',
                    'seo_title' => 'नियम एवं शर्तें | जेडीएस प्रॉपर्टीज',
                    'seo_description' => 'जेडीएस प्रॉपर्टीज वेबसाइट के उपयोग के नियम और शर्तें।',
                    'content_json' => [
                        'body' => 'वेबसाइट पर प्रदर्शित संपत्ति विवरण, मूल्य और क्षेत्रफल अंतिम दस्तावेज़ सत्यापन और उपलब्धता के अधीन हैं।',
                    ],
                ],
            ],
            'contact_us' => [
                'en' => [
                    'title' => 'Contact Us',
                    'seo_title' => 'Contact JDS Properties | Maharashtra Real Estate Assistance',
                    'seo_description' => 'Get in touch with JDS Properties for buying, selling, renting, or land & plot enquiries across Maharashtra.',
                    'content_json' => [
                        'headline' => 'Connect with JDS Properties',
                        'subtext' => 'Reach out to our real estate advisory team for property visits, buying guidance, rentals, or land investments.',
                    ],
                ],
                'mr' => [
                    'title' => 'संपर्क साधा',
                    'seo_title' => 'संपर्क साधा | जेडीएस प्रॉपर्टीज',
                    'seo_description' => 'मालमत्ता खरेदी, विक्री, भाडे किंवा जमीन चौकशीसाठी जेडीएस प्रॉपर्टीजशी संपर्क साधा.',
                    'content_json' => [
                        'headline' => 'जेडीएस प्रॉपर्टीजशी संपर्क साधा',
                        'subtext' => 'साइट व्हिजिट, खरेदी, विक्री किंवा जमीन गुंतवणूक मार्गदर्शनासाठी आमच्या टीमशी संपर्क साधा.',
                    ],
                ],
                'hi' => [
                    'title' => 'संपर्क करें',
                    'seo_title' => 'संपर्क करें | जेडीएस प्रॉपर्टीज',
                    'seo_description' => 'संपत्ति खरीदने, बेचने, किराए या प्लॉट/भूमि पूछताछ के लिए जेडीएस प्रॉपर्टीज से संपर्क करें।',
                    'content_json' => [
                        'headline' => 'जेडीएस प्रॉपर्टीज से जुड़ें',
                        'subtext' => 'साइट विज़िट, खरीदारी, किराये या भूमि निवेश पर सलाह के लिए हमारी टीम से संपर्क करें।',
                    ],
                ],
            ],
        ];

        foreach ($pages as $pageKey => $translations) {
            $page = WebsitePage::updateOrCreate(
                ['page_key' => $pageKey],
                ['is_active' => true]
            );

            foreach ($translations as $locale => $data) {
                $page->translations()->updateOrCreate(
                    ['locale' => $locale],
                    $data
                );
            }
        }
    }
}
