import { count } from 'drizzle-orm';
import { db } from './index.ts';
import {
  galleryItems,
  packages,
  services,
  shortVideos,
  siteSettings,
} from './schema.ts';

export const STUDIO_IMAGE_PATHS = {
  heroWedding: '/assets/aistudio/Elegant_Indian_Wedding_Portrait_3274b358.png',
  weddingCeremony: '/assets/aistudio/Romantic_Indian_Wedding_Embrace_d130eb90.png',
  preWedding: '/src/assets/images/service_prewedding_golden_1796815355671.jpg',
  birthday: '/src/assets/images/service_birthday_celebration_1796815355564.jpg',
  events: '/src/assets/images/service_event_stage_1796815356024.jpg',
  albumDesigning: '/src/assets/images/service_album_designing_1797693175180.jpg',
  videoMixing: '/src/assets/images/service_video_mixing_1797693174937.jpg',
  founder: '/assets/aistudio/bhai_2_3e9cf970.jpeg',
};

export const DEFAULT_SITE_SETTINGS = {
  businessName: 'KHUSHI PHOTO STUDIO',
  locationEn: 'Harda, Madhya Pradesh, India',
  locationHi: 'हरदा, मध्य प्रदेश, भारत',
  whatsapp1: '+91 9111585616',
  whatsapp2: '+91 9201543565',
  heroTaglineEn: 'Timeless Wedding & Celebration Photography in Harda',
  heroTaglineHi: 'हरदा में शाही विवाह और उत्सव फ़ोटोग्राफ़ी',
  heroSubtitleEn:
    'Crafting heirloom wedding portraits, candid ceremonies, and cinematic pre-wedding stories across Harda, Madhya Pradesh with refined black-and-gold artistry.',
  heroSubtitleHi:
    'हरदा, मध्य प्रदेश में आपकी शादी, प्री-वेडिंग, जन्मदिन और हर खास उत्सव की अनमोल यादों को हम कैमरे की कलात्मक नज़र से संजोते हैं।',
  aboutStoryEn:
    'Based in Harda, Madhya Pradesh, KHUSHI PHOTO STUDIO is dedicated to preserving life’s grandest milestones and quietest glances. Every frame is composed with documentary honesty, balanced natural light, and archival finishing so families can relive their celebrations for generations.',
  aboutStoryHi:
    'हरदा, मध्य प्रदेश में स्थित KHUSHI PHOTO STUDIO आपके जीवन के सबसे खूबसूरत पलों को सहेजने के लिए समर्पित है। पारंपरिक रीति-रिवाजों से लेकर आधुनिक कैंडिड पलों तक, हर तस्वीर को हम पूरी संवेदनशीलता और कला के साथ तैयार करते हैं।',
};

