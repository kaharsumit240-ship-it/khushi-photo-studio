import { ArrowRight } from 'lucide-react';
import { UI_COPY } from '../i18n/translations';
import type { Language, PageRoute, SiteSettings } from '../types/studio';
import { ResilientImage } from '../components/ResilientImage';

interface AboutPageProps {
  lang: Language;
  settings: SiteSettings;
  onNavigate: (route: PageRoute) => void;
}

export function AboutPage({ lang, settings, onNavigate }: AboutPageProps) {
  const copy = UI_COPY[lang].about;
  const story = lang === 'hi' ? settings.aboutStoryHi : settings.aboutStoryEn;
  const location = lang === 'hi' ? settings.locationHi : settings.locationEn;

  return (
    <div className="mx-auto max-w-[1280px] space-y-16 px-5 py-12 sm:px-8">
      <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="text-xs font-medium text-[#D4AF37]">{location}</p>
          <h1 className="font-display mt-3 text-4xl font-semibold text-[#F5F2EB] sm:text-5xl">
            {copy.heading}
          </h1>
          <p className="mt-4 text-base text-[#C7C0B3]">{copy.sub}</p>
          <p className="mt-6 text-sm leading-relaxed text-[#B7B0A4]">
            {story}
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className="inline-flex items-center gap-2 rounded-md bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#070709] transition-colors hover:bg-[#E5C158]"
            >
              <span>{UI_COPY[lang].nav.bookNow}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="inline-flex items-center gap-2 rounded-md border border-white/20 px-6 py-3 text-sm font-medium text-[#F5F2EB] transition-colors hover:border-[#D4AF37]"
            >
              <span>{UI_COPY[lang].nav.gallery}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-[#D4AF37]/25 bg-[#101014]">
            <div className="aspect-square">
              <ResilientImage
                src="/assets/aistudio/bhai_2_3e9cf970.jpeg"
                alt={copy.founderTitle}
                fallbackTitle={settings.businessName}
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="border-t border-white/10 p-5">
              <p className="font-display text-xl font-semibold text-[#F5F2EB]">
                {copy.founderTitle}
              </p>
              <p className="mt-1 text-xs text-[#9C9688]">
                {copy.founderCaption}
              </p>
            </div>
          </div>
        </div>
      </div>

      <section className="border-t border-white/10 pt-12">
        <h2 className="font-display text-3xl font-semibold text-[#F5F2EB]">
          {copy.commitmentHeading}
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {copy.commitments.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-white/10 bg-[#101014] p-6"
            >
              <h3 className="font-display text-2xl font-semibold text-[#D4AF37]">
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#B7B0A4]">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#0D0D11] p-7 sm:p-10">
        <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
          {UI_COPY[lang].sections.whatsappHeading}
        </h2>
        <p className="mt-2 mb-5 text-sm text-[#A39D90]">
          {UI_COPY[lang].sections.whatsappSub}
        </p>
        <button
          type="button"
          onClick={() => onNavigate('booking')}
          className="inline-flex items-center gap-2 rounded-md bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#070709] transition-colors hover:bg-[#E5C158]"
        >
          <span>{UI_COPY[lang].nav.bookNow}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}
