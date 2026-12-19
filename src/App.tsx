import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { ArrowUp } from 'lucide-react';
import { Footer } from './components/Footer';
import { LightboxModal } from './components/LightboxModal';
import { Navbar } from './components/Navbar';
import { UtilityBar } from './components/UtilityBar';
import { UI_COPY } from './i18n/translations';
import { auth } from './lib/firebase';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { PackagesPage } from './pages/PackagesPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import type {
  GalleryItem,
  Language,
  PageRoute,
  StudioData,
} from './types/studio';

const FALLBACK_STUDIO_DATA: StudioData = {
  settings: {
    id: 1,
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
      'Based in Harda, Madhya Pradesh, KHUSHI PHOTO STUDIO is dedicated to preserving life’s grandest milestones and quietest glances.',
    aboutStoryHi:
      'हरदा, मध्य प्रदेश में स्थित KHUSHI PHOTO STUDIO आपके जीवन के सबसे खूबसूरत पलों को सहेजने के लिए समर्पित है।',
  },
  services: [
    {
      id: 1,
      slug: 'wedding',
      titleEn: 'Wedding Photography',
      titleHi: 'विवाह फ़ोटोग्राफ़ी',
      summaryEn:
        'Royal bridal portraits, varmala rituals, pheras, and heartfelt family storytelling.',
      summaryHi:
        'शाही ब्राइडल पोर्ट्रेट, वरमाला, सात फेरे और परिवार की भावनात्मक यादों की संपूर्ण कवरेज।',
      descriptionEn:
        'Complete multi-day wedding coverage across Harda and Madhya Pradesh.',
      descriptionHi:
        'हरदा और पूरे मध्य प्रदेश में हल्दी, मेहंदी, बारात और विदाई तक की संपूर्ण शादी कवरेज।',
      highlightsEn: JSON.stringify([
        'Candid & Traditional Coverage',
        'Bridal & Groom Portraits',
      ]),
      highlightsHi: JSON.stringify([
        'कैंडिड और पारंपरिक कवरेज',
        'दूल्हा-दुल्हन के विशेष पोर्ट्रेट',
      ]),
      imageUrl: '/assets/aistudio/Romantic_Indian_Wedding_Embrace_d130eb90.png',
      sortOrder: 1,
      isActive: true,
    },
    {
      id: 2,
      slug: 'pre-wedding',
      titleEn: 'Pre-Wedding Photography',
      titleHi: 'प्री-वेडिंग फ़ोटोग्राफ़ी',
      summaryEn:
        'Golden-hour romantic stories along riverside ghats and heritage locales.',
      summaryHi:
        'सुनहरी शाम, नदी किनारे और ऐतिहासिक स्थलों पर रोमांटिक प्री-वेडिंग शूट।',
      descriptionEn: 'Thoughtfully styled couple sessions around Harda.',
      descriptionHi: 'हरदा और आस-पास की खूबसूरत लोकेशन पर खास प्री-वेडिंग सेशन।',
      highlightsEn: JSON.stringify([
        'Golden-Hour Location Guidance',
        'Retouched Editorial Gallery',
      ]),
      highlightsHi: JSON.stringify([
        'गोल्डन-आवर लोकेशन मार्गदर्शन',
        'एडिटेड फ़ोटो कलेक्शन',
      ]),
      imageUrl: '/src/assets/images/service_prewedding_golden_1796815355671.jpg',
      sortOrder: 2,
      isActive: true,
    },
    {
      id: 3,
      slug: 'birthday',
      titleEn: 'Birthday Photography',
      titleHi: 'जन्मदिन फ़ोटोग्राफ़ी',
      summaryEn:
        'Warm family celebrations, milestone birthdays, and candid portraits.',
      summaryHi:
        'परिवार की खुशियाँ, केक कटिंग और हर उम्र के जन्मदिन की यादगार तस्वीरें।',
      descriptionEn: 'Family milestone birthday coverage in Harda.',
      descriptionHi: 'हरदा में जन्मदिन उत्सव की पारिवारिक कवरेज।',
      highlightsEn: JSON.stringify([
        'Candid Family Moments',
        'Fast Digital Delivery',
      ]),
      highlightsHi: JSON.stringify([
        'पारिवारिक कैंडिड पल',
        'तेज़ डिजिटल डिलीवरी',
      ]),
      imageUrl: '/src/assets/images/service_birthday_celebration_1796815355564.jpg',
      sortOrder: 3,
      isActive: true,
    },
    {
      id: 4,
      slug: 'events',
      titleEn: 'Event Photography',
      titleHi: 'इवेंट फ़ोटोग्राफ़ी',
      summaryEn:
        'Sangeet nights, anniversaries, social galas, and cultural gatherings.',
      summaryHi:
        'संगीत नाइट, सालगिरह और सांस्कृतिक समारोह की प्रोफ़ेशनल कवरेज।',
      descriptionEn: 'Crisp low-light stage and event photography in Harda.',
      descriptionHi: 'हरदा में स्टेज और सांस्कृतिक कार्यक्रमों की शानदार फ़ोटोग्राफ़ी।',
      highlightsEn: JSON.stringify([
        'Stage & Low-Light Clarity',
        'Full Event Storytelling',
      ]),
      highlightsHi: JSON.stringify([
        'स्टेज और लो-लाइट स्पष्टता',
        'संपूर्ण कार्यक्रम कवरेज',
      ]),
      imageUrl: '/src/assets/images/service_event_stage_1796815356024.jpg',
      sortOrder: 4,
      isActive: true,
    },
    {
      id: 5,
      slug: 'album-designing',
      titleEn: 'Album Designing',
      titleHi: 'एल्बम डिज़ाइनिंग',
      summaryEn:
        'Custom layflat wedding albums, editorial page spreads, and luxury print-ready layouts crafted for generations.',
      summaryHi:
        'कस्टम ले-फ़्लैट वेडिंग एल्बम, प्रीमियम पेज लेआउट और प्रिंट-रेडी डिज़ाइन।',
      descriptionEn:
        'Bespoke Canvera and Karizma wedding album spreads with hand-balanced color and natural retouching.',
      descriptionHi:
        'कैनवेरा व करिज़्मा एल्बम लेआउट और नैचुरल रिटचिंग के साथ प्रीमियम एल्बम डिज़ाइन।',
      highlightsEn: JSON.stringify([
        'Canvera & Karizma Layflat Spreads',
        'Natural Color & Portrait Retouching',
      ]),
      highlightsHi: JSON.stringify([
        'कैनवेरा और करिज़्मा ले-फ़्लैट पेज',
        'नैचुरल कलर और पोर्ट्रेट रिटचिंग',
      ]),
      imageUrl: '/src/assets/images/service_album_designing_1797693175180.jpg',
      sortOrder: 5,
      isActive: true,
    },
    {
      id: 6,
      slug: 'video-mixing',
      titleEn: 'Video Mixing',
      titleHi: 'वीडियो मिक्सिंग',
      summaryEn:
        'Cinematic wedding film editing, music sync, color grading, title graphics, and crisp 4K video mixing.',
      summaryHi:
        'सिनेमैटिक वेडिंग वीडियो एडिटिंग, म्यूज़िक सिंक, कलर ग्रेडिंग और 4K वीडियो मिक्सिंग।',
      descriptionEn:
        'Full event video editing, smooth transitions, ceremonial sound balancing, and highlight films.',
      descriptionHi:
        'स्मूथ ट्रांज़िशन, स्पष्ट ऑडियो और सुनहरी कलर ग्रेडिंग के साथ पूरी शादी की वीडियो मिक्सिंग।',
      highlightsEn: JSON.stringify([
        'Multi-Camera & Audio Mixing',
        '4K / Full HD Output & Highlights',
      ]),
      highlightsHi: JSON.stringify([
        'मल्टी-कैमरा और ऑडियो मिक्सिंग',
        '4K / Full HD फ़िल्म और हाइलाइट एडिट',
      ]),
      imageUrl: '/src/assets/images/service_video_mixing_1797693174937.jpg',
      sortOrder: 6,
      isActive: true,
    },
  ],
  packages: [
    {
      id: 1,
      category: 'wedding',
      nameEn: 'Royal Wedding Heritage',
      nameHi: 'शाही विवाह हेरिटेज',
      priceLabelEn: 'Custom Quote · Harda, MP',
      priceLabelHi: 'संपर्क पर मूल्य · हरदा',
      featuresEn: JSON.stringify([
        'Full Wedding Day & Evening Rituals',
        'Candid + Traditional Photography',
      ]),
      featuresHi: JSON.stringify([
        'पूरे दिन और रात की विवाह रस्मों की कवरेज',
        'कैंडिड और पारंपरिक फ़ोटोग्राफ़ी',
      ]),
      isFeatured: true,
      sortOrder: 1,
    },
  ],
  gallery: [
    {
      id: 1,
      titleEn: 'Royal Heritage Arch Portrait',
      titleHi: 'शाही मेहराब ब्राइडल पोर्ट्रेट',
      category: 'wedding',
      locationLabelEn: 'Harda, Madhya Pradesh',
      locationLabelHi: 'हरदा, मध्य प्रदेश',
      imageUrl: '/assets/aistudio/Elegant_Indian_Wedding_Portrait_3274b358.png',
      cameraMeta: '85mm f/1.4 · Golden Hour',
      folder: 'general',
      featuredOnHome: true,
    },
  ],
  feedbacks: [],
};