export const DEFAULT_SERVICES = [
  {
    slug: 'wedding',
    titleEn: 'Wedding Photography',
    titleHi: 'विवाह फ़ोटोग्राफ़ी',
    summaryEn: 'Royal bridal portraits, varmala rituals, pheras, and heartfelt family storytelling.',
    summaryHi: 'शाही ब्राइडल पोर्ट्रेट, वरमाला, सात फेरे और परिवार की भावनात्मक यादों की संपूर्ण कवरेज।',
    descriptionEn:
      'Complete multi-day wedding coverage across Harda and Madhya Pradesh—from Haldi and Mehendi to Barat, Varmala, and Vidaai. We blend candid documentary moments with timeless editorial portraits.',
    descriptionHi:
      'हरदा और पूरे मध्य प्रदेश में हल्दी, मेहंदी, संगीत, बारात, वरमाला और विदाई तक की संपूर्ण शादी कवरेज। हम हर रस्म की सच्ची भावनाओं को कलात्मक अंदाज़ में कैद करते हैं।',
    highlightsEn: JSON.stringify([
      'Candid & Traditional Dual-Team Coverage',
      'Bridal & Groom Editorial Portraits',
      'Ceremonial Varmala & Pheras Storytelling',
      'Handcrafted Archival Photo Albums',
    ]),
    highlightsHi: JSON.stringify([
      'कैंडिड और पारंपरिक दोनों तरह की कवरेज',
      'दूल्हा-दुल्हन के विशेष एडिटोरियल पोर्ट्रेट',
      'वरमाला और फेरों की बारीक स्टोरीटेलिंग',
      'प्रीमियम हैंडक्राफ़्टेड वेडिंग एल्बम',
    ]),
    imageUrl: STUDIO_IMAGE_PATHS.weddingCeremony,
    sortOrder: 1,
    isActive: true,
  },
  {
    slug: 'pre-wedding',
    titleEn: 'Pre-Wedding Photography',
    titleHi: 'प्री-वेडिंग फ़ोटोग्राफ़ी',
    summaryEn: 'Golden-hour romantic stories along riverside ghats, heritage architecture, and scenic locales.',
    summaryHi: 'सुनहरी शाम, नदी किनारे और ऐतिहासिक स्थलों पर रोमांटिक प्री-वेडिंग शूट।',
    descriptionEn:
      'Thoughtfully styled couple sessions designed around your chemistry and comfort. We guide lighting, wardrobe color harmony, and scenic framing around Harda, Narmada ghats, and heritage destinations.',
    descriptionHi:
      'आपकी पसंद और स्टाइल के अनुसार खास प्री-वेडिंग सेशन। हरदा, नर्मदा घाट और खूबसूरत प्राकृतिक व ऐतिहासिक लोकेशन पर शानदार गोल्डन-आवर फ़ोटोग्राफ़ी।',
    highlightsEn: JSON.stringify([
      'Golden-Hour Location & Styling Guidance',
      'Natural Couple Posing & Candid Flow',
      'High-Resolution Retouched Editorial Set',
      'Save-the-Date & Invitation Visuals',
    ]),
    highlightsHi: JSON.stringify([
      'गोल्डन-आवर लोकेशन और स्टाइलिंग मार्गदर्शन',
      'सहज और स्वाभाविक कपल पोज़िंग',
      'हाई-रिज़ॉल्यूशन एडिटेड फ़ोटो कलेक्शन',
      'सेव-द-डेट और निमंत्रण के लिए विशेष फ़ोटो',
    ]),
    imageUrl: STUDIO_IMAGE_PATHS.preWedding,
    sortOrder: 2,
    isActive: true,
  },
  {
    slug: 'birthday',
    titleEn: 'Birthday Photography',
    titleHi: 'जन्मदिन फ़ोटोग्राफ़ी',
    summaryEn: 'Warm family celebrations, milestone birthdays, cake-cutting joy, and candid portraits.',
    summaryHi: 'परिवार की खुशियाँ, केक कटिंग, बच्चों की मुस्कान और हर उम्र के जन्मदिन की यादगार तस्वीरें।',
    descriptionEn:
      'Whether it is a child’s first birthday or a golden 50th celebration in Harda, our team captures genuine laughter, decor details, and multi-generational family portraits without interrupting the party.',
    descriptionHi:
      'चाहे बच्चे का पहला जन्मदिन हो या परिवार का कोई बड़ा माइलस्टोन उत्सव, हम हरदा में बिना किसी बाधा के आपकी खुशियाँ और पारिवारिक पल कैमरे में कैद करते हैं।',
    highlightsEn: JSON.stringify([
      'Candid Guest & Family Expressions',
      'Cake-Cutting & Decor Detail Coverage',
      'Studio-Lit Family Group Portraits',
      'Fast Digital Gallery Delivery',
    ]),
    highlightsHi: JSON.stringify([
      'मेहमानों और परिवार के स्वाभाविक पल',
      'केक कटिंग और सजावट की सुंदर तस्वीरें',
      'प्रोफ़ेशनल लाइटिंग में फ़ैमिली ग्रुप पोर्ट्रेट',
      'तेज़ डिजिटल गैलरी डिलीवरी',
    ]),
    imageUrl: STUDIO_IMAGE_PATHS.birthday,
    sortOrder: 3,
    isActive: true,
  },
  {
    slug: 'events',
    titleEn: 'Event Photography',
    titleHi: 'इवेंट फ़ोटोग्राफ़ी',
    summaryEn: 'Sangeet nights, anniversaries, social galas, and cultural gatherings covered with precision.',
    summaryHi: 'संगीत नाइट, सालगिरह, सामाजिक कार्यक्रम और सांस्कृतिक समारोह की प्रोफ़ेशनल कवरेज।',
    descriptionEn:
      'From grand stage performances and sangeet choreography to intimate anniversaries and community gatherings in Harda, we deliver crisp low-light imagery and complete event documentation.',
    descriptionHi:
      'हरदा में भव्य संगीत नाइट, सालगिरह समारोह और सांस्कृतिक आयोजनों की लो-लाइट विशेषज्ञता के साथ स्पष्ट और शानदार फ़ोटोग्राफ़ी।',
    highlightsEn: JSON.stringify([
      'Stage & Low-Light Performance Mastery',
      'VIP & Guest Arrival Portraits',
      'Wide-Angle Venue & Ambience Storytelling',
      'Same-Week Highlight Selection',
    ]),
    highlightsHi: JSON.stringify([
      'स्टेज और लो-लाइट परफ़ॉर्मेंस फ़ोटोग्राफ़ी',
      'मेहमानों और मुख्य अतिथियों के पोर्ट्रेट',
      'संपूर्ण वेन्यू और सजावट की वाइड-एंगल कवरेज',
      'त्वरित हाइलाइट फ़ोटो डिलीवरी',
    ]),
    imageUrl: STUDIO_IMAGE_PATHS.events,
    sortOrder: 4,
    isActive: true,
  },
  {
    slug: 'album-designing',
    titleEn: 'Album Designing',
    titleHi: 'एल्बम डिज़ाइनिंग',
    summaryEn:
      'Custom layflat wedding albums, editorial page spreads, and luxury print-ready layouts crafted for generations.',
    summaryHi:
      'कस्टम ले-फ़्लैट वेडिंग एल्बम, प्रीमियम पेज लेआउट और पीढ़ियों तक संजोने योग्य प्रिंट-रेडी डिज़ाइन।',
    descriptionEn:
      'From curated photo selection and skin-tone retouching to bespoke Canvera and Karizma album spreads, KHUSHI PHOTO STUDIO designs refined wedding, pre-wedding, and family albums with timeless typography and archival print quality.',
    descriptionHi:
      'चुनिंदा फ़ोटो के चयन और नैचुरल रिटचिंग से लेकर कैनवेरा व करिज़्मा एल्बम लेआउट तक, KHUSHI PHOTO STUDIO हर परिवार के लिए आकर्षक, साफ़ और लंबे समय तक सुरक्षित रहने वाले एल्बम डिज़ाइन करता है।',
    highlightsEn: JSON.stringify([
      'Custom Canvera & Karizma Layflat Spreads',
      'Color Balance & Natural Portrait Retouching',
      'Storytelling Sequence & Clean Typography',
      'Premium Leather, Acrylic & Linen Cover Options',
    ]),
    highlightsHi: JSON.stringify([
      'कस्टम कैनवेरा और करिज़्मा ले-फ़्लैट पेज',
      'रंग संतुलन और नैचुरल पोर्ट्रेट रिटचिंग',
      'कहानी के क्रम में साफ़ और सुंदर लेआउट',
      'प्रीमियम लेदर, एक्रिलिक और लिनेन कवर विकल्प',
    ]),
    imageUrl: STUDIO_IMAGE_PATHS.albumDesigning,
    sortOrder: 5,
    isActive: true,
  },
  {
    slug: 'video-mixing',
    titleEn: 'Video Mixing',
    titleHi: 'वीडियो मिक्सिंग',
    summaryEn:
      'Cinematic wedding film editing, music sync, color grading, title graphics, and crisp 4K video mixing.',
    summaryHi:
      'सिनेमैटिक वेडिंग वीडियो एडिटिंग, म्यूज़िक सिंक, कलर ग्रेडिंग, टाइटल ग्राफ़िक्स और साफ़ 4K वीडियो मिक्सिंग।',
    descriptionEn:
      'Bring your wedding, sangeet, pre-wedding, and birthday footage to life with smooth transitions, synced ceremonial audio, warm gold color grading, custom animated titles, and full-length plus highlight edits delivered in Full HD and 4K.',
    descriptionHi:
      'अपनी शादी, संगीत, प्री-वेडिंग और जन्मदिन के वीडियो को स्मूथ ट्रांज़िशन, स्पष्ट ऑडियो, सुनहरी कलर ग्रेडिंग, सुंदर टाइटल ग्राफ़िक्स और हाई-क्वालिटी 4K/Full HD फ़ुल फ़िल्म व हाइलाइट एडिट के साथ जीवंत बनाएं।',
    highlightsEn: JSON.stringify([
      'Multi-Camera Sync & Ceremonial Audio Balancing',
      'Cinematic Transitions & Beat-Synced Music Mixing',
      'Warm Gold Color Grading & Custom Title Graphics',
      'Full Event Film + Shareable Highlight Edit',
    ]),
    highlightsHi: JSON.stringify([
      'मल्टी-कैमरा सिंक और स्पष्ट ऑडियो बैलेंसिंग',
      'सिनेमैटिक ट्रांज़िशन और म्यूज़िक मिक्सिंग',
      'सुनहरी कलर ग्रेडिंग और कस्टम टाइटल ग्राफ़िक्स',
      'पूरी शादी की फ़िल्म और शॉर्ट हाइलाइट एडिट',
    ]),
    imageUrl: STUDIO_IMAGE_PATHS.videoMixing,
    sortOrder: 6,
    isActive: true,
  },
];

