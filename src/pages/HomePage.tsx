import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { parseJsonList, UI_COPY } from '../i18n/translations';
import type {
  FeedbackItem,
  GalleryItem,
  Language,
  PackageItem,
  PageRoute,
  ServiceItem,
  SiteSettings,
} from '../types/studio';
import { FeedbackSection } from '../components/FeedbackSection';
import { ResilientImage } from '../components/ResilientImage';

interface HomePageProps {
  lang: Language;
  settings: SiteSettings;
  services: ServiceItem[];
  packages: PackageItem[];
  gallery: GalleryItem[];
  feedbacks: FeedbackItem[];
  onFeedbackAdded: () => Promise<void>;
  onNavigate: (route: PageRoute) => void;
  onSelectServiceBooking: (serviceTitle: string, preferredDate?: string) => void;
  onOpenLightbox: (item: GalleryItem) => void;
}

const SLUG_TO_ROUTE: Record<string, PageRoute> = {
  wedding: 'wedding',
  'pre-wedding': 'pre-wedding',
  birthday: 'birthday',
  events: 'events',
  'album-designing': 'album-designing',
  'video-mixing': 'video-mixing',
};

export function HomePage({
  lang,
  settings,
  services,
  packages,
  gallery,
  feedbacks,
  onFeedbackAdded,
  onNavigate,
  onSelectServiceBooking,
  onOpenLightbox,
}: HomePageProps) {
  const copy = UI_COPY[lang];
  const heroTitle =
    lang === 'hi' ? settings.heroTaglineHi : settings.heroTaglineEn;
  const heroSubtitle =
    lang === 'hi' ? settings.heroSubtitleHi : settings.heroSubtitleEn;
  const aboutStory =
    lang === 'hi' ? settings.aboutStoryHi : settings.aboutStoryEn;

  const PINNED_SLIDE_URLS = [
    '/assets/aistudio/Radiant_Teal_Bridal_Portrait_1fb55118.png',
    '/assets/aistudio/Turquoise_Lehenga_Wedding_Portrait_1fa1195f.png',
    '/assets/aistudio/Better_Together__Indian_Wedding_Embrace_1d714713.png',
    '/assets/aistudio/saloni__1aa1faf5.jpeg',
  ];
  const featuredGallery = gallery.filter((item) => item.featuredOnHome);
  const baseShowcase = featuredGallery.length > 0 ? featuredGallery : gallery;
  const pinnedSlides = PINNED_SLIDE_URLS.map((url) =>
    baseShowcase.find((item) => item.imageUrl === url)
  ).filter((item): item is GalleryItem => Boolean(item));
  const pinnedIds = new Set(pinnedSlides.map((item) => item.id));
  const showcaseSlides = [
    ...pinnedSlides,
    ...baseShowcase.filter((item) => !pinnedIds.has(item.id)),
  ].slice(0, 5);

  const [heroIndex, setHeroIndex] = useState(0);
  const [galleryFilter, setGalleryFilter] = useState<string>('all');
  const [quickService, setQuickService] = useState('');
  const [quickDate, setQuickDate] = useState('');

  useEffect(() => {
    if (services.length > 0) {
      setQuickService(lang === 'hi' ? services[0].titleHi : services[0].titleEn);
    }
  }, [lang, services]);

  useEffect(() => {
    if (heroIndex >= showcaseSlides.length) {
      setHeroIndex(0);
    }
  }, [heroIndex, showcaseSlides.length]);

  useEffect(() => {
    if (showcaseSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % showcaseSlides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [showcaseSlides.length]);

  const activeSlide = showcaseSlides[heroIndex] || showcaseSlides[0];
  const heroImageUrl =
    activeSlide?.imageUrl ||
    '/assets/aistudio/Elegant_Indian_Wedding_Portrait_3274b358.png';
  const heroSlideTitle = activeSlide
    ? lang === 'hi'
      ? activeSlide.titleHi
      : activeSlide.titleEn
    : copy.hero.imageCaption;

  const galleryCategories = [
    { key: 'all', label: copy.gallery.all },
    { key: 'wedding', label: copy.gallery.wedding },
    { key: 'pre-wedding', label: copy.gallery.preWedding },
    { key: 'birthday', label: copy.gallery.birthday },
    { key: 'events', label: copy.gallery.events },
    { key: 'album-designing', label: copy.gallery.albumDesigning },
  ];

  const displayGallery =
    galleryFilter === 'all'
      ? showcaseSlides
      : gallery.filter((item) => item.category === galleryFilter).slice(0, 5);

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-20 pb-20">
      {/* Section 1: Gallery-Grade Split-Screen Hero with Camera Backdrop */}
      <div className="relative isolate overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 select-none"
        >
          <img
            src="/src/assets/images/hero_camera_background_1796910171288.jpg"
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-[58%_center] opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070709]/92 via-[#070709]/58 to-[#070709]/85" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#070709]/40 via-transparent to-[#070709]" />
        </div>

        <section className="mx-auto max-w-[1280px] px-5 pt-10 sm:px-8 lg:pt-14">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-8 lg:col-span-6 lg:py-3">
              <div>
                <p className="text-xs font-medium tracking-wide text-[#D4AF37]">
                  {copy.hero.eyebrow}
                </p>
                <h1 className="font-display mt-4 text-4xl font-semibold leading-[1.06] tracking-tight text-[#ff0000] sm:text-5xl lg:text-[3.65rem]">
                  {heroTitle}
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#D4CEC2]">
                  {heroSubtitle}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onNavigate('booking')}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#070709] transition-colors duration-200 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                  >
                    <span>{copy.hero.primaryCta}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('gallery')}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-md border border-white/25 bg-[#070709]/55 px-6 py-3 text-sm font-medium text-[#F5F2EB] backdrop-blur-sm transition-colors duration-200 hover:border-[#D4AF37] hover:text-[#D4AF37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                  >
                    <span>{copy.hero.secondaryCta}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="relative lg:col-span-5 lg:col-start-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-3xl bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.14),transparent_70%)]"
            />
            <div className="relative flex h-full min-h-[380px] flex-col overflow-hidden rounded-2xl border border-[#D4AF37]/35 bg-[#101014]">
              <div className="relative flex-1 overflow-hidden">
                <ResilientImage
                  key={heroImageUrl}
                  src={heroImageUrl}
                  alt={heroSlideTitle}
                  fallbackTitle={settings.businessName}
                  className={`h-full w-full object-cover transition-opacity duration-500 lg:min-h-[470px] ${
                    activeSlide?.category === 'album-designing' ||
                    activeSlide?.category === 'video-mixing'
                      ? 'object-center'
                      : 'object-top'
                  }`}
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-6">
                  <p className="font-display text-2xl font-semibold text-[#F5F2EB]">
                    {heroSlideTitle}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#E5C158]">
                    {copy.hero.imageCaption}
                  </p>
                </div>

                {showcaseSlides.length > 1 && (
                  <>
                    <div className="font-mono-tabular pointer-events-none absolute left-4 top-4 rounded bg-black/65 px-2.5 py-1 text-xs text-[#E5C158] backdrop-blur-sm">
                      {String(heroIndex + 1).padStart(2, '0')} /{' '}
                      {String(showcaseSlides.length).padStart(2, '0')}
                    </div>
                    <div className="absolute right-4 top-4 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setHeroIndex(
                            (prev) =>
                              (prev - 1 + showcaseSlides.length) %
                              showcaseSlides.length
                          )
                        }
                        aria-label={copy.sections.prevFrame}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/20 bg-black/70 text-[#F5F2EB] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37]"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setHeroIndex(
                            (prev) => (prev + 1) % showcaseSlides.length
                          )
                        }
                        aria-label={copy.sections.nextFrame}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/20 bg-black/70 text-[#F5F2EB] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37]"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>

              {showcaseSlides.length > 1 && (
                <div className="grid grid-cols-5 gap-1.5 border-t border-white/10 bg-[#09090D] p-2">
                  {showcaseSlides.map((slide, idx) => {
                    const isSelected = idx === heroIndex;
                    const label = lang === 'hi' ? slide.titleHi : slide.titleEn;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setHeroIndex(idx)}
                        aria-label={label}
                        className={`relative aspect-[4/3] overflow-hidden rounded-md border transition-all duration-200 ${
                          isSelected
                            ? 'border-[#D4AF37] opacity-100'
                            : 'border-transparent opacity-55 hover:opacity-90'
                        }`}
                      >
                        <ResilientImage
                          src={slide.imageUrl}
                          alt={label}
                          className="h-full w-full object-cover object-top"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Studio Pillars Strip */}
        <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-[#0D0D11]/95 px-6 py-5 backdrop-blur-sm">
            <p className="text-xs text-[#9C9688]">{copy.pillars.locationTitle}</p>
            <p className="mt-1.5 text-sm font-semibold text-[#F5F2EB]">
              {copy.pillars.locationValue}
            </p>
          </div>
          <div className="bg-[#0D0D11]/95 px-6 py-5 backdrop-blur-sm">
            <p className="text-xs text-[#9C9688]">
              {copy.pillars.specialtiesTitle}
            </p>
            <p className="mt-1.5 text-sm font-semibold text-[#F5F2EB]">
              {copy.pillars.specialtiesValue}
            </p>
          </div>
          <div className="bg-[#0D0D11]/95 px-6 py-5 backdrop-blur-sm">
            <p className="text-xs text-[#9C9688]">
              {copy.pillars.languagesTitle}
            </p>
            <p className="mt-1.5 text-sm font-semibold text-[#F5F2EB]">
              {copy.pillars.languagesValue}
            </p>
          </div>
          <div className="bg-[#0D0D11]/95 px-6 py-5 backdrop-blur-sm">
            <p className="text-xs text-[#9C9688]">
              {copy.pillars.whatsappTitle}
            </p>
            <p className="mt-1.5 text-sm font-semibold text-[#D4AF37]">
              {copy.pillars.whatsappValue}
            </p>
          </div>
        </div>

        {/* User-Friendly Quick Jump Strip */}
        <nav
          aria-label={copy.quickGuide.label}
          className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-4 text-xs"
        >
          <span className="font-medium text-[#9C9688]">
            {copy.quickGuide.label}:
          </span>
          <button
            type="button"
            onClick={() => scrollToSection('services-section')}
            className="whitespace-nowrap font-medium text-[#E5E0D5] underline-offset-4 transition-colors hover:text-[#D4AF37] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
          >
            {copy.quickGuide.services}
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('gallery-section')}
            className="whitespace-nowrap font-medium text-[#E5E0D5] underline-offset-4 transition-colors hover:text-[#D4AF37] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
          >
            {copy.quickGuide.gallery}
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('packages-section')}
            className="whitespace-nowrap font-medium text-[#E5E0D5] underline-offset-4 transition-colors hover:text-[#D4AF37] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
          >
            {copy.quickGuide.packages}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('booking')}
            className="whitespace-nowrap font-medium text-[#E5E0D5] underline-offset-4 transition-colors hover:text-[#D4AF37] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
          >
            {copy.quickGuide.booking}
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('feedback-section')}
            className="whitespace-nowrap font-semibold text-[#D4AF37] underline-offset-4 transition-colors hover:text-[#E5C158] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
          >
            {copy.quickGuide.feedback}
          </button>
        </nav>
        </section>
      </div>

      {/* Editorial Marquee Ribbon Divider */}
      <div
        aria-hidden="true"
        className="overflow-hidden border-y border-[#D4AF37]/20 bg-[#0B0B0F] py-3"
      >
        <div className="animate-studio-marquee gap-8 text-xs font-medium tracking-[0.18em] text-[#C7B377]">
          <span className="whitespace-nowrap text-[#fff3d0]">
            {copy.sections.marqueeText}
          </span>
          <span className="whitespace-nowrap text-[#eee4d8]">
            {copy.sections.marqueeText}
          </span>
          <span className="whitespace-nowrap text-[#f9e2c9]">
            {copy.sections.marqueeText}
          </span>
          <span className="whitespace-nowrap">{copy.sections.marqueeText}</span>
        </div>
      </div>

      {/* Section 2: Signature Photography Services */}
      <section
        id="services-section"
        className="mx-auto max-w-[1280px] scroll-mt-24 px-5 sm:px-8"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#F5F2EB] sm:text-4xl">
              {copy.sections.servicesHeading}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A39D90]">
              {copy.sections.servicesSub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="inline-flex shrink-0 items-center gap-2 self-start whitespace-nowrap text-sm font-medium text-[#D4AF37] transition-colors hover:text-[#E5C158] md:self-auto"
          >
            <span>{copy.sections.viewAllServices}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => {
            const title = lang === 'hi' ? service.titleHi : service.titleEn;
            const summary =
              lang === 'hi' ? service.summaryHi : service.summaryEn;
            const targetRoute = SLUG_TO_ROUTE[service.slug] || 'services';
            const isLandscapeGraphic =
              service.slug === 'album-designing' ||
              service.slug === 'video-mixing';

            return (
              <article
                key={service.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0D0D11] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4AF37]/60"
              >
                <button
                  type="button"
                  onClick={() => onNavigate(targetRoute)}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#18181D] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                >
                  <ResilientImage
                    src={service.imageUrl}
                    alt={title}
                    fallbackTitle={title}
                    className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] ${
                      isLandscapeGraphic ? 'object-center' : 'object-top'
                    }`}
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0D0D11] to-transparent" />
                </button>
                <div className="flex flex-1 flex-col justify-between p-5 pt-3">
                  <div>
                    <p className="font-mono-tabular text-xs text-[#D4AF37]">
                      {String(index + 1).padStart(2, '0')}
                    </p>
                    <h3 className="font-display mt-1 text-2xl font-semibold text-[#F5F2EB]">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A39D90]">
                      {summary}
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                    <button
                      type="button"
                      onClick={() => onNavigate(targetRoute)}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#D4AF37] transition-colors hover:text-[#E5C158]"
                    >
                      <span>{copy.sections.exploreService}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectServiceBooking(title)}
                      className="whitespace-nowrap text-xs font-medium text-[#C7C0B3] transition-colors hover:text-[#F5F2EB]"
                    >
                      {copy.nav.bookNow}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 3: Studio Camera & Craft Standard */}
      <section className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <div className="relative overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-[#101014] lg:col-span-6">
            <div className="aspect-[4/3] h-full w-full overflow-hidden">
              <ResilientImage
                src="/src/assets/images/studio_camera_showcase_1796908536453.jpg"
                alt={copy.sections.cameraShowcaseAlt}
                fallbackTitle={copy.sections.cameraShowcaseTitle}
                className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.02]"
              />
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-6">
              <p className="text-xs font-medium text-[#D4AF37]">
                {copy.sections.cameraShowcaseEyebrow}
              </p>
              <p className="font-display mt-1 text-2xl font-semibold text-[#F5F2EB]">
                {copy.sections.cameraShowcaseTitle}
              </p>
              <p className="mt-1 text-xs text-[#C7C0B3]">
                {copy.sections.cameraShowcaseMeta}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0D0D11] p-7 sm:p-9 lg:col-span-6">
            <div>
              <h2 className="font-display text-3xl font-semibold text-[#f4f410] sm:text-4xl">
                {copy.sections.promiseHeading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#A39D90]">
                {copy.sections.promiseSub}
              </p>
            </div>

            <div className="mt-6 space-y-5 border-t border-white/10 pt-6">
              {copy.sections.promises.map((item) => (
                <div
                  key={item.title}
                  className="border-b border-white/10 pb-5 last:border-b-0 last:pb-0"
                >
                  <h3 className="font-display text-xl font-semibold text-[#D4AF37]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#B7B0A4]">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-medium text-[#D4AF37] transition-colors hover:text-[#E5C158]"
              >
                <span>{copy.sections.readOurStory}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Media-First Bento Gallery with Live Category Filter */}
      <section
        id="gallery-section"
        className="mx-auto max-w-[1280px] scroll-mt-24 px-5 sm:px-8"
      >
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#F5F2EB] sm:text-4xl">
              {copy.sections.galleryHeading}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A39D90]">
              {copy.sections.gallerySub}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div
              className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#101014] p-1"
              role="group"
              aria-label="Homepage gallery filter"
            >
              {galleryCategories.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setGalleryFilter(cat.key)}
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    galleryFilter === cat.key
                      ? 'bg-[#D4AF37] text-[#070709]'
                      : 'text-[#C7C0B3] hover:text-[#F5F2EB]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-sm font-medium text-[#D4AF37] transition-colors hover:text-[#E5C158]"
            >
              <span>{copy.sections.viewFullGallery}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {displayGallery.length === 0 ? (
          <div className="mt-8 rounded-xl border border-white/10 bg-[#101014] px-6 py-12 text-center text-sm text-[#9C9688]">
            {copy.gallery.empty}
          </div>
        ) : (
          <div
            className={`mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 ${
              galleryFilter === 'all' && displayGallery.length >= 3
                ? 'lg:grid-cols-4 lg:grid-rows-2'
                : 'lg:grid-cols-3'
            }`}
          >
            {displayGallery.map((item, idx) => {
              const title = lang === 'hi' ? item.titleHi : item.titleEn;
              const loc =
                lang === 'hi' ? item.locationLabelHi : item.locationLabelEn;
              const isHeroTile =
                galleryFilter === 'all' &&
                displayGallery.length >= 3 &&
                idx === 0;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenLightbox(item)}
                  className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-[#101014] text-left transition-colors hover:border-[#D4AF37]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                    isHeroTile
                      ? 'aspect-[4/3] md:col-span-2 lg:col-span-2 lg:row-span-2 lg:aspect-auto lg:min-h-[420px]'
                      : 'aspect-[4/3]'
                  }`}
                >
                  <ResilientImage
                    src={item.imageUrl}
                    alt={title}
                    fallbackTitle={title}
                    className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4">
                    <p className="font-display text-lg font-semibold text-[#F5F2EB]">
                      {title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#C7C0B3]">
                      {loc} <span aria-hidden="true">·</span>{' '}
                      <span className="font-mono-tabular">
                        {item.cameraMeta}
                      </span>
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 5: Simple 3-Step Studio Booking Guide */}
      <section className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="border-b border-white/10 pb-6">
          <h2 className="font-display text-3xl font-semibold text-[#F5F2EB] sm:text-4xl">
            {copy.sections.stepsHeading}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A39D90]">
            {copy.sections.stepsSub}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
          {copy.sections.steps.map((item) => (
            <div
              key={item.step}
              className="border-t border-[#D4AF37]/35 pt-6"
            >
              <p className="font-mono-tabular text-2xl font-semibold text-[#D4AF37]">
                {item.step}
              </p>
              <h3 className="font-display mt-3 text-2xl font-semibold text-[#F5F2EB]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A39D90]">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 6: Interactive Quick Date & Custom Quote Bar */}
      <section className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-[#D4AF37]/35 bg-[#0C0B08] p-7 sm:p-10">
          <img
            src="/src/assets/images/hero_camera_background_1796910171288.jpg"
            alt=""
            referrerPolicy="no-referrer"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-35"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070709]/95 via-[#0B0A08]/80 to-[#070709]/92"
          />
          <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#D4AF37]">
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span>
                  {lang === 'hi' ? settings.locationHi : settings.locationEn}
                </span>
              </div>
              <h2 className="font-display mt-2 text-3xl font-semibold text-[#F5F2EB]">
                {copy.sections.quickQuoteTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#B7B0A4]">
                {copy.sections.quickQuoteSub}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              <div>
                <label
                  htmlFor="quick-quote-service"
                  className="block text-xs font-medium text-[#C7C0B3]"
                >
                  {copy.sections.quickQuoteEvent}
                </label>
                <select
                  id="quick-quote-service"
                  value={quickService}
                  onChange={(e) => setQuickService(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-[#F5F2EB] focus:border-[#D4AF37] focus:outline-none"
                >
                  {services.map((s) => {
                    const label = lang === 'hi' ? s.titleHi : s.titleEn;
                    return (
                      <option key={s.id} value={label}>
                        {label}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label
                  htmlFor="quick-quote-date"
                  className="block text-xs font-medium text-[#C7C0B3]"
                >
                  {copy.sections.quickQuoteDate}
                </label>
                <input
                  id="quick-quote-date"
                  type="date"
                  value={quickDate}
                  onChange={(e) => setQuickDate(e.target.value)}
                  className="font-mono-tabular mt-1.5 w-full rounded-md border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-[#F5F2EB] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                <button
                  type="button"
                  onClick={() =>
                    onSelectServiceBooking(quickService, quickDate)
                  }
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold text-[#070709] transition-colors hover:bg-[#E5C158]"
                >
                  <span>{copy.sections.quickQuoteBtn}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 7: Packages & Pricing */}
      <section
        id="packages-section"
        className="mx-auto max-w-[1280px] scroll-mt-24 px-5 sm:px-8"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#F5F2EB] sm:text-4xl">
              {copy.sections.packagesHeading}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A39D90]">
              {copy.sections.packagesSub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('packages')}
            className="inline-flex shrink-0 items-center gap-2 self-start whitespace-nowrap text-sm font-medium text-[#D4AF37] transition-colors hover:text-[#E5C158] md:self-auto"
          >
            <span>{copy.sections.viewAllPackages}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {packages.slice(0, 6).map((pkg) => {
            const name = lang === 'hi' ? pkg.nameHi : pkg.nameEn;
            const priceLabel =
              lang === 'hi' ? pkg.priceLabelHi : pkg.priceLabelEn;
            const features = parseJsonList(
              lang === 'hi' ? pkg.featuresHi : pkg.featuresEn
            );

            return (
              <div
                key={pkg.id}
                className={`flex flex-col justify-between rounded-xl border p-6 transition-colors duration-200 hover:border-[#D4AF37]/60 ${
                  pkg.isFeatured
                    ? 'border-[#D4AF37]/50 bg-[#14120C]'
                    : 'border-white/10 bg-[#101014]'
                }`}
              >
                <div>
                  <p className="text-xs font-medium text-[#D4AF37]">
                    {priceLabel}
                  </p>
                  <h3 className="font-display mt-2 text-2xl font-semibold text-[#F5F2EB]">
                    {name}
                  </h3>
                  <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-sm text-[#C7C0B3]">
                    {features.map((feat, i) => (
                      <li key={i} className="leading-snug">
                        · {feat}
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectServiceBooking(name)}
                  className="mt-6 w-full rounded-md border border-[#D4AF37]/50 bg-[#1A170E] px-4 py-2.5 text-xs font-semibold text-[#E5C158] transition-colors hover:bg-[#D4AF37] hover:text-[#070709]"
                >
                  {copy.sections.bookThisPackage}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 8: About & Direct WhatsApp Consultation */}
      <section className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-8 rounded-2xl border border-white/10 bg-[#0D0D11] p-7 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium text-[#D4AF37]">
              {copy.sections.aboutHeading}
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold text-[#F5F2EB]">
              {copy.sections.aboutLead}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#B7B0A4]">
              {aboutStory}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#D4AF37] hover:text-[#E5C158]"
            >
              <span>{copy.sections.readOurStory}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="border-t border-white/10 pt-6 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <h3 className="font-display text-2xl font-semibold text-[#F5F2EB]">
              {copy.sections.whatsappHeading}
            </h3>
            <p className="mt-2 mb-5 text-sm leading-relaxed text-[#A39D90]">
              {copy.sections.whatsappSub}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className="inline-flex items-center gap-2 rounded-md bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#070709] transition-colors hover:bg-[#E5C158]"
            >
              <span>{copy.nav.bookNow}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Section 9: Customer Feedback & Suggestions */}
      <FeedbackSection
        id="feedback-section"
        lang={lang}
        services={services}
        feedbacks={feedbacks}
        onFeedbackAdded={onFeedbackAdded}
      />
    </div>
  );
}
