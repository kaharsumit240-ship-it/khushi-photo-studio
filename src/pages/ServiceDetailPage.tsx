import { ArrowRight, Check } from 'lucide-react';
import { parseJsonList, UI_COPY } from '../i18n/translations';
import type {
  GalleryItem,
  Language,
  PackageItem,
  PageRoute,
  ServiceItem,
  SiteSettings,
} from '../types/studio';
import { ResilientImage } from '../components/ResilientImage';

interface ServiceDetailPageProps {
  lang: Language;
  activeSlug:
    | 'all'
    | 'wedding'
    | 'pre-wedding'
    | 'birthday'
    | 'events'
    | 'album-designing'
    | 'video-mixing';
  settings: SiteSettings;
  services: ServiceItem[];
  packages: PackageItem[];
  gallery: GalleryItem[];
  onNavigate: (route: PageRoute) => void;
  onSelectServiceBooking: (serviceTitle: string) => void;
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

export function ServiceDetailPage({
  lang,
  activeSlug,
  settings,
  services,
  packages,
  gallery,
  onNavigate,
  onSelectServiceBooking,
  onOpenLightbox,
}: ServiceDetailPageProps) {
  const nav = UI_COPY[lang].nav;
  const copy = UI_COPY[lang].sections;

  const tabs: { slug: typeof activeSlug; route: PageRoute; label: string }[] = [
    { slug: 'all', route: 'services', label: copy.viewAllServices },
    { slug: 'wedding', route: 'wedding', label: nav.wedding },
    { slug: 'pre-wedding', route: 'pre-wedding', label: nav.preWedding },
    { slug: 'birthday', route: 'birthday', label: nav.birthday },
    { slug: 'events', route: 'events', label: nav.events },
    { slug: 'album-designing', route: 'album-designing', label: nav.albumDesigning },
    { slug: 'video-mixing', route: 'video-mixing', label: nav.videoMixing },
  ];

  const selectedService =
    activeSlug === 'all'
      ? null
      : services.find((s) => s.slug === activeSlug) || services[0];

  const relatedGallery =
    activeSlug === 'all'
      ? gallery
      : gallery.filter((g) => g.category === activeSlug);

  const relatedPackages =
    activeSlug === 'all'
      ? packages
      : packages.filter((p) => p.category === activeSlug);

  return (
    <div className="mx-auto max-w-[1280px] space-y-14 px-5 py-12 sm:px-8">
      {/* Service Category Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-6">
        {tabs.map((tab) => {
          const isActive = activeSlug === tab.slug;
          return (
            <button
              key={tab.slug}
              type="button"
              onClick={() => onNavigate(tab.route)}
              className={`whitespace-nowrap rounded-md px-4 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-[#D4AF37] text-[#070709]'
                  : 'border border-white/15 bg-[#101014] text-[#C7C0B3] hover:border-[#D4AF37]/50 hover:text-[#F5F2EB]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeSlug === 'all' ? (
        <div className="space-y-12">
          <div>
            <h1 className="font-display text-4xl font-semibold text-[#F5F2EB] sm:text-5xl">
              {copy.servicesHeading}
            </h1>
            <p className="mt-3 max-w-2xl text-base text-[#A39D90]">
              {copy.servicesSub}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {services.map((service) => {
              const title = lang === 'hi' ? service.titleHi : service.titleEn;
              const desc =
                lang === 'hi' ? service.descriptionHi : service.descriptionEn;
              const highlights = parseJsonList(
                lang === 'hi' ? service.highlightsHi : service.highlightsEn
              );
              const route = SLUG_TO_ROUTE[service.slug] || 'services';

              return (
                <article
                  key={service.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#101014]"
                >
                  <div className="aspect-[4/3] bg-[#18181D]">
                    <ResilientImage
                      src={service.imageUrl}
                      alt={title}
                      fallbackTitle={title}
                      className={`h-full w-full object-cover ${
                        service.slug === 'album-designing' ||
                        service.slug === 'video-mixing'
                          ? 'object-center'
                          : 'object-top'
                      }`}
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                    <div>
                      <h2 className="font-display text-3xl font-semibold text-[#F5F2EB]">
                        {title}
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-[#B7B0A4]">
                        {desc}
                      </p>
                      <ul className="mt-5 grid grid-cols-1 gap-2 border-t border-white/10 pt-4 text-sm text-[#D6D0C4] sm:grid-cols-2">
                        {highlights.map((h, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]"
                              aria-hidden="true"
                            />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => onNavigate(route)}
                        className="inline-flex items-center gap-2 rounded-md border border-[#D4AF37]/50 px-4 py-2 text-xs font-semibold text-[#D4AF37] transition-colors hover:bg-[#D4AF37] hover:text-[#070709]"
                      >
                        <span>{copy.exploreService}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectServiceBooking(title)}
                        className="inline-flex items-center gap-2 rounded-md bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#070709] transition-colors hover:bg-[#E5C158]"
                      >
                        <span>{nav.bookNow}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        selectedService && (
          <div className="space-y-14">
            <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
              <div className="flex flex-col justify-between lg:col-span-6">
                <div>
                  <p className="text-xs font-medium text-[#D4AF37]">
                    {lang === 'hi'
                      ? settings.locationHi
                      : settings.locationEn}
                  </p>
                  <h1 className="font-display mt-3 text-4xl font-semibold text-[#F5F2EB] sm:text-5xl">
                    {lang === 'hi'
                      ? selectedService.titleHi
                      : selectedService.titleEn}
                  </h1>
                  <p className="mt-4 text-base leading-relaxed text-[#C7C0B3]">
                    {lang === 'hi'
                      ? selectedService.descriptionHi
                      : selectedService.descriptionEn}
                  </p>

                  <ul className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm text-[#E5E0D5]">
                    {parseJsonList(
                      lang === 'hi'
                        ? selectedService.highlightsHi
                        : selectedService.highlightsEn
                    ).map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 space-y-4">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectServiceBooking(
                        lang === 'hi'
                          ? selectedService.titleHi
                          : selectedService.titleEn
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-md bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#070709] transition-colors hover:bg-[#E5C158]"
                  >
                    <span>{nav.bookNow}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full overflow-hidden rounded-2xl border border-[#D4AF37]/25 bg-[#101014]">
                  <ResilientImage
                    src={selectedService.imageUrl}
                    alt={
                      lang === 'hi'
                        ? selectedService.titleHi
                        : selectedService.titleEn
                    }
                    className={`h-full w-full object-cover lg:min-h-[420px] ${
                      selectedService.slug === 'album-designing' ||
                      selectedService.slug === 'video-mixing'
                        ? 'object-center'
                        : 'object-top'
                    }`}
                  />
                </div>
              </div>
            </div>

            {relatedPackages.length > 0 && (
              <section className="border-t border-white/10 pt-10">
                <h2 className="font-display text-3xl font-semibold text-[#F5F2EB]">
                  {copy.packagesHeading}
                </h2>
                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                  {relatedPackages.map((pkg) => (
                    <div
                      key={pkg.id}
                      className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#101014] p-6"
                    >
                      <div>
                        <p className="text-xs font-medium text-[#D4AF37]">
                          {lang === 'hi'
                            ? pkg.priceLabelHi
                            : pkg.priceLabelEn}
                        </p>
                        <h3 className="font-display mt-2 text-2xl font-semibold text-[#F5F2EB]">
                          {lang === 'hi' ? pkg.nameHi : pkg.nameEn}
                        </h3>
                        <ul className="mt-4 space-y-2 text-sm text-[#B7B0A4]">
                          {parseJsonList(
                            lang === 'hi' ? pkg.featuresHi : pkg.featuresEn
                          ).map((f, idx) => (
                            <li key={idx}>· {f}</li>
                          ))}
                        </ul>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onSelectServiceBooking(
                            lang === 'hi' ? pkg.nameHi : pkg.nameEn
                          )
                        }
                        className="mt-6 self-start rounded-md bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold text-[#070709] hover:bg-[#E5C158]"
                      >
                        {copy.bookThisPackage}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {relatedGallery.length > 0 && (
              <section className="border-t border-white/10 pt-10">
                <h2 className="font-display text-3xl font-semibold text-[#F5F2EB]">
                  {copy.galleryHeading}
                </h2>
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {relatedGallery.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => onOpenLightbox(g)}
                      className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-white/10 bg-[#101014] text-left"
                    >
                      <ResilientImage
                        src={g.imageUrl}
                        alt={lang === 'hi' ? g.titleHi : g.titleEn}
                        className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4">
                        <p className="font-display text-lg text-[#F5F2EB]">
                          {lang === 'hi' ? g.titleHi : g.titleEn}
                        </p>
                        <p className="text-xs text-[#C7C0B3]">
                          {lang === 'hi'
                            ? g.locationLabelHi
                            : g.locationLabelEn}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        )
      )}
    </div>
  );
}
