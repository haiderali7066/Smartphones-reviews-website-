'use client';

import { Smartphone } from 'lucide-react';
import { useEffect, useState } from 'react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  compact?: boolean;
  onDimensionsLoad?: (dims: { width: number; height: number }) => void;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  compact = false,
  onDimensionsLoad,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    if (compact) {
      return (
        <div
          className={`flex items-center justify-center bg-[#F3F4F6] text-[#6B7280] border border-[#E2E5EB] p-1.5 text-center ${className}`}
          role="img"
          aria-label={alt}
        >
          <Smartphone className="w-5 h-5 text-[#6B7280] shrink-0" strokeWidth={1.6} />
        </div>
      );
    }

    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F3F4F6] text-[#4B5563] border border-[#E2E5EB] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Smartphone className="w-7 h-7 mb-2 text-[#6B7280]" strokeWidth={1.5} />
        <span className="text-xs font-medium text-[#374151] line-clamp-2 max-w-[18ch]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onLoad={(e) => {
        if (onDimensionsLoad) {
          onDimensionsLoad({
            width: e.currentTarget.naturalWidth,
            height: e.currentTarget.naturalHeight,
          });
        }
      }}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