export const DEFAULT_PACKAGES = [
  {
    category: 'wedding',
    nameEn: 'Royal Wedding Heritage',
    nameHi: 'शाही विवाह हेरिटेज',
    priceLabelEn: 'Custom Quote · Harda, MP',
    priceLabelHi: 'संपर्क पर मूल्य · हरदा',
    featuresEn: JSON.stringify([
      'Full Wedding Day & Evening Rituals',
      'Candid + Traditional Photography',
      'Couple Portrait Session',
      'Curated Digital & Album Options',
    ]),
    featuresHi: JSON.stringify([
      'पूरे दिन और रात की विवाह रस्मों की कवरेज',
      'कैंडिड और पारंपरिक फ़ोटोग्राफ़ी',
      'विशेष कपल पोर्ट्रेट सेशन',
      'डिजिटल गैलरी और एल्बम विकल्प',
    ]),
    isFeatured: true,
    sortOrder: 1,
  },
  {
    category: 'pre-wedding',
    nameEn: 'Golden Hour Pre-Wedding',
    nameHi: 'गोल्डन आवर प्री-वेडिंग',
    priceLabelEn: 'Custom Quote · Harda, MP',
    priceLabelHi: 'संपर्क पर मूल्य · हरदा',
    featuresEn: JSON.stringify([
      'Scenic Outdoor Location Shoot',
      'Golden-Hour Editorial Portraits',
      'Retouched High-Resolution Gallery',
      'Save-the-Date Selection',
    ]),
    featuresHi: JSON.stringify([
      'खूबसूरत आउटडोर लोकेशन शूट',
      'गोल्डन-आवर एडिटोरियल पोर्ट्रेट',
      'एडिटेड हाई-रिज़ॉल्यूशन गैलरी',
      'सेव-द-डेट फ़ोटो चयन',
    ]),
    isFeatured: false,
    sortOrder: 2,
  },
  {
    category: 'birthday',
    nameEn: 'Milestone Birthday Collection',
    nameHi: 'जन्मदिन उत्सव कलेक्शन',
    priceLabelEn: 'Custom Quote · Harda, MP',
    priceLabelHi: 'संपर्क पर मूल्य · हरदा',
    featuresEn: JSON.stringify([
      'Candid Celebration & Cake Cutting',
      'Family & Kids Portraits',
      'Decor & Table Detail Frames',
      'Private Online Photo Delivery',
    ]),
    featuresHi: JSON.stringify([
      'कैंडिड सेलिब्रेशन और केक कटिंग',
      'परिवार और बच्चों के विशेष पोर्ट्रेट',
      'सजावट और मुख्य पलों की तस्वीरें',
      'ऑनलाइन फ़ोटो डिलीवरी',
    ]),
    isFeatured: false,
    sortOrder: 3,
  },
  {
    category: 'events',
    nameEn: 'Grand Event & Sangeet',
    nameHi: 'भव्य इवेंट और संगीत',
    priceLabelEn: 'Custom Quote · Harda, MP',
    priceLabelHi: 'संपर्क पर मूल्य · हरदा',
    featuresEn: JSON.stringify([
      'Multi-Angle Stage & Dance Coverage',
      'Guest & Family Hospitality Frames',
      'Low-Light Prime Lens Clarity',
      'Tailored Coverage Hours',
    ]),
    featuresHi: JSON.stringify([
      'मल्टी-एंगल स्टेज और डांस कवरेज',
      'मेहमानों और परिवार के यादगार पल',
      'लो-लाइट प्राइम लेंस क्वालिटी',
      'कार्यक्रम के अनुसार लचीला समय',
    ]),
    isFeatured: false,
    sortOrder: 4,
  },
  {
    category: 'album-designing',
    nameEn: 'Signature Album Designing',
    nameHi: 'सिग्नेचर एल्बम डिज़ाइनिंग',
    priceLabelEn: 'Custom Quote · Harda, MP',
    priceLabelHi: 'संपर्क पर मूल्य · हरदा',
    featuresEn: JSON.stringify([
      'Bespoke 30–60 Sheet Layflat Design',
      'Hand-Balanced Color & Skin Retouching',
      'Digital Proof Review Before Printing',
      'Print-Ready High-Resolution Master Files',
    ]),
    featuresHi: JSON.stringify([
      'कस्टम 30–60 शीट ले-फ़्लैट एल्बम डिज़ाइन',
      'संतुलित कलर और नैचुरल रिटचिंग',
      'प्रिंट से पहले डिजिटल प्रूफ़ समीक्षा',
      'प्रिंट-रेडी हाई-रिज़ॉल्यूशन मास्टर फ़ाइलें',
    ]),
    isFeatured: false,
    sortOrder: 5,
  },
  {
    category: 'video-mixing',
    nameEn: 'Cinematic Video Mixing',
    nameHi: 'सिनेमैटिक वीडियो मिक्सिंग',
    priceLabelEn: 'Custom Quote · Harda, MP',
    priceLabelHi: 'संपर्क पर मूल्य · हरदा',
    featuresEn: JSON.stringify([
      'Full Wedding & Event Video Editing',
      'Professional Sound & Music Mixing',
      'Color Grading & Custom Opening Titles',
      'Full HD / 4K Pen Drive Ready Output',
    ]),
    featuresHi: JSON.stringify([
      'पूरी शादी और इवेंट की वीडियो एडिटिंग',
      'प्रोफ़ेशनल साउंड और म्यूज़िक मिक्सिंग',
      'कलर ग्रेडिंग और कस्टम ओपनिंग टाइटल',
      'Full HD / 4K पेन ड्राइव रेडी आउटपुट',
    ]),
    isFeatured: false,
    sortOrder: 6,
  },
];

