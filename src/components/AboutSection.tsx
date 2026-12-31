import { ARTIST_INFO } from '../data/artworks';
import { PaperWrinkles } from './PaperWrinkles';

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="section-paper-wrinkles-alt relative overflow-hidden py-20 sm:py-28"
    >
      <PaperWrinkles variant="about" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Left column: Handwritten Heading + Medium focus */}
          <div className="lg:col-span-4">
            <h2
              id="about-heading"
              className="ink-text font-display text-5xl font-bold tracking-tight text-[#111318] sm:text-6xl"
            >
              About the Artist
            </h2>

            <svg
              aria-hidden="true"
              viewBox="0 0 120 10"
              fill="none"
              className="mt-2 h-2.5 w-24 text-[#2563EB]"
            >
              <path
                d="M2 6C34 2.5 76 3 118 6.5"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </svg>

            <div className="mt-8 space-y-6 border-t border-[#111318]/18 pt-6">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#2563EB]">
                  Main focus
                </h3>
                <p className="mt-1 font-sans text-xl text-[#111318]">
                  {ARTIST_INFO.primaryMediums.join('  ·  ')}
                </p>
              </div>

              <div>
                <h3 className="font-display text-2xl font-semibold text-[#3F4652]">
                  Also works in
                </h3>
                <p className="mt-1 font-sans text-lg leading-relaxed text-[#272D38]">
                  {ARTIST_INFO.additionalMediums.join('  ·  ')}
                </p>
              </div>
            </div>
          </div>

          {/* Right column: Bio written naturally on textured paper sheet */}
          <div className="lg:col-span-8">
            <div className="paper-sheet rounded-2xl border border-[#111318]/15 p-7 sm:p-10">
              <div className="max-w-[64ch] space-y-5 font-sans text-lg leading-[1.78] text-[#1F242E] sm:text-[1.22rem]">
                <p className="font-display text-3xl font-bold leading-snug text-[#111318] sm:text-4xl">
                  I’m thamizh Selvan, a 20-year-old student and self-taught artist.
                </p>

                <p>
                  I can’t remember exactly when I began making art, but as far back as I can
                  remember, I’ve been drawing and creating. I work across graphite, charcoal, pen,
                  colored media, oil, acrylic, and watercolor—though graphite and charcoal remain
                  my main focus.
                </p>

                <p>
                  I’m committed to continuing my artistic practice throughout my life. Capturing
                  emotion and reaching more people through my art are challenges I continue to
                  work toward.
                </p>

                <p className="border-t border-[#111318]/14 pt-5 text-[#111318]">
                  Original artworks are available for inquiry and purchase, and I welcome custom
                  commission requests.
                </p>

                <p className="pt-1 text-right font-display text-4xl font-bold text-[#2563EB]">
                  — {ARTIST_INFO.name}
                </p>
              </div>
            </div>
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
            d="M0 8 Q 220 14, 440 8 T 880 9 T 1200 7"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
        </svg>
      </div>
    </section>
  );
}
