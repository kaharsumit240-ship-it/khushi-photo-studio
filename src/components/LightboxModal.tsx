import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { UI_COPY } from '../i18n/translations';
import type { GalleryItem, Language } from '../types/studio';
import { ResilientImage } from './ResilientImage';

interface LightboxModalProps {
  item: GalleryItem | null;
  items: GalleryItem[];
  lang: Language;
  onClose: () => void;
  onSelectItem: (item: GalleryItem) => void;
  onBookSimilar: (category: string) => void;
}

export function LightboxModal({
  item,
  items,
  lang,
  onClose,
  onSelectItem,
  onBookSimilar,
}: LightboxModalProps) {
  const currentIndex = item
    ? items.findIndex((entry) => entry.id === item.id)
    : -1;
  const hasMultiple = items.length > 1 && currentIndex >= 0;

  const goPrev = () => {
    if (!hasMultiple) return;
    const prevIdx = (currentIndex - 1 + items.length) % items.length;
    onSelectItem(items[prevIdx]);
  };

  const goNext = () => {
    if (!hasMultiple) return;
    const nextIdx = (currentIndex + 1) % items.length;
    onSelectItem(items[nextIdx]);
  };

  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasMultiple) {
        const prevIdx = (currentIndex - 1 + items.length) % items.length;
        onSelectItem(items[prevIdx]);
      }
      if (e.key === 'ArrowRight' && hasMultiple) {
        const nextIdx = (currentIndex + 1) % items.length;
        onSelectItem(items[nextIdx]);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, items, currentIndex, hasMultiple, onClose, onSelectItem]);

  if (!item) return null;

  const title = lang === 'hi' ? item.titleHi : item.titleEn;
  const location = lang === 'hi' ? item.locationLabelHi : item.locationLabelEn;
  const copy = UI_COPY[lang].gallery;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-[#0B0B0F]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
          <div className="font-mono-tabular text-xs text-[#C7B377]">
            {hasMultiple
              ? `${String(currentIndex + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`
              : 'KHUSHI PHOTO STUDIO'}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 bg-[#121216] text-[#F5F2EB] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative bg-black">
          <ResilientImage
            src={item.imageUrl}
            alt={title}
            fallbackTitle={title}
            className="max-h-[68vh] w-full object-contain"
          />

          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label={copy.prevPhoto}
                className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md border border-white/20 bg-black/75 text-[#F5F2EB] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label={copy.nextPhoto}
                className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md border border-white/20 bg-black/75 text-[#F5F2EB] transition-colors hover:border-[#D4AF37] hover:text-[#D4AF37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-2xl font-semibold text-[#F5F2EB]">
              {title}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#9C9688]">
              <span>{location}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{item.cameraMeta}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onBookSimilar(item.category);
            }}
            className="shrink-0 whitespace-nowrap rounded-md bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold text-[#070709] transition-colors hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
          >
            {copy.bookSimilar}
          </button>
        </div>
      </div>
    </div>
  );
}
