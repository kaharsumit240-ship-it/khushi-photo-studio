import { MessageCircle } from 'lucide-react';
import { buildWhatsAppHref, UI_COPY } from '../i18n/translations';
import type { Language, SiteSettings } from '../types/studio';

interface WhatsAppSectionProps {
  lang: Language;
  settings: SiteSettings;
  customMessage?: string;
  compact?: boolean;
  stacked?: boolean;
}

export function WhatsAppButtons({
  lang,
  settings,
  customMessage,
  compact = false,
  stacked = false,
}: WhatsAppSectionProps) {
  const copy = UI_COPY[lang].sections;
  const message = customMessage || copy.whatsappMessagePrefix;

  return (
    <div
      className={`grid gap-3 ${
        stacked
          ? 'grid-cols-1'
          : compact
            ? 'grid-cols-1 sm:grid-cols-2'
            : 'grid-cols-1 sm:grid-cols-2'
      }`}
    >
      <a
        href={buildWhatsAppHref(settings.whatsapp1, message)}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center justify-between gap-4 rounded-lg border border-[#D4AF37]/40 bg-[#121216] px-5 py-3.5 text-left transition-colors duration-200 hover:border-[#D4AF37] hover:bg-[#191710] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
      >
        <div className="min-w-0">
          <p className="text-xs text-[#C7B377]">{copy.whatsappDesk1}</p>
          <p className="font-mono-tabular mt-0.5 truncate text-sm font-medium text-[#F5F2EB]">
            {settings.whatsapp1}
          </p>
        </div>
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#D4AF37] text-[#070709] transition-transform duration-200 group-hover:scale-105">
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
        </span>
      </a>

      <a
        href={buildWhatsAppHref(settings.whatsapp2, message)}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center justify-between gap-4 rounded-lg border border-white/15 bg-[#121216] px-5 py-3.5 text-left transition-colors duration-200 hover:border-[#D4AF37] hover:bg-[#191710] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
      >
        <div className="min-w-0">
          <p className="text-xs text-[#9C9688] group-hover:text-[#C7B377]">
            {copy.whatsappDesk2}
          </p>
          <p className="font-mono-tabular mt-0.5 truncate text-sm font-medium text-[#F5F2EB]">
            {settings.whatsapp2}
          </p>
        </div>
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#D4AF37]/40 bg-[#1B1912] text-[#D4AF37] transition-colors duration-200 group-hover:bg-[#D4AF37] group-hover:text-[#070709]">
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
        </span>
      </a>
    </div>
  );
}
