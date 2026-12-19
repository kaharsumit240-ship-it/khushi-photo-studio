import { useEffect, useState } from 'react';
import { Check, CheckCircle2, MessageCircle } from 'lucide-react';
import { buildWhatsAppHref, UI_COPY } from '../i18n/translations';
import type { Language, ServiceItem, SiteSettings } from '../types/studio';
import { WhatsAppButtons } from '../components/WhatsAppSection';

interface BookingPageProps {
  lang: Language;
  settings: SiteSettings;
  services: ServiceItem[];
  preselectedService: string;
  preselectedDate?: string;
}

export function BookingPage({
  lang,
  settings,
  services,
  preselectedService,
  preselectedDate = '',
}: BookingPageProps) {
  const copy = UI_COPY[lang].booking;

  const defaultService =
    preselectedService ||
    (services[0]
      ? lang === 'hi'
        ? services[0].titleHi
        : services[0].titleEn
      : 'Wedding Photography');

  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [serviceType, setServiceType] = useState(defaultService);
  const [eventDate, setEventDate] = useState(preselectedDate);
  const [eventLocation, setEventLocation] = useState(
    lang === 'hi' ? 'हरदा, मध्य प्रदेश' : 'Harda, Madhya Pradesh'
  );
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedRef, setConfirmedRef] = useState<number | null>(null);
  const [submittedPayload, setSubmittedPayload] = useState<{
    customerName: string;
    mobileNumber: string;
    serviceType: string;
    eventDate: string;
    eventLocation: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (preselectedService) {
      setServiceType(preselectedService);
    }
  }, [preselectedService]);

  useEffect(() => {
    if (preselectedDate) {
      setEventDate(preselectedDate);
    }
  }, [preselectedDate]);

  const serviceOptions = services.map((s) =>
    lang === 'hi' ? s.titleHi : s.titleEn
  );
  if (preselectedService && !serviceOptions.includes(preselectedService)) {
    serviceOptions.unshift(preselectedService);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const digitsCount = mobileNumber.replace(/\D/g, '').length;
    if (
      customerName.trim().length < 2 ||
      digitsCount < 10 ||
      !serviceType.trim() ||
      !eventDate.trim() ||
      eventLocation.trim().length < 2
    ) {
      setErrorMsg(copy.validationError);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customerName: customerName.trim(),
        mobileNumber: mobileNumber.trim(),
        serviceType: serviceType.trim(),
        eventDate: eventDate.trim(),
        eventLocation: eventLocation.trim(),
        message: message.trim(),
      };

      const res = await fetch('/api/public/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || copy.validationError);
        return;
      }

      setConfirmedRef(data.booking?.id ?? 1);
      setSubmittedPayload(payload);
      setCustomerName('');
      setMobileNumber('');
      setEventDate('');
      setMessage('');
    } catch {
      setErrorMsg(copy.validationError);
    } finally {
      setSubmitting(false);
    }
  };

  const whatsAppSummary = submittedPayload
    ? `Hello KHUSHI PHOTO STUDIO (Harda), I submitted booking #${confirmedRef}.\nName: ${submittedPayload.customerName}\nMobile: ${submittedPayload.mobileNumber}\nService: ${submittedPayload.serviceType}\nDate: ${submittedPayload.eventDate}\nLocation: ${submittedPayload.eventLocation}\nMessage: ${submittedPayload.message || '-'}`
    : '';

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8">
      <div className="border-b border-white/10 pb-8">
        <p className="text-xs font-medium text-[#D4AF37]">
          {lang === 'hi' ? settings.locationHi : settings.locationEn}
        </p>
        <h1 className="font-display mt-3 text-4xl font-semibold text-[#F5F2EB] sm:text-5xl">
          {copy.heading}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A39D90]">
          {copy.sub}
        </p>
      </div>

      {confirmedRef !== null ? (
        <div className="mt-10 rounded-2xl border border-[#D4AF37]/50 bg-[#12110C] p-8">
          <div className="flex items-start gap-4">
            <CheckCircle2
              className="mt-1 h-7 w-7 shrink-0 text-[#D4AF37]"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-display text-3xl font-semibold text-[#F5F2EB]">
                {copy.successTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#C7C0B3]">
                {copy.successDesc}
              </p>
              <p className="font-mono-tabular mt-4 text-sm font-semibold text-[#D4AF37]">
                {copy.referencePrefix}: #KPS-{confirmedRef}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={buildWhatsAppHref(settings.whatsapp1, whatsAppSummary)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold text-[#070709] hover:bg-[#E5C158]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {copy.sendOnWhatsapp} ·{' '}
                    {UI_COPY[lang].sections.whatsappContact1} (
                    {settings.whatsapp1})
                  </span>
                </a>
                <a
                  href={buildWhatsAppHref(settings.whatsapp2, whatsAppSummary)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border border-[#D4AF37]/50 px-5 py-2.5 text-xs font-semibold text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#070709]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {copy.sendOnWhatsapp} ·{' '}
                    {UI_COPY[lang].sections.whatsappContact2} (
                    {settings.whatsapp2})
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() => setConfirmedRef(null)}
                  className="rounded-md border border-white/20 px-5 py-2.5 text-xs font-medium text-[#F5F2EB] hover:border-white/40"
                >
                  {copy.bookAnother}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-2xl border border-white/10 bg-[#101014] p-6 sm:p-9 lg:col-span-7"
          >
          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-red-400/40 bg-red-950/40 px-4 py-3 text-sm text-red-200"
            >
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label
                htmlFor="booking-name"
                className="block text-xs font-medium text-[#D6D0C4]"
              >
                {copy.nameLabel} *
              </label>
              <input
                id="booking-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder={copy.namePlaceholder}
                className="mt-2 w-full rounded-md border border-white/15 bg-[#070709] px-4 py-3 text-sm text-[#F5F2EB] placeholder-[#6D685F] focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="booking-mobile"
                className="block text-xs font-medium text-[#D6D0C4]"
              >
                {copy.mobileLabel} *
              </label>
              <input
                id="booking-mobile"
                type="tel"
                required
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder={copy.mobilePlaceholder}
                className="font-mono-tabular mt-2 w-full rounded-md border border-white/15 bg-[#070709] px-4 py-3 text-sm text-[#F5F2EB] placeholder-[#6D685F] focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="booking-service"
                className="block text-xs font-medium text-[#D6D0C4]"
              >
                {copy.serviceLabel} *
              </label>
              <select
                id="booking-service"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                className="mt-2 w-full rounded-md border border-white/15 bg-[#070709] px-4 py-3 text-sm text-[#F5F2EB] focus:border-[#D4AF37] focus:outline-none"
              >
                {serviceOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="booking-date"
                className="block text-xs font-medium text-[#D6D0C4]"
              >
                {copy.dateLabel} *
              </label>
              <input
                id="booking-date"
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="font-mono-tabular mt-2 w-full rounded-md border border-white/15 bg-[#070709] px-4 py-3 text-sm text-[#F5F2EB] focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="booking-location"
              className="block text-xs font-medium text-[#D6D0C4]"
            >
              {copy.locationLabel} *
            </label>
            <input
              id="booking-location"
              type="text"
              required
              value={eventLocation}
              onChange={(e) => setEventLocation(e.target.value)}
              placeholder={copy.locationPlaceholder}
              className="mt-2 w-full rounded-md border border-white/15 bg-[#070709] px-4 py-3 text-sm text-[#F5F2EB] placeholder-[#6D685F] focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="booking-message"
              className="block text-xs font-medium text-[#D6D0C4]"
            >
              {copy.messageLabel}
            </label>
            <textarea
              id="booking-message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={copy.messagePlaceholder}
              className="mt-2 w-full rounded-md border border-white/15 bg-[#070709] px-4 py-3 text-sm text-[#F5F2EB] placeholder-[#6D685F] focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
            <p className="text-xs text-[#9C9688]">
              {settings.businessName} ·{' '}
              {lang === 'hi' ? settings.locationHi : settings.locationEn}
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-[#D4AF37] px-7 py-3 text-sm font-semibold text-[#070709] transition-colors hover:bg-[#E5C158] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? copy.submittingBtn : copy.submitBtn}
            </button>
          </div>
        </form>

          <aside className="space-y-6 rounded-2xl border border-[#D4AF37]/30 bg-[#0D0D11] p-6 sm:p-8 lg:col-span-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#F5F2EB]">
                {copy.sideHelpTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#A39D90]">
                {copy.sideHelpSub}
              </p>
            </div>

            <ul className="space-y-3 border-t border-white/10 pt-5 text-sm text-[#D6D0C4]">
              {copy.sideHelpPoints.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]"
                    aria-hidden="true"
                  />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            <div className="border-t border-white/10 pt-5">
              <WhatsAppButtons lang={lang} settings={settings} stacked />
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
