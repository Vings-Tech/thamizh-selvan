import { useState } from 'react';
import { Expand } from 'lucide-react';
import {
  ARTWORK_SLOTS,
  getArtworkAltText,
  getArtworkDisplayLabel,
  type ArtworkSlot,
  type SectionId,
} from '../data/artworks';
import { ArtworkPlaceholderFrame } from './ArtworkPlaceholderFrame';
import { PaperWrinkles } from './PaperWrinkles';

interface FeaturedWorkSectionProps {
  onSelectArtwork: (index: number) => void;
  onNavigate: (sectionId: SectionId) => void;
}

interface ArtworkCardMediaProps {
  artwork: ArtworkSlot;
}

function ArtworkCardMedia({ artwork }: ArtworkCardMediaProps) {
  const [imageError, setImageError] = useState(false);

  if (!artwork.imageUrl || imageError) {
    return <ArtworkPlaceholderFrame artwork={artwork} variant="card" />;
  }

  return (
    <img
      src={artwork.imageUrl}
      alt={getArtworkAltText(artwork)}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setImageError(true)}
      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
    />
  );
}

export function FeaturedWorkSection({
  onSelectArtwork,
  onNavigate,
}: FeaturedWorkSectionProps) {
  return (
    <section
      id="featured-work"
      aria-labelledby="featured-work-heading"
      className="section-paper-wrinkles relative overflow-hidden py-20 sm:py-28"
    >
      <PaperWrinkles variant="gallery" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="featured-work-heading"
              className="ink-text font-display text-5xl font-bold tracking-tight text-[#111318] sm:text-6xl"
            >
              Featured Work
            </h2>
            <svg
              aria-hidden="true"
              viewBox="0 0 120 10"
              fill="none"
              className="mt-2 h-2.5 w-24 text-[#2563EB]"
            >
              <path
                d="M2 5.5C36 2.8 78 3.2 118 6.8"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </svg>
            <p className="mt-4 max-w-xl font-sans text-lg leading-relaxed text-[#272D38] sm:text-xl">
              Selected gallery slots prepared for original drawings and paintings. Click any card
              to open the full-screen viewer.
            </p>
          </div>

          <p className="font-display text-3xl font-semibold text-[#2563EB] shrink-0">
            20 artwork slots
          </p>
        </div>

        {/* 20-slot responsive mat-board gallery grid */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 sm:gap-6">
          {ARTWORK_SLOTS.map((artwork, index) => {
            const displayLabel = getArtworkDisplayLabel(artwork);
            const hasMetaRow = Boolean(artwork.dimensions || artwork.availabilityOrPrice);

            return (
              <button
                key={artwork.id}
                type="button"
                onClick={() => onSelectArtwork(index)}
                aria-label={`Open ${displayLabel} in full-screen viewer`}
                className="paper-sheet group flex flex-col overflow-hidden rounded-2xl border border-[#111318]/15 p-2.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2563EB]/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                {/* Artwork image or clearly labeled placeholder */}
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-[#111318]/12 bg-[#F5F3EE]">
                  <ArtworkCardMedia artwork={artwork} />

                  <span
                    aria-hidden="true"
                    className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#111318]/15 bg-white/92 text-[#111318] opacity-0 shadow-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    <Expand className="h-3.5 w-3.5" />
                  </span>
                </div>

                {/* Card details: strictly avoids inventing titles, dimensions, prices, or availability */}
                <div className="flex flex-1 flex-col justify-between gap-2 px-1.5 pt-3.5 pb-1.5">
                  <div>
                    <h3 className="font-display text-2xl font-bold leading-snug text-[#111318]">
                      {displayLabel}
                    </h3>
                    <p
                      className={`mt-0.5 font-sans text-base ${
                        artwork.medium ? 'text-[#272D38]' : 'text-[#525A66]'
                      }`}
                    >
                      {artwork.medium ?? 'Art Of thamizh'}
                    </p>
                  </div>

                  {hasMetaRow ? (
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-[#111318]/12 pt-2 font-sans text-sm text-[#272D38] tabular-nums">
                      {artwork.dimensions && <span>{artwork.dimensions}</span>}
                      {artwork.dimensions && artwork.availabilityOrPrice && (
                        <span aria-hidden="true" className="text-[#9CA3AF]">
                          ·
                        </span>
                      )}
                      {artwork.availabilityOrPrice && (
                        <span className="text-[#2563EB]">{artwork.availabilityOrPrice}</span>
                      )}
                    </div>
                  ) : (
                    <div className="min-h-[1rem]" aria-hidden="true" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Invitation to inquire or request a custom commission */}
        <div className="paper-sheet mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#111318]/16 px-6 py-5 sm:flex-row sm:items-center">
          <p className="font-sans text-lg leading-relaxed text-[#1F242E] sm:text-xl">
            Interested in the price of an artwork or looking for a custom drawing? Feel free to
            send an inquiry directly.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="inline-flex h-11 items-center justify-center rounded-full bg-[#2563EB] px-6 font-sans text-lg text-white whitespace-nowrap shrink-0 shadow-[0_6px_16px_rgba(37,99,235,0.25)] transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            Inquire Now
          </button>
        </div>
      </div>

      {/* Organic hand-inked section divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 mx-auto max-w-6xl px-5 sm:px-8"
      >
        <svg viewBox="0 0 1200 16" preserveAspectRatio="none" className="h-4 w-full text-[#111318]/22">
          <path
            d="M0 9 Q 260 3, 520 9 T 960 8 T 1200 9"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
        </svg>
      </div>
    </section>
  );
}
