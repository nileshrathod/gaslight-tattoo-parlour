import React, { useState } from 'react';
import { ArrowUpRight, Film, Play } from 'lucide-react';
import { MediaVideoItem } from '../types/studio';
import { useResolvedMediaUrl } from '../hooks/useResolvedMediaUrl';

interface VideoEmbedCardProps {
  item: MediaVideoItem;
}

const PLATFORM_LABELS: Record<MediaVideoItem['platform'], string> = {
  youtube: 'YouTube',
  instagram: 'Instagram',
  facebook: 'Facebook',
  'direct-url': 'Direct Video',
  'uploaded-file': 'Studio Upload',
};

export function VideoEmbedCard({ item }: VideoEmbedCardProps) {
  const [activated, setActivated] = useState(false);
  const { src: localVideoSrc } = useResolvedMediaUrl(
    item.platform === 'direct-url' ? item.sourceUrl : undefined,
    item.mediaId
  );

  const isNativeVideo = item.platform === 'uploaded-file' || item.platform === 'direct-url';
  const hasIframeEmbed = Boolean(item.embedUrl && !isNativeVideo);

  return (
    <article className="flex flex-col border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#111111]">
      {/* Media Viewport */}
      <div className="relative aspect-video w-full bg-[#151412] overflow-hidden">
        {isNativeVideo && localVideoSrc ? (
          <video
            src={localVideoSrc}
            controls
            preload="metadata"
            playsInline
            className="w-full h-full object-contain bg-black"
          >
            Your browser does not support embedded video playback.
          </video>
        ) : hasIframeEmbed && activated ? (
          <iframe
            src={item.embedUrl}
            title={item.title}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        ) : hasIframeEmbed ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#191714] to-[#0D0C0B] text-[#F3F1EC]">
            <button
              type="button"
              onClick={() => setActivated(true)}
              aria-label={`Load ${PLATFORM_LABELS[item.platform]} embed for ${item.title}`}
              className="w-14 h-14 inline-flex items-center justify-center border border-[#C8A468]/60 bg-black/50 text-[#F3F1EC] hover:bg-[#C8A468] hover:text-[#0A0A0A] transition-colors mb-4"
            >
              <Play className="w-5 h-5 ml-0.5" aria-hidden="true" />
            </button>
            <p className="font-serif text-xl">{item.title}</p>
            <p className="mt-1 text-xs text-[#A39C91]">
              Load official {PLATFORM_LABELS[item.platform]} embed
            </p>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#191714] to-[#0D0C0B] text-[#F3F1EC]">
            <Film className="w-6 h-6 text-[#C8A468] mb-3" aria-hidden="true" />
            <p className="font-serif text-2xl">{item.title}</p>
            <p className="mt-2 text-xs text-[#A39C91] max-w-sm leading-relaxed">
              {item.embedNote ||
                `${PLATFORM_LABELS[item.platform]} content is linked directly to respect platform privacy and embed rules.`}
            </p>
            {item.sourceUrl && (
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#F3F1EC] text-[#0A0A0A] hover:bg-[#C8A468] transition-colors"
              >
                View on {PLATFORM_LABELS[item.platform]}
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </div>

      {/* Unboxed Metadata Footer */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#6E675D] dark:text-[#968F84] mb-1.5">
            <span>{PLATFORM_LABELS[item.platform]}</span>
            <span aria-hidden="true">·</span>
            <span>{item.category}</span>
          </div>
          <h3 className="font-serif text-xl text-[#141311] dark:text-[#F3F1EC] leading-snug">
            {item.title}
          </h3>
          {item.caption && (
            <p className="mt-1.5 text-sm text-[#5A544B] dark:text-[#A39C91] leading-relaxed">
              {item.caption}
            </p>
          )}
        </div>

        {item.sourceUrl && item.platform !== 'uploaded-file' && (
          <div className="pt-2 border-t border-[#ECE7DE] dark:border-[#1E1E1E] flex items-center justify-between gap-2 text-xs">
            <span className="text-[#787166] dark:text-[#867F74] truncate">
              Official source link
            </span>
            <a
              href={item.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#8C6A34] dark:text-[#C8A468] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Open original
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </article>
  );
}