export const DEFAULT_GALLERY = [
  {
    titleEn: 'Royal Heritage Arch Portrait',
    titleHi: 'शाही मेहराब ब्राइडल पोर्ट्रेट',
    category: 'wedding',
    locationLabelEn: 'Harda, Madhya Pradesh',
    locationLabelHi: 'हरदा, मध्य प्रदेश',
    imageUrl: STUDIO_IMAGE_PATHS.heroWedding,
    cameraMeta: '85mm f/1.4 · Golden Hour',
    featuredOnHome: true,
  },
  {
    titleEn: 'Riverside Ghat Sunset Story',
    titleHi: 'नदी घाट सुनहरी शाम',
    category: 'pre-wedding',
    locationLabelEn: 'Harda, Madhya Pradesh',
    locationLabelHi: 'हरदा, मध्य प्रदेश',
    imageUrl: STUDIO_IMAGE_PATHS.preWedding,
    cameraMeta: '50mm f/1.4 · Sunset Silhouette',
    featuredOnHome: true,
  },
  {
    titleEn: 'Candlelight Milestone Birthday',
    titleHi: 'जन्मदिन परिवार उत्सव',
    category: 'birthday',
    locationLabelEn: 'Harda, Madhya Pradesh',
    locationLabelHi: 'हरदा, मध्य प्रदेश',
    imageUrl: STUDIO_IMAGE_PATHS.birthday,
    cameraMeta: '35mm f/2.0 · Warm Ambient',
    featuredOnHome: true,
  },
  {
    titleEn: 'Grand Sangeet Stage Night',
    titleHi: 'भव्य संगीत संध्या',
    category: 'events',
    locationLabelEn: 'Harda, Madhya Pradesh',
    locationLabelHi: 'हरदा, मध्य प्रदेश',
    imageUrl: STUDIO_IMAGE_PATHS.events,
    cameraMeta: '24mm f/2.8 · Stage Spotlights',
    featuredOnHome: true,
  },
  {
    titleEn: 'Gangaur Festival Procession',
    titleHi: 'गणगौर महोत्सव शोभायात्रा',
    category: 'events',
    locationLabelEn: 'Harda, Madhya Pradesh',
    locationLabelHi: 'हरदा, मध्य प्रदेश',
    imageUrl:
      '/assets/aistudio/Vibrant_Gangaur_Festival_Procession_in_Rajasthan_d88a1c14.png',
    cameraMeta: '85mm f/2.0 · Cultural Festival',
    featuredOnHome: true,
  },
  {
    titleEn: 'Dandiya Cultural Festival',
    titleHi: 'डांडिया सांस्कृतिक महोत्सव',
    category: 'events',
    locationLabelEn: 'Harda, Madhya Pradesh',
    locationLabelHi: 'हरदा, मध्य प्रदेश',
    imageUrl:
      '/assets/aistudio/Vibrant_Dandiya_Cultural_Festival_bdc94a3e.png',
    cameraMeta: '50mm f/1.8 · Cultural Festival',
    featuredOnHome: true,
  },
  {
    titleEn: 'Royal Wedding Album Spread',
    titleHi: 'शाही विवाह एल्बम डिज़ाइन',
    category: 'album-designing',
    locationLabelEn: 'Harda, Madhya Pradesh',
    locationLabelHi: 'हरदा, मध्य प्रदेश',
    imageUrl:
      '/assets/aistudio/Elegant_Indian_Wedding_Album_Memories_627825dd.png',
    cameraMeta: 'Layflat Album · Custom Spread',
    featuredOnHome: true,
  },
  {
    titleEn: 'Better Together Wedding Embrace',
    titleHi: 'शाही विवाह बंधन पोर्ट्रेट',
    category: 'wedding',
    locationLabelEn: 'Harda, Madhya Pradesh',
    locationLabelHi: 'हरदा, मध्य प्रदेश',
    imageUrl:
      '/assets/aistudio/Better_Together__Indian_Wedding_Embrace_1d714713.png',
    cameraMeta: '85mm f/1.4 · Warm Bokeh',
    featuredOnHome: true,
  },
  {
    titleEn: 'Radiant Bridal Portrait',
    titleHi: 'शाही दुल्हन पोर्ट्रेट',
    category: 'wedding',
    locationLabelEn: 'Harda, Madhya Pradesh',
    locationLabelHi: 'हरदा, मध्य प्रदेश',
    imageUrl: '/assets/aistudio/Radiant_Teal_Bridal_Portrait_1fb55118.png',
    cameraMeta: '85mm f/1.4 · Bridal Portrait',
    featuredOnHome: true,
  },
  {
    titleEn: 'Graceful Lehenga Bridal Portrait',
    titleHi: 'लहंगा ब्राइडल पोर्ट्रेट',
    category: 'wedding',
    locationLabelEn: 'Harda, Madhya Pradesh',
    locationLabelHi: 'हरदा, मध्य प्रदेश',
    imageUrl: '/assets/aistudio/Turquoise_Lehenga_Wedding_Portrait_1fa1195f.png',
    cameraMeta: '50mm f/1.4 · Bridal Walk',
    featuredOnHome: true,
  },
  {
    titleEn: 'Royal Bridal Glamour',
    titleHi: 'रॉयल ब्राइडल ग्लैमर',
    category: 'wedding',
    locationLabelEn: 'Harda, Madhya Pradesh',
    locationLabelHi: 'हरदा, मध्य प्रदेश',
    imageUrl: '/assets/aistudio/Glamorous_Red_and_Gold_Bridal_Portrait_8472d2e7.png',
    cameraMeta: '85mm f/1.4 · Bridal Glamour',
    featuredOnHome: true,
  },
  {
    titleEn: 'Festive Turquoise & Pink Portrait',
    titleHi: 'फ़िरोज़ी और गुलाबी पारंपरिक पोर्ट्रेट',
    category: 'wedding',
    locationLabelEn: 'Harda, Madhya Pradesh',
    locationLabelHi: 'हरदा, मध्य प्रदेश',
    imageUrl: '/assets/aistudio/saloni__1aa1faf5.jpeg',
    cameraMeta: '85mm f/1.4 · Ceremony Portrait',
    featuredOnHome: true,
  },
  {
    titleEn: 'Master Craftsmanship Portrait',
    titleHi: 'स्टूडियो कला और अनुभव',
    category: 'wedding',
    locationLabelEn: 'Harda, Madhya Pradesh',
    locationLabelHi: 'हरदा, मध्य प्रदेश',
    imageUrl: STUDIO_IMAGE_PATHS.founder,
    cameraMeta: '85mm f/2.0 · Studio Key Light',
    featuredOnHome: false,
  },
];

