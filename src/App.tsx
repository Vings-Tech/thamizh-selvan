import { useCallback, useEffect, useState } from 'react';
import {
  ARTWORK_SLOTS,
  NAV_ITEMS,
  getArtworkDisplayLabel,
  type ArtworkSlot,
  type SectionId,
} from './data/artworks';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { FeaturedWorkSection } from './components/FeaturedWorkSection';
import { ArtworkLightbox } from './components/ArtworkLightbox';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [selectedArtworkLabel, setSelectedArtworkLabel] = useState<string | null>(null);

  const handleNavigate = useCallback((sectionId: SectionId) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (!element) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }, []);

  const handleInquireArtwork = useCallback(
    (artwork: ArtworkSlot) => {
      setSelectedArtworkLabel(getArtworkDisplayLabel(artwork));
      setLightboxIndex(null);
      window.setTimeout(() => {
        handleNavigate('contact');
      }, 60);
    },
    [handleNavigate]
  );

  // Track active section while scrolling
  useEffect(() => {
    const sectionIds = NAV_ITEMS.map((item) => item.id);

    const updateActiveFromScroll = () => {
      const scrollMarker = window.scrollY + Math.min(220, window.innerHeight * 0.28);

      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40
      ) {
        setActiveSection('contact');
        return;
      }

      let current: SectionId = 'home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.offsetTop <= scrollMarker) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    updateActiveFromScroll();
    window.addEventListener('scroll', updateActiveFromScroll, { passive: true });
    window.addEventListener('resize', updateActiveFromScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateActiveFromScroll);
      window.removeEventListener('resize', updateActiveFromScroll);
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-[#F8F7F3] text-[#111318]">
      {/* Continuous subtle cold-press cotton paper grain across the entire viewport */}
      <div
        aria-hidden="true"
        className="paper-grain-overlay pointer-events-none fixed inset-0 z-0"
      />

      <div className="relative z-10">
        <a
          href="#home"
          onClick={(event) => {
            event.preventDefault();
            handleNavigate('home');
          }}
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-full focus:bg-[#2563EB] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>

        <Navbar activeSection={activeSection} onNavigate={handleNavigate} />

        <main>
          <HeroSection onNavigate={handleNavigate} />
          <AboutSection />
          <FeaturedWorkSection
            onSelectArtwork={(index) => setLightboxIndex(index)}
            onNavigate={handleNavigate}
          />
          <ContactSection selectedArtworkLabel={selectedArtworkLabel} />
        </main>

        <Footer />
      </div>

      <ArtworkLightbox
        artworks={ARTWORK_SLOTS}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={(nextIndex) => setLightboxIndex(nextIndex)}
        onInquire={handleInquireArtwork}
      />
    </div>
  );
}
