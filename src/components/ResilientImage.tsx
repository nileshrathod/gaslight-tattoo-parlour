import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { useResolvedMediaUrl } from '../hooks/useResolvedMediaUrl';

interface ResilientImageProps {
  src?: string;
  mediaId?: string;
  alt: string;
  title?: string;
  width?: number;
  height?: number;
  className?: string;
  containerClassName?: string;
  loading?: 'lazy' | 'eager';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  onNaturalDimensions?: (w: number, h: number) => void;
}

export function ResilientImage({
  src,
  mediaId,
  alt,
  title,
  width,
  height,
  className = 'w-full h-full object-cover',
  containerClassName = 'relative w-full h-full overflow-hidden bg-[#E9E4DC] dark:bg-[#141414]',
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
  onNaturalDimensions,
}: ResilientImageProps) {
  const { src: resolvedSrc, loading: blobLoading } = useResolvedMediaUrl(src, mediaId);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (blobLoading) {
    return (
      <div
        className={`${containerClassName} animate-pulse`}
        aria-busy="true"
        aria-label={`Loading ${alt}`}
      />
    );
  }

  if (!resolvedSrc || failed) {
    return (
      <div
        className={`${containerClassName} flex flex-col items-center justify-center p-6 text-center bg-[#ECE8E1] dark:bg-[#151515] border border-[#DDD7CC] dark:border-[#242424]`}
        role="img"
        aria-label={alt}
      >
        <ImageOff
          className="w-5 h-5 text-[#7A7367] dark:text-[#8E877C] mb-2"
          aria-hidden="true"
        />
        <span className="font-serif text-base text-[#2D2A26] dark:text-[#DDD8CE]">
          {title || alt}
        </span>
        <span className="mt-1 text-xs text-[#6B655B] dark:text-[#90897E]">
          Image unavailable
        </span>
      </div>
    );
  }

  return (
    <div className={containerClassName}>
      {!loaded && (
        <div
          className="absolute inset-0 bg-[#EAE5DC] dark:bg-[#141414] transition-opacity duration-300"
          aria-hidden="true"
        />
      )}
      <img
        src={resolvedSrc}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        referrerPolicy="no-referrer"
        onLoad={(e) => {
          setLoaded(true);
          if (onNaturalDimensions) {
            onNaturalDimensions(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight);
          }
        }}
        onError={() => setFailed(true)}
        className={`${className} transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