export const DEFAULT_SHORT_VIDEOS = [
  {
    titleEn: 'Royal Bridal Glamour Reel',
    titleHi: 'रॉयल ब्राइडल ग्लैमर रील',
    category: 'wedding',
    videoUrl: '/assets/videos/reel_bridal_glamour.mp4',
    thumbnailUrl: '/assets/aistudio/Glamorous_Red_and_Gold_Bridal_Portrait_8472d2e7.png',
    durationLabel: '0:05',
    featuredOnHome: true,
  },
  {
    titleEn: 'Golden Ghat Pre-Wedding Reel',
    titleHi: 'नदी घाट प्री-वेडिंग रील',
    category: 'pre-wedding',
    videoUrl: '/assets/videos/reel_prewedding_ghat.mp4',
    thumbnailUrl: STUDIO_IMAGE_PATHS.preWedding,
    durationLabel: '0:05',
    featuredOnHome: true,
  },
  {
    titleEn: 'Twilight Varmala Highlight',
    titleHi: 'वरमाला और फेरे हाइलाइट',
    category: 'wedding',
    videoUrl: '/assets/videos/reel_wedding_varmala.mp4',
    thumbnailUrl: STUDIO_IMAGE_PATHS.weddingCeremony,
    durationLabel: '0:05',
    featuredOnHome: true,
  },
  {
    titleEn: 'Grand Sangeet Celebration Reel',
    titleHi: 'भव्य संगीत नाइट रील',
    category: 'events',
    videoUrl: '/assets/videos/reel_sangeet_night.mp4',
    thumbnailUrl: STUDIO_IMAGE_PATHS.events,
    durationLabel: '0:05',
    featuredOnHome: true,
  },
];

