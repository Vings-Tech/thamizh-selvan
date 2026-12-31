import { Image as ImageIcon } from 'lucide-react';
import { getArtworkAltText, type ArtworkSlot } from '../data/artworks';

interface ArtworkPlaceholderFrameProps {
  artwork: ArtworkSlot;
  variant?: 'card' | 'lightbox';
}

export function ArtworkPlaceholderFrame({
  artwork,
  variant = 'card',
}: ArtworkPlaceholderFrameProps) {
  const isLightbox = variant === 'lightbox';

  return (
    <div
      role="img"
      aria-label={getArtworkAltText(artwork)}
      className={`section-paper-wrinkles relative flex h-full w-full flex-col items-center justify-center overflow-hidden text-[#3F4652] select-none ${
        isLightbox
          ? 'min-h-[340px] sm:min-h-[500px] rounded-xl border border-[#111318]/18 shadow-[0_14px_34px_rgba(17,19,24,0.14)]'
          : ''
      }`}
    >
      {/* Delicate graphite drafting & framing guide lines */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 400"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <line
          x1="0"
          y1="0"
          x2="320"
          y2="400"
          stroke="#111318"
          strokeOpacity="0.1"
          strokeWidth="0.9"
        />
        <line
          x1="320"
          y1="0"
          x2="0"
          y2="400"
          stroke="#111318"
          strokeOpacity="0.1"
          strokeWidth="0.9"
        />
        <rect
          x="18"
          y="18"
          width="284"
          height="364"
          fill="none"
          stroke="#111318"
          strokeOpacity="0.18"
          strokeWidth="0.9"
          strokeDasharray="4 6"
        />
        {/* Crisp cobalt-blue corner registration ticks */}
        <path
          d="M18 38 V18 H38 M282 18 H302 V38 M18 362 V382 H38 M282 382 H302 V362"
          fill="none"
          stroke="#2563EB"
          strokeOpacity="0.6"
          strokeWidth="1.8"
        />
      </svg>

      <div className="relative z-10 flex flex-col items-center px-5 text-center">
        <div
          className={`flex items-center justify-center rounded-full border border-[#111318]/16 bg-white/92 text-[#2563EB] shadow-[0_4px_12px_rgba(17,19,24,0.06)] ${
            isLightbox ? 'h-14 w-14' : 'h-11 w-11'
          }`}
        >
          <ImageIcon className={isLightbox ? 'h-6 w-6' : 'h-5 w-5'} aria-hidden="true" />
        </div>

        <p
          className={`mt-3 font-display font-bold text-[#111318] tabular-nums ${
            isLightbox ? 'text-3xl' : 'text-2xl'
          }`}
        >
          Placeholder · {artwork.slotCode}
        </p>

        <p
          className={`mt-1 max-w-[200px] font-sans leading-snug text-[#3F4652] ${
            isLightbox ? 'text-base max-w-xs' : 'text-sm'
          }`}
        >
          Artwork image not yet supplied
        </p>
      </div>
    </div>
  );
}
