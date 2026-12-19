import { Globe, MapPin, Shield } from 'lucide-react';
import { PAGE_TITLES, UI_COPY } from '../i18n/translations';
import type { Language, PageRoute, SiteSettings } from '../types/studio';

interface UtilityBarProps {
  lang: Language;
  activeRoute: PageRoute;
  settings: SiteSettings;
  showAdmin?: boolean;
  onNavigate: (route: PageRoute) => void;
  onToggleLang: (lang: Language) => void;
}

export function UtilityBar({
  lang,
  activeRoute,
  settings,
  showAdmin = false,
  onNavigate,
  onToggleLang,
}: UtilityBarProps) {
  const locationText =
    lang === 'hi' ? settings.locationHi : settings.locationEn;
  const pageTitle = PAGE_TITLES[activeRoute]?.[lang] || '';
  const navCopy = UI_COPY[lang].nav;

  const quickPages: { route: PageRoute; label: string }[] = [
    { route: 'about', label: navCopy.about },
    { route: 'wedding', label: navCopy.wedding },
    { route: 'pre-wedding', label: navCopy.preWedding },
    { route: 'album-designing', label: navCopy.albumDesigning },
    { route: 'video-mixing', label: navCopy.videoMixing },
  ];

  return (
    <div className="border-b border-white/[0.08] bg-[#09090D]">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-5 py-2.5 sm:px-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#C7C0B3]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" aria-hidden="true" />
          <span className="whitespace-nowrap font-medium text-[#E5E0D5]">
            {locationText}
          </span>
          {activeRoute !== 'home' && (
            <>
              <span aria-hidden="true" className="text-white/30">
                /
              </span>
              <span className="whitespace-nowrap font-medium text-[#D4AF37]">
                {pageTitle}
              </span>
            </>
          )}
        </div>

        <nav
          aria-label="Specialty pages"
          className="hidden items-center gap-5 xl:flex"
        >
          {quickPages.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className={`whitespace-nowrap shrink-0 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                  isActive
                    ? 'font-semibold text-[#D4AF37]'
                    : 'text-[#A39D90] hover:text-[#F5F2EB]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              const el = document.getElementById('feedback-section');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                return;
              }
              onNavigate('contact');
              window.setTimeout(() => {
                document
                  .getElementById('feedback-section')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 160);
            }}
            className="whitespace-nowrap shrink-0 text-xs font-medium text-[#D4AF37] transition-colors hover:text-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
          >
            {UI_COPY[lang].feedback.ctaLabel}
          </button>
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <div
            className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#121216] p-0.5"
            role="group"
            aria-label="Language switcher"
          >
            <Globe
              className="ml-1.5 mr-0.5 h-3.5 w-3.5 text-[#D4AF37]"
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={() => onToggleLang('en')}
              className={`whitespace-nowrap shrink-0 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                lang === 'en'
                  ? 'bg-[#D4AF37] text-[#070709]'
                  : 'text-[#C8C2B6] hover:text-[#F5F2EB]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onToggleLang('hi')}
              className={`whitespace-nowrap shrink-0 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                lang === 'hi'
                  ? 'bg-[#D4AF37] text-[#070709]'
                  : 'text-[#C8C2B6] hover:text-[#F5F2EB]'
              }`}
            >
              हिंदी
            </button>
          </div>

          {showAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                activeRoute === 'admin'
                  ? 'border-[#D4AF37] bg-[#1A170E] text-[#D4AF37]'
                  : 'border-white/10 text-[#9C9688] hover:border-[#D4AF37]/50 hover:text-[#F5F2EB]'
              }`}
            >
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{navCopy.admin}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
