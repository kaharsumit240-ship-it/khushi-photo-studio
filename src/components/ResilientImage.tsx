import { useState } from 'react';
import { Camera } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

function isSafeDisplaySrc(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/src/assets/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src || !isSafeDisplaySrc(src)) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#16161B] via-[#0F0F13] to-[#1C1810] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Camera className="mb-3 h-7 w-7 text-[#D4AF37]/80" aria-hidden="true" />
        <p className="font-display text-lg text-[#F5F2EB]">
          {fallbackTitle || alt}
        </p>
        <p className="mt-1 text-xs text-[#9C9688]">KHUSHI PHOTO STUDIO · Harda</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
