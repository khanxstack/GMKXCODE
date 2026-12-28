import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  fallbackLabel?: string;
  ariaHidden?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  loading = 'eager',
  fetchPriority,
  fallbackLabel,
  ariaHidden,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#1B1D24] via-[#111318] to-[#08090C] text-[#A3A3A3] p-4 text-center ${className}`}
        aria-hidden={ariaHidden}
      >
        <ImageOff className="w-5 h-5 opacity-60" />
        {fallbackLabel && (
          <span className="font-mono text-[11px] tracking-wider uppercase text-[#D8D8D8]/80">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      aria-hidden={ariaHidden}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
