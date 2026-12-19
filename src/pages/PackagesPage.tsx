import { useState } from 'react';
import { Check } from 'lucide-react';
import { parseJsonList, UI_COPY } from '../i18n/translations';
import type { Language, PackageItem, SiteSettings } from '../types/studio';

interface PackagesPageProps {
  lang: Language;
  settings: SiteSettings;
  packages: PackageItem[];
  onSelectPackageBooking: (packageName: string) => void;
}

export function PackagesPage({
  lang,
  packages,
  onSelectPackageBooking,
}: PackagesPageProps) {
  const [filter, setFilter] = useState<string>('all');
  const copy = UI_COPY[lang];

  const categories = [
    { key: 'all', label: copy.gallery.all },
    { key: 'wedding', label: copy.gallery.wedding },
    { key: 'pre-wedding', label: copy.gallery.preWedding },
    { key: 'birthday', label: copy.gallery.birthday },
    { key: 'events', label: copy.gallery.events },
    { key: 'album-designing', label: copy.gallery.albumDesigning },
    { key: 'video-mixing', label: copy.gallery.videoMixing },
  ];

  const visiblePackages =
    filter === 'all'
      ? packages
      : packages.filter((p) => p.category === filter);

  return (
    <div className="mx-auto max-w-[1280px] space-y-12 px-5 py-12 sm:px-8">
      <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
        <div>
          <h1 className="font-display text-4xl font-semibold text-[#F5F2EB] sm:text-5xl">
            {copy.sections.packagesHeading}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A39D90]">
            {copy.sections.packagesSub}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-white/10 bg-[#101014] p-1">
          {categories.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setFilter(cat.key)}
              className={`whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-medium transition-colors ${
                filter === cat.key
                  ? 'bg-[#D4AF37] text-[#070709]'
                  : 'text-[#C7C0B3] hover:text-[#F5F2EB]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visiblePackages.map((pkg) => {
          const name = lang === 'hi' ? pkg.nameHi : pkg.nameEn;
          const priceLabel =
            lang === 'hi' ? pkg.priceLabelHi : pkg.priceLabelEn;
          const features = parseJsonList(
            lang === 'hi' ? pkg.featuresHi : pkg.featuresEn
          );

          return (
            <div
              key={pkg.id}
              className={`flex flex-col justify-between rounded-2xl border p-7 ${
                pkg.isFeatured
                  ? 'border-[#D4AF37]/60 bg-[#14120C]'
                  : 'border-white/10 bg-[#101014]'
              }`}
            >
              <div>
                <p className="text-xs font-semibold text-[#D4AF37]">
                  {priceLabel}
                </p>
                <h2 className="font-display mt-2 text-3xl font-semibold text-[#F5F2EB]">
                  {name}
                </h2>

                <ul className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm text-[#D6D0C4]">
                  {features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]"
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectPackageBooking(name)}
                className="mt-8 w-full rounded-md bg-[#D4AF37] px-5 py-3 text-xs font-semibold text-[#070709] transition-colors hover:bg-[#E5C158]"
              >
                {copy.sections.bookThisPackage}
              </button>
            </div>
          );
        })}
      </div>

      <section className="rounded-2xl border border-white/10 bg-[#0D0D11] p-7 sm:p-10">
        <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
          {copy.sections.whatsappHeading}
        </h2>
        <p className="mt-2 mb-5 text-sm text-[#A39D90]">
          {copy.sections.whatsappSub}
        </p>
        <button
          type="button"
          onClick={() => onSelectPackageBooking('')}
          className="inline-flex items-center gap-2 rounded-md bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#070709] transition-colors hover:bg-[#E5C158]"
        >
          <span>{copy.nav.bookNow}</span>
        </button>
      </section>
    </div>
  );
}
