import { ArrowRight, MapPin } from 'lucide-react';
import { UI_COPY } from '../i18n/translations';
import type {
  FeedbackItem,
  Language,
  PageRoute,
  ServiceItem,
  SiteSettings,
} from '../types/studio';
import { FeedbackSection } from '../components/FeedbackSection';

interface ContactPageProps {
  lang: Language;
  settings: SiteSettings;
  services: ServiceItem[];
  feedbacks: FeedbackItem[];
  onFeedbackAdded: () => Promise<void>;
  onNavigate: (route: PageRoute) => void;
}

export function ContactPage({
  lang,
  settings,
  services,
  feedbacks,
  onFeedbackAdded,
  onNavigate,
}: ContactPageProps) {
  const copy = UI_COPY[lang].contact;
  const location = lang === 'hi' ? settings.locationHi : settings.locationEn;

  return (
    <div className="space-y-16 pb-16">
      <div className="mx-auto max-w-[1280px] space-y-12 px-5 pt-12 sm:px-8">
        <div className="border-b border-white/10 pb-8">
          <p className="text-xs font-medium text-[#D4AF37]">{location}</p>
          <h1 className="font-display mt-3 text-4xl font-semibold text-[#F5F2EB] sm:text-5xl">
            {copy.heading}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A39D90]">
            {copy.sub}
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-white/10 bg-[#101014] p-7 lg:col-span-5">
            <div className="flex items-center gap-2.5 text-[#D4AF37]">
              <MapPin className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
                {copy.locationCardTitle}
              </h2>
            </div>

            <p className="mt-5 text-lg font-medium text-[#F5F2EB]">
              {settings.businessName}
            </p>
            <p className="mt-2 text-base text-[#D4AF37]">{location}</p>
            <p className="mt-5 text-sm leading-relaxed text-[#A39D90]">
              {copy.hoursNote}
            </p>

            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className="mt-8 inline-flex items-center gap-2 rounded-md bg-[#D4AF37] px-5 py-3 text-xs font-semibold text-[#070709] transition-colors hover:bg-[#E5C158]"
            >
              <span>{copy.bookOnlineBtn}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#101014] p-7 lg:col-span-7">
            <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
              {copy.whatsappCardTitle}
            </h2>
            <p className="mt-2 mb-6 text-sm leading-relaxed text-[#A39D90]">
              {UI_COPY[lang].sections.whatsappSub}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className="inline-flex items-center gap-2 rounded-md bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#070709] transition-colors hover:bg-[#E5C158]"
            >
              <span>{copy.bookOnlineBtn}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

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
