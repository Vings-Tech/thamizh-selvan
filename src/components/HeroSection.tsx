import { ArrowDownRight } from 'lucide-react';
import { ARTIST_INFO, type SectionId } from '../data/artworks';
import { HeroScene3D } from './HeroScene3D';
import { PaperWrinkles } from './PaperWrinkles';
import { SceneErrorBoundary } from './SceneErrorBoundary';

interface HeroSectionProps {
  onNavigate: (sectionId: SectionId) => void;
}

export function HeroSection({ onNavigate }: HeroSectionProps) {
  return (
    <section
      id="home"
      aria-label="Introduction"
      className="section-paper-wrinkles relative overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-24 lg:min-h-[90vh] lg:flex lg:items-center"
    >
      <PaperWrinkles variant="hero" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left column: Handwritten ink intro and primary blue actions */}
          <div className="flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-left">
            <h1 className="ink-text font-display text-[clamp(3.6rem,8.5vw,6rem)] font-bold leading-[0.94] tracking-tight text-[#111318]">
              {ARTIST_INFO.name}
            </h1>

            {/* Hand-drawn graphite & cobalt ink underline stroke */}
            <svg
              aria-hidden="true"
              viewBox="0 0 280 18"
              fill="none"
              className="mt-2 h-3.5 w-48 sm:w-64 text-[#2563EB]"
            >
              <path
                d="M3 11.5C58 5.2 145 3.6 277 9.8"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M28 15.2C96 12.1 178 12.4 252 14.5"
                stroke="#111318"
                strokeOpacity="0.32"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </svg>

            <p className="mt-5 max-w-md font-sans text-xl leading-[1.6] text-[#1F242E] sm:text-2xl">
              {ARTIST_INFO.heroIntro}
            </p>

            {/* Buttons: stacked equal width & height on mobile, side-by-side on sm+ */}
            <div className="mt-8 flex w-full max-w-[260px] flex-col gap-3.5 sm:max-w-none sm:flex-row sm:items-center sm:justify-center lg:justify-start">
              <button
                type="button"
                onClick={() => onNavigate('featured-work')}
                className="inline-flex h-12 w-full sm:w-auto sm:min-w-[176px] items-center justify-center gap-2 rounded-full bg-[#2563EB] px-7 font-sans text-lg text-white whitespace-nowrap shrink-0 shadow-[0_6px_18px_rgba(37,99,235,0.28)] transition-all duration-200 hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                <span>View Gallery</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="inline-flex h-12 w-full sm:w-auto sm:min-w-[176px] items-center justify-center rounded-full border border-[#111318]/28 bg-white/80 px-7 font-sans text-lg text-[#111318] whitespace-nowrap shrink-0 transition-all duration-200 hover:border-[#2563EB] hover:bg-blue-50/75 hover:text-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                Contact
              </button>
            </div>

            <p className="mt-6 font-display text-2xl font-semibold text-[#2563EB] sm:text-3xl">
              Original drawings &amp; custom commissions
            </p>
          </div>

          {/* Right column: Animated 3D butterfly pulling a heavy tied stone upward */}
          <div className="relative mx-auto w-full max-w-[480px] lg:col-span-6 lg:max-w-none">
            <SceneErrorBoundary
              fallback={
                <div
                  role="img"
                  aria-label="Illustration of a butterfly pulling a heavy stone tied to itself by a rope"
                  className="flex h-full min-h-[300px] w-full items-center justify-center p-4"
                >
                  <img
                    src="/assets/aistudio/image_62a1de36.png"
                    alt="Pencil drawing of a butterfly pulling a heavy stone tied to itself"
                    referrerPolicy="no-referrer"
                    className="max-h-[420px] w-auto rounded-2xl border border-[#111318]/18 shadow-[0_14px_34px_rgba(17,19,24,0.14)]"
                  />
                </div>
              }
            >
              <HeroScene3D />
            </SceneErrorBoundary>
          </div>
        </div>
      </div>

      {/* Organic hand-inked section divider */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 mx-auto max-w-6xl px-5 sm:px-8"
      >
        <svg viewBox="0 0 1200 16" preserveAspectRatio="none" className="h-4 w-full text-[#111318]/22">
          <path
            d="M0 9 Q 180 3, 360 9 T 720 8 T 1080 10 L 1200 8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
        </svg>
      </div>
    </section>
  );
}
