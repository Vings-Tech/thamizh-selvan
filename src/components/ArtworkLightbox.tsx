import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  getArtworkAltText,
  getArtworkDisplayLabel,
  type ArtworkSlot,
} from '../data/artworks';
import { ArtworkPlaceholderFrame } from './ArtworkPlaceholderFrame';
import { PaperWrinkles } from './PaperWrinkles';

interface ArtworkLightboxProps {
  artworks: ArtworkSlot[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
  onInquire: (artwork: ArtworkSlot) => void;
}

export function ArtworkLightbox({
  artworks,
  activeIndex,
  onClose,
  onChangeIndex,
  onInquire,
}: ArtworkLightboxProps) {
  const [imageError, setImageError] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const isOpen = activeIndex !== null;
  const currentArtwork = activeIndex !== null ? artworks[activeIndex] : null;
  const total = artworks.length;

  useEffect(() => {
    setImageError(false);
  }, [activeIndex]);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 10);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowLeft' && activeIndex !== null) {
        onChangeIndex((activeIndex - 1 + total) % total);
      } else if (event.key === 'ArrowRight' && activeIndex !== null) {
        onChangeIndex((activeIndex + 1) % total);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, activeIndex, total, onClose, onChangeIndex]);

  if (!isOpen || !currentArtwork || activeIndex === null) {
    return null;
  }

  const handlePrev = () => onChangeIndex((activeIndex - 1 + total) % total);
  const handleNext = () => onChangeIndex((activeIndex + 1) % total);
  const displayLabel = getArtworkDisplayLabel(currentArtwork);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${displayLabel} full-screen artwork viewer`}
      className="section-paper-wrinkles fixed inset-0 z-[100] flex flex-col overflow-hidden"
    >
      <PaperWrinkles variant="hero" />

      {/* Top viewer bar */}
      <div className="relative z-10 flex items-center justify-between gap-4 border-b border-[#111318]/14 bg-[#FCFBF8]/88 px-4 py-3 backdrop-blur-sm sm:px-6 sm:py-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-display text-2xl font-bold text-[#2563EB] shrink-0 tabular-nums">
            {currentArtwork.slotCode} / {String(total).padStart(2, '0')}
          </span>
          <span aria-hidden="true" className="text-[#9CA3AF]">
            ·
          </span>
          <h2 className="truncate font-display text-2xl font-bold text-[#111318] sm:text-3xl">
            {displayLabel}
          </h2>
        </div>

        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close full-screen viewer"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#111318]/20 bg-white text-[#111318] transition-colors hover:border-[#2563EB] hover:bg-blue-50 hover:text-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] shrink-0"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main viewport */}
      <div
        onClick={onClose}
        className="relative z-10 flex flex-1 items-center justify-center overflow-y-auto px-4 py-6 sm:px-16"
      >
        {/* Previous button (desktop flank) */}
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            handlePrev();
          }}
          aria-label="Previous artwork"
          className="hidden sm:flex absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 h-12 w-12 items-center justify-center rounded-full border border-[#111318]/18 bg-white text-[#111318] shadow-[0_6px_18px_rgba(17,19,24,0.08)] transition-colors hover:border-[#2563EB] hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        {/* Image / Placeholder mat card */}
        <div
          onClick={(event) => event.stopPropagation()}
          className="w-full max-w-2xl"
        >
          {currentArtwork.imageUrl && !imageError ? (
            <div className="paper-sheet flex max-h-[65vh] items-center justify-center overflow-hidden rounded-2xl border border-[#111318]/15 p-3">
              <img
                src={currentArtwork.imageUrl}
                alt={getArtworkAltText(currentArtwork)}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="max-h-[60vh] w-auto rounded-lg object-contain"
              />
            </div>
          ) : (
            <div className="mx-auto max-w-md rounded-2xl border border-[#111318]/15 bg-white/95 p-3 shadow-[0_14px_38px_rgba(17,19,24,0.12)]">
              <ArtworkPlaceholderFrame artwork={currentArtwork} variant="lightbox" />
            </div>
          )}

          {/* Provided artwork details */}
          <div className="paper-sheet mt-5 flex flex-col gap-4 rounded-2xl border border-[#111318]/15 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5">
              <p className="font-display text-2xl font-bold text-[#111318]">{displayLabel}</p>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-sans text-base text-[#272D38]">
                <span className={currentArtwork.medium ? '' : 'text-[#525A66]'}>
                  {currentArtwork.medium ?? 'Art Of thamizh'}
                </span>
                {currentArtwork.dimensions && (
                  <>
                    <span aria-hidden="true" className="text-[#9CA3AF]">
                      ·
                    </span>
                    <span className="tabular-nums">{currentArtwork.dimensions}</span>
                  </>
                )}
                {currentArtwork.availabilityOrPrice && (
                  <>
                    <span aria-hidden="true" className="text-[#9CA3AF]">
                      ·
                    </span>
                    <span className="text-[#2563EB]">
                      {currentArtwork.availabilityOrPrice}
                    </span>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onInquire(currentArtwork)}
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#2563EB] px-5 font-sans text-base text-white whitespace-nowrap shrink-0 shadow-[0_4px_14px_rgba(37,99,235,0.24)] transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              Ask the Price
            </button>
          </div>
        </div>

        {/* Next button (desktop flank) */}
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            handleNext();
          }}
          aria-label="Next artwork"
          className="hidden sm:flex absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 h-12 w-12 items-center justify-center rounded-full border border-[#111318]/18 bg-white text-[#111318] shadow-[0_6px_18px_rgba(17,19,24,0.08)] transition-colors hover:border-[#2563EB] hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>

      {/* Mobile bottom navigation controls */}
      <div className="relative z-10 flex sm:hidden items-center justify-between gap-3 border-t border-[#111318]/14 bg-[#FCFBF8]/95 px-4 py-3">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous artwork"
          className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-[#111318]/20 bg-white font-sans text-lg text-[#111318] active:bg-blue-50"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>Previous</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next artwork"
          className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-[#111318]/20 bg-white font-sans text-lg text-[#111318] active:bg-blue-50"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
