import { useState } from 'react';
import { UI_COPY } from '../i18n/translations';
import type { GalleryItem, Language } from '../types/studio';
import { ResilientImage } from '../components/ResilientImage';

interface GalleryPageProps {
  lang: Language;
  gallery: GalleryItem[];
  onOpenLightbox: (item: GalleryItem) => void;
}

export function GalleryPage({
  lang,
  gallery,
  onOpenLightbox,
}: GalleryPageProps) {
  const [filter, setFilter] = useState<string>('all');
  const copy = UI_COPY[lang];

  const categories = [
    { key: 'all', label: copy.gallery.all },
    { key: 'wedding', label: copy.gallery.wedding },
    { key: 'pre-wedding', label: copy.gallery.preWedding },
    { key: 'birthday', label: copy.gallery.birthday },
    { key: 'events', label: copy.gallery.events },
    { key: 'album-designing', label: copy.gallery.albumDesigning },
  ];

  const filtered =
    filter === 'all'
      ? gallery
      : gallery.filter((item) => item.category === filter);

  return (
    <div className="mx-auto max-w-[1280px] space-y-10 px-5 py-12 sm:px-8">
      <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
        <div>
          <h1 className="font-display text-4xl font-semibold text-[#F5F2EB] sm:text-5xl">
            {copy.sections.galleryHeading}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A39D90]">
            {copy.sections.gallerySub}
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5 rounded-lg border border-white/10 bg-[#101014] p-1"
          role="group"
          aria-label="Gallery category filters"
        >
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

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#101014] px-6 py-16 text-center text-sm text-[#9C9688]">
          {copy.gallery.empty}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const title = lang === 'hi' ? item.titleHi : item.titleEn;
            const loc =
              lang === 'hi' ? item.locationLabelHi : item.locationLabelEn;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenLightbox(item)}
                className="group overflow-hidden rounded-xl border border-white/10 bg-[#101014] text-left transition-colors duration-200 hover:border-[#D4AF37]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#18181D]">
                  <ResilientImage
                    src={item.imageUrl}
                    alt={title}
                    fallbackTitle={title}
                    className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                      item.category === 'album-designing' ||
                      item.category === 'video-mixing'
                        ? 'object-center'
                        : 'object-top'
                    }`}
                  />
                </div>
                <div className="p-5">
                  <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
                    {title}
                  </h2>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#9C9688]">
                    <span>{loc}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{item.cameraMeta}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

    </div>
  );
}
