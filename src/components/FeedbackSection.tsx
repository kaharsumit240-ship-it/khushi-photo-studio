import { useState } from 'react';
import { CheckCircle2, MessageSquareText, Send, Star } from 'lucide-react';
import { UI_COPY } from '../i18n/translations';
import type { FeedbackItem, Language, ServiceItem } from '../types/studio';

interface FeedbackSectionProps {
  id?: string;
  lang: Language;
  services: ServiceItem[];
  feedbacks: FeedbackItem[];
  onFeedbackAdded: () => Promise<void>;
}

function formatFeedbackDate(raw: string, lang: Language): string {
  try {
    const dt = new Date(raw);
    if (Number.isNaN(dt.getTime())) return '';
    return dt.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export function FeedbackSection({
  id,
  lang,
  services,
  feedbacks,
  onFeedbackAdded,
}: FeedbackSectionProps) {
  const copy = UI_COPY[lang].feedback;

  const [customerName, setCustomerName] = useState('');
  const [serviceType, setServiceType] = useState('General');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const activeStars = hoverRating ?? rating;
  const averageRating =
    feedbacks.length > 0
      ? (
          feedbacks.reduce((sum, item) => sum + (Number(item.rating) || 0), 0) /
          feedbacks.length
        ).toFixed(1)
      : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitted(false);

    const trimmedName = customerName.trim();
    const trimmedMsg = message.trim();

    if (
      trimmedName.length < 2 ||
      rating < 1 ||
      rating > 5 ||
      trimmedMsg.length < 5
    ) {
      setErrorMsg(copy.validationError);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/public/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: trimmedName,
          serviceType: serviceType || 'General',
          rating,
          message: trimmedMsg,
        }),
      });

      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorMsg(json.error || copy.validationError);
        return;
      }

      setCustomerName('');
      setServiceType('General');
      setRating(5);
      setMessage('');
      setSubmitted(true);
      await onFeedbackAdded();
    } catch {
      setErrorMsg(copy.validationError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id={id}
      className="mx-auto max-w-[1280px] scroll-mt-24 px-5 sm:px-8"
    >
      <div className="border-b border-white/10 pb-6">
        <p className="text-xs font-medium text-[#D4AF37]">{copy.eyebrow}</p>
        <h2 className="font-display mt-2 text-3xl font-semibold text-[#F5F2EB] sm:text-4xl">
          {copy.heading}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A39D90]">
          {copy.sub}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        {/* Left: User-Friendly Feedback Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col justify-between rounded-2xl border border-[#D4AF37]/30 bg-[#0D0D11] p-6 sm:p-8 lg:col-span-5"
        >
          <div className="space-y-5">
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#F5F2EB]">
                {copy.formTitle}
              </h3>
              <p className="mt-1 text-xs text-[#9C9688]">{copy.formHint}</p>
            </div>

            {submitted && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-lg border border-[#D4AF37]/45 bg-[#19160C] p-3.5 text-xs text-[#E5C158]"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold text-[#F5F2EB]">
                    {copy.successTitle}
                  </p>
                  <p className="mt-0.5 text-[#D8C589]">{copy.successDesc}</p>
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg border border-red-400/40 bg-red-950/40 p-3 text-xs text-red-200"
              >
                {errorMsg}
              </div>
            )}

            <div>
              <label
                htmlFor="feedback-name"
                className="block text-xs font-medium text-[#D4CEC2]"
              >
                {copy.nameLabel} *
              </label>
              <input
                id="feedback-name"
                type="text"
                maxLength={80}
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder={copy.namePlaceholder}
                className="mt-1.5 w-full rounded-md border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-[#F5F2EB] placeholder:text-[#787266] focus:border-[#D4AF37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/60"
              />
            </div>

            <div>
              <label
                htmlFor="feedback-service"
                className="block text-xs font-medium text-[#D4CEC2]"
              >
                {copy.serviceLabel}
              </label>
              <select
                id="feedback-service"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-[#F5F2EB] focus:border-[#D4AF37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/60"
              >
                <option value="General">{copy.generalOption}</option>
                {services.map((svc) => (
                  <option key={svc.id} value={svc.titleEn}>
                    {lang === 'hi' ? svc.titleHi : svc.titleEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#D4CEC2]">
                {copy.ratingLabel} *
              </span>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <div
                  className="inline-flex items-center gap-1"
                  onMouseLeave={() => setHoverRating(null)}
                >
                  {[1, 2, 3, 4, 5].map((starValue) => {
                    const isFilled = starValue <= activeStars;
                    return (
                      <button
                        key={starValue}
                        type="button"
                        onClick={() => setRating(starValue)}
                        onMouseEnter={() => setHoverRating(starValue)}
                        aria-label={`${starValue} / 5 - ${copy.ratingDescriptions[starValue - 1]}`}
                        aria-pressed={rating === starValue}
                        className="rounded p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                      >
                        <Star
                          className={`h-6 w-6 transition-colors ${
                            isFilled
                              ? 'fill-[#D4AF37] text-[#D4AF37]'
                              : 'text-[#57524A]'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono-tabular text-xs font-medium text-[#E5C158]">
                  {activeStars}/5 · {copy.ratingDescriptions[activeStars - 1]}
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="feedback-message"
                  className="block text-xs font-medium text-[#D4CEC2]"
                >
                  {copy.messageLabel} *
                </label>
                <span className="font-mono-tabular text-[11px] text-[#8E887B]">
                  {message.length}/800
                </span>
              </div>
              <textarea
                id="feedback-message"
                rows={4}
                maxLength={800}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={copy.messagePlaceholder}
                className="mt-1.5 w-full rounded-md border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm leading-relaxed text-[#F5F2EB] placeholder:text-[#787266] focus:border-[#D4AF37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/60"
              />
              <p className="mt-1 text-[11px] text-[#8E887B]">{copy.charHint}</p>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#D4AF37] px-5 py-3 text-sm font-semibold text-[#070709] transition-colors hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] disabled:opacity-60"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? copy.submittingBtn : copy.submitBtn}</span>
          </button>
        </form>

        {/* Right: Customer Feedback List */}
        <div className="flex flex-col rounded-2xl border border-white/10 bg-[#0D0D11] p-6 sm:p-8 lg:col-span-7">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
            <div className="flex items-center gap-2.5">
              <MessageSquareText
                className="h-5 w-5 text-[#D4AF37]"
                aria-hidden="true"
              />
              <h3 className="font-display text-2xl font-semibold text-[#F5F2EB]">
                {copy.recentTitle}
              </h3>
            </div>

            {feedbacks.length > 0 && averageRating && (
              <div className="font-mono-tabular flex items-center gap-4 text-xs text-[#C7C0B3]">
                <span>
                  {copy.averageLabel}:{' '}
                  <strong className="text-[#E5C158]">{averageRating}/5</strong>
                </span>
                <span aria-hidden="true" className="text-white/20">
                  ·
                </span>
                <span>
                  {copy.countLabel}:{' '}
                  <strong className="text-[#F5F2EB]">{feedbacks.length}</strong>
                </span>
              </div>
            )}
          </div>

          {feedbacks.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-4 py-14 text-center">
              <div className="flex items-center gap-1 text-[#D4AF37]/50">
                {[1, 2, 3, 4, 5].map((idx) => (
                  <Star key={idx} className="h-5 w-5" aria-hidden="true" />
                ))}
              </div>
              <p className="font-display mt-4 text-2xl font-semibold text-[#F5F2EB]">
                {copy.emptyTitle}
              </p>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-[#9C9688]">
                {copy.emptyDesc}
              </p>
            </div>
          ) : (
            <div className="max-h-[470px] divide-y divide-white/10 overflow-y-auto pr-1">
              {feedbacks.map((item) => {
                const dateLabel = formatFeedbackDate(item.createdAt, lang);
                const safeRating = Math.min(5, Math.max(1, Number(item.rating) || 5));
                return (
                  <article key={item.id} className="py-5 first:pt-5 last:pb-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#F5F2EB]">
                          {item.customerName}
                        </p>
                        <p className="mt-0.5 text-xs text-[#9C9688]">
                          {item.serviceType}
                          {dateLabel ? ` · ${dateLabel}` : ''}
                        </p>
                      </div>
                      <div className="inline-flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((starValue) => (
                          <Star
                            key={starValue}
                            className={`h-3.5 w-3.5 ${
                              starValue <= safeRating
                                ? 'fill-[#D4AF37] text-[#D4AF37]'
                                : 'text-[#4B463F]'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                        <span className="font-mono-tabular ml-1 text-xs text-[#E5C158]">
                          {safeRating}/5
                        </span>
                      </div>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#D4CEC2]">
                      {item.message}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
