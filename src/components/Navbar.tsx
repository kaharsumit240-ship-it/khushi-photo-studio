import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { UI_COPY } from '../i18n/translations';
import type { Language, PageRoute, SiteSettings } from '../types/studio';

interface NavbarProps {
  lang: Language;
  activeRoute: PageRoute;
  settings: SiteSettings;
  showAdmin?: boolean;
  onNavigate: (route: PageRoute) => void;
  onToggleLang: (lang: Language) => void;
}

export function Navbar({
  lang,
  activeRoute,
  settings,
  showAdmin = false,
  onNavigate,
  onToggleLang,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const copy = UI_COPY[lang].nav;

  const topLinks: { route: PageRoute; label: string }[] = [
    { route: 'home', label: copy.home },
    { route: 'services', label: copy.services },
    { route: 'gallery', label: copy.gallery },
    { route: 'packages', label: copy.packages },
    { route: 'contact', label: copy.contact },
  ];

  const allDrawerLinks: { route: PageRoute; label: string }[] = [
    { route: 'home', label: copy.home },
    { route: 'about', label: copy.about },
    { route: 'services', label: copy.services },
    { route: 'wedding', label: copy.wedding },
    { route: 'pre-wedding', label: copy.preWedding },
    { route: 'birthday', label: copy.birthday },
    { route: 'events', label: copy.events },
    { route: 'album-designing', label: copy.albumDesigning },
    { route: 'video-mixing', label: copy.videoMixing },
    { route: 'gallery', label: copy.gallery },
    { route: 'packages', label: copy.packages },
    { route: 'booking', label: copy.booking },
    { route: 'contact', label: copy.contact },
  ];

  const handleSelect = (route: PageRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070709]/95 backdrop-blur-md">
      <div className="flex h-20 w-full items-center justify-between gap-3 px-3 sm:h-24 sm:gap-4 sm:px-5 lg:gap-6 lg:px-6">
        {/* Zone 1: Brand Logo + Studio Name */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="group -ml-1 flex shrink-0 items-center gap-0 rounded-md py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] sm:-ml-2"
        >
          <img
            src="/assets/aistudio/logo_ac3bbe8c.jpeg"
            alt=""
            aria-hidden="true"
            className="h-14 w-auto max-w-[120px] bg-[#000000] object-contain mix-blend-lighten transition-transform duration-200 group-hover:scale-[1.03] sm:h-16 sm:max-w-[140px] lg:h-[76px] lg:max-w-[170px]"
          />
          <span className="font-display -ml-3 whitespace-nowrap border-[#0c0317] text-left text-base font-bold not-italic tracking-wider text-[#ddff00] no-underline transition-colors group-hover:text-[#D4AF37] sm:-ml-4 sm:text-lg lg:-ml-5 lg:text-xl">
            {settings.businessName}
          </span>
        </button>

        {/* Zone 2: 5 Single-Line Text Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-4 md:flex lg:gap-7"
        >
          {topLinks.map((item) => {
            const isActive =
              activeRoute === item.route ||
              (item.route === 'services' &&
                [
                  'wedding',
                  'pre-wedding',
                  'birthday',
                  'events',
                  'album-designing',
                  'video-mixing',
                ].includes(activeRoute));
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleSelect(item.route)}
                className={`shrink-0 whitespace-nowrap border-b py-1 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                  isActive
                    ? 'border-[#D4AF37] text-[#D4AF37]'
                    : 'border-transparent text-[#D6D0C4] hover:border-[#D4AF37]/50 hover:text-[#F5F2EB]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Trigger */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => handleSelect('booking')}
            className="hidden shrink-0 whitespace-nowrap rounded-md bg-[#D4AF37] px-5 py-2 text-xs font-semibold tracking-wide text-[#070709] transition-colors duration-200 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] md:inline-flex"
          >
            {copy.bookNow}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/15 text-[#F5F2EB] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer with all 11 pages + language switch */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0B0B0F] px-5 py-5 md:hidden">
          <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-4">
            <span className="text-xs text-[#9C9688]">
              {lang === 'hi' ? settings.locationHi : settings.locationEn}
            </span>
            <div className="inline-flex items-center rounded-md border border-white/15 bg-[#121216] p-1">
              <button
                type="button"
                onClick={() => onToggleLang('en')}
                className={`whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium transition-colors ${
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
                className={`whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                  lang === 'hi'
                    ? 'bg-[#D4AF37] text-[#070709]'
                    : 'text-[#C8C2B6] hover:text-[#F5F2EB]'
                }`}
              >
                हिंदी
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-1">
            {allDrawerLinks.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => handleSelect(item.route)}
                className={`flex min-h-[44px] items-center justify-between rounded-md px-3 text-left text-sm font-medium transition-colors ${
                  activeRoute === item.route
                    ? 'bg-[#191710] text-[#D4AF37]'
                    : 'text-[#E3DED3] hover:bg-white/5'
                }`}
              >
                <span>{item.label}</span>
              </button>
            ))}

            <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => handleSelect('booking')}
                className="flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#D4AF37] px-4 py-2.5 text-sm font-semibold text-[#070709] transition-colors hover:bg-[#E5C158]"
              >
                {copy.bookNow}
              </button>
            </div>

            {showAdmin && (
              <button
                type="button"
                onClick={() => handleSelect('admin')}
                className="mt-2 flex min-h-[44px] items-center justify-between border-t border-white/10 px-3 pt-2 text-left text-xs text-[#9C9688] hover:text-[#D4AF37]"
              >
                <span>{copy.admin}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