let seedPromise: Promise<void> | null = null;

export async function ensureDefaultStudioData(): Promise<void> {
  if (seedPromise) {
    return seedPromise;
  }

  seedPromise = (async () => {
    try {
      const [{ value: settingsCount }] = await db
        .select({ value: count() })
        .from(siteSettings);

      if (settingsCount === 0) {
        await db.insert(siteSettings).values(DEFAULT_SITE_SETTINGS);
      }

      const [{ value: servicesCount }] = await db
        .select({ value: count() })
        .from(services);

      if (servicesCount === 0) {
        await db.insert(services).values(DEFAULT_SERVICES);
      }

      const [{ value: packagesCount }] = await db
        .select({ value: count() })
        .from(packages);

      if (packagesCount === 0) {
        await db.insert(packages).values(DEFAULT_PACKAGES);
      }

      const [{ value: galleryCount }] = await db
        .select({ value: count() })
        .from(galleryItems);

      if (galleryCount === 0) {
        await db.insert(galleryItems).values(DEFAULT_GALLERY);
      }

      const [{ value: shortVideosCount }] = await db
        .select({ value: count() })
        .from(shortVideos);

      if (shortVideosCount === 0) {
        await db.insert(shortVideos).values(DEFAULT_SHORT_VIDEOS);
      }
    } catch (error) {
      seedPromise = null;
      throw error;
    }
  })();

  return seedPromise;
}