const VALID_ROUTES = new Set<PageRoute>([
  'home',
  'about',
  'services',
  'wedding',
  'pre-wedding',
  'birthday',
  'events',
  'album-designing',
  'video-mixing',
  'gallery',
  'packages',
  'booking',
  'contact',
  'admin',
]);

function readRouteFromHash(): PageRoute {
  const hash = window.location.hash.replace('#', '').trim() as PageRoute;
  return VALID_ROUTES.has(hash) ? hash : 'home';
}

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [route, setRoute] = useState<PageRoute>(readRouteFromHash);
  const [studio, setStudio] = useState<StudioData>(FALLBACK_STUDIO_DATA);
  const [preselectedService, setPreselectedService] = useState('');
  const [preselectedDate, setPreselectedDate] = useState('');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isOwnerAdmin, setIsOwnerAdmin] = useState(false);

  const loadStudio = useCallback(async () => {
    try {
      const res = await fetch('/api/public/studio');
      if (!res.ok) return;
      const data = (await res.json()) as StudioData;
      if (data?.settings) {
        setStudio(data);
      }
    } catch {
      // Keep current rendered data on transient network failure
    }
  }, []);

  useEffect(() => {
    void loadStudio();
  }, [loadStudio]);

  useEffect(() => {
    let active = true;
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        if (active) setIsOwnerAdmin(false);
        return;
      }
      try {
        const token = await user.getIdToken();
        const res = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          if (active) setIsOwnerAdmin(false);
          return;
        }
        const data = (await res.json()) as { role?: string; isAdmin?: boolean };
        if (active) {
          setIsOwnerAdmin(data.role === 'admin' && data.isAdmin === true);
        }
      } catch {
        if (active) setIsOwnerAdmin(false);
      }
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(readRouteFromHash());
    };
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 450);
    };
    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const navigate = (nextRoute: PageRoute) => {
    setRoute(nextRoute);
    if (window.location.hash !== `#${nextRoute}`) {
      window.location.hash = nextRoute;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookWithService = (
    serviceLabel: string,
    preferredDate?: string
  ) => {
    setPreselectedService(serviceLabel);
    if (preferredDate !== undefined) {
      setPreselectedDate(preferredDate);
    }
    navigate('booking');
  };

  const handleBookCategory = (category: string) => {
    const matched = studio.services.find((s) => s.slug === category);
    const label = matched
      ? lang === 'hi'
        ? matched.titleHi
        : matched.titleEn
      : category;
    handleBookWithService(label);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#070709] text-[#F5F2EB]">
      <Navbar
        lang={lang}
        activeRoute={route}
        settings={studio.settings}
        showAdmin={isOwnerAdmin}
        onNavigate={navigate}
        onToggleLang={setLang}
      />

      <main className="flex-1">
        <UtilityBar
          lang={lang}
          activeRoute={route}
          settings={studio.settings}
          showAdmin={isOwnerAdmin}
          onNavigate={navigate}
          onToggleLang={setLang}
        />

        {route === 'home' && (
          <HomePage
            lang={lang}
            settings={studio.settings}
            services={studio.services}
            packages={studio.packages}
            gallery={studio.gallery}
            feedbacks={studio.feedbacks || []}
            onFeedbackAdded={loadStudio}
            onNavigate={navigate}
            onSelectServiceBooking={handleBookWithService}
            onOpenLightbox={setLightboxItem}
          />
        )}

        {route === 'about' && (
          <AboutPage
            lang={lang}
            settings={studio.settings}
            onNavigate={navigate}
          />
        )}

        {(route === 'services' ||
          route === 'wedding' ||
          route === 'pre-wedding' ||
          route === 'birthday' ||
          route === 'events' ||
          route === 'album-designing' ||
          route === 'video-mixing') && (
          <ServiceDetailPage
            lang={lang}
            activeSlug={route === 'services' ? 'all' : route}
            settings={studio.settings}
            services={studio.services}
            packages={studio.packages}
            gallery={studio.gallery}
            onNavigate={navigate}
            onSelectServiceBooking={handleBookWithService}
            onOpenLightbox={setLightboxItem}
          />
        )}

        {route === 'gallery' && (
          <GalleryPage
            lang={lang}
            gallery={studio.gallery}
            onOpenLightbox={setLightboxItem}
          />
        )}

        {route === 'packages' && (
          <PackagesPage
            lang={lang}
            settings={studio.settings}
            packages={studio.packages}
            onSelectPackageBooking={handleBookWithService}
          />
        )}

        {route === 'booking' && (
          <BookingPage
            lang={lang}
            settings={studio.settings}
            services={studio.services}
            preselectedService={preselectedService}
            preselectedDate={preselectedDate}
          />
        )}

        {route === 'contact' && (
          <ContactPage
            lang={lang}
            settings={studio.settings}
            services={studio.services}
            feedbacks={studio.feedbacks || []}
            onFeedbackAdded={loadStudio}
            onNavigate={navigate}
          />
        )}

        {route === 'admin' && (
          <AdminDashboardPage lang={lang} onDataUpdated={loadStudio} />
        )}
      </main>

      <Footer
        lang={lang}
        settings={studio.settings}
        showAdmin={isOwnerAdmin}
        onNavigate={navigate}
        onToggleLang={setLang}
      />

      <LightboxModal
        item={lightboxItem}
        items={studio.gallery}
        lang={lang}
        onClose={() => setLightboxItem(null)}
        onSelectItem={setLightboxItem}
        onBookSimilar={handleBookCategory}
      />

      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label={UI_COPY[lang].sections.backToTop}
          title={UI_COPY[lang].sections.backToTop}
          className="fixed bottom-5 right-5 z-30 inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#D4AF37]/50 bg-[#0D0D11]/95 text-[#D4AF37] backdrop-blur-sm transition-colors hover:bg-[#D4AF37] hover:text-[#070709] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
