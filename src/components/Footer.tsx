import { UI_COPY } from '../i18n/translations';
import type { Language, PageRoute, SiteSettings } from '../types/studio';

interface FooterProps {
  lang: Language;
  settings: SiteSettings;
  showAdmin?: boolean;
  onNavigate: (route: PageRoute) => void;
  onToggleLang: (lang: Language) => void;
}

export function Footer({
  lang,
  settings,
  showAdmin = false,
  onNavigate,
  onToggleLang,
}: FooterProps) {
  const nav = UI_COPY[lang].nav;
  const footer = UI_COPY[lang].footer;
  const location = lang === 'hi' ? settings.locationHi : settings.locationEn;

  const pageLinks: { route: PageRoute; label: string }[] = [
    { route: 'home', label: nav.home },
    { route: 'about', label: nav.about },
    { route: 'services', label: nav.services },
    { route: 'gallery', label: nav.gallery },
    { route: 'packages', label: nav.packages },
    { route: 'booking', label: nav.booking },
    { route: 'contact', label: nav.contact },
  ];

  const specialtyLinks: { route: PageRoute; label: string }[] = [
    { route: 'wedding', label: nav.wedding },
    { route: 'pre-wedding', label: nav.preWedding },
    { route: 'birthday', label: nav.birthday },
    { route: 'events', label: nav.events },
    { route: 'album-designing', label: nav.albumDesigning },
    { route: 'video-mixing', label: nav.videoMixing },
  ];

  return (
    <footer className="border-t border-white/10 bg-[#050507]">
      <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              aria-label={settings.businessName}
              className="mb-3 block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            >
              <img
                src="/assets/aistudio/logo_ac3bbe8c.jpeg"
                alt={settings.businessName}
                className="h-28 w-auto max-w-[280px] object-contain mix-blend-lighten sm:h-32"
              />
            </button>
            <p className="font-display text-xl font-semibold tracking-wider text-[#F5F2EB]">
              {settings.businessName}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#A39D90]">
              {location}
            </p>
            <div className="mt-5 inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#111115] p-1">
              <button
                type="button"
                onClick={() => onToggleLang('en')}
                className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
                  lang === 'en'
                    ? 'bg-[#D4AF37] text-[#070709]'
                    : 'text-[#A39D90] hover:text-[#F5F2EB]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onToggleLang('hi')}
                className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
                  lang === 'hi'
                    ? 'bg-[#D4AF37] text-[#070709]'
                    : 'text-[#A39D90] hover:text-[#F5F2EB]'
                }`}
              >
                हिंदी
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#D4AF37]">
              {footer.pagesTitle}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {pageLinks.map((item) => (
                <li key={item.route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.route)}
                    className="text-sm text-[#B7B0A4] transition-colors hover:text-[#F5F2EB]"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#D4AF37]">
              {footer.specialtiesTitle}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {specialtyLinks.map((item) => (
                <li key={item.route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.route)}
                    className="text-sm text-[#B7B0A4] transition-colors hover:text-[#F5F2EB]"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#D4AF37]">
              {footer.connectTitle}
            </h3>
            <div className="mt-4 space-y-3">
              <p className="text-sm leading-relaxed text-[#B7B0A4]">
                {lang === 'hi'
                  ? 'बुकिंग के लिए ऑनलाइन फॉर्म भरें। आधिकारिक व्हाट्सएप नंबर बुकिंग पेज पर उपलब्ध हैं।'
                  : 'Fill out the online form to reserve your date. Official WhatsApp numbers are available on the booking page.'}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('booking')}
                className="inline-flex items-center rounded-md bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#070709] transition-colors hover:bg-[#E5C158]"
              >
                {nav.bookNow}
              </button>
              {showAdmin && (
                <div>
                  <button
                    type="button"
                    onClick={() => onNavigate('admin')}
                    className="mt-2 inline-block text-xs text-[#8C867A] underline decoration-white/20 underline-offset-4 transition-colors hover:text-[#D4AF37]"
                  >
                    {footer.adminPortal}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#8C867A] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings.businessName} · {location}
          </p>
          <p>{footer.rights}</p>
        </div>
      </div>
    </footer>
  );
}
