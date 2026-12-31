import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ARTIST_INFO, NAV_ITEMS, type SectionId } from '../data/artworks';

interface NavbarProps {
  activeSection: SectionId;
  onNavigate: (sectionId: SectionId) => void;
}

export function Navbar({ activeSection, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(event.target as Node)
      ) {
        setMobileOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [mobileOpen]);

  const handleLinkClick = (sectionId: SectionId) => {
    setMobileOpen(false);
    onNavigate(sectionId);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4 pointer-events-none">
      <div
        ref={navContainerRef}
        className="mx-auto max-w-5xl pointer-events-auto relative"
      >
        <nav
          aria-label="Primary navigation"
          className="flex h-14 items-center justify-between gap-4 rounded-full border border-[#111318]/18 bg-[#FCFBF8]/92 px-2.5 sm:px-3.5 shadow-[0_8px_28px_rgba(17,19,24,0.1)] backdrop-blur-md"
        >
          {/* Left: Circular blue monogram + Handwritten Artist Name */}
          <a
            href="#home"
            onClick={(event) => {
              event.preventDefault();
              handleLinkClick('home');
            }}
            className="flex items-center gap-2.5 rounded-full py-1 pl-0.5 pr-2 text-[#111318] transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] shrink-0 whitespace-nowrap"
          >
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2563EB] font-display text-xl font-bold tracking-tight text-white shadow-[0_4px_12px_rgba(37,99,235,0.28)]"
            >
              {ARTIST_INFO.monogram}
            </span>
            <span className="font-display text-2xl font-bold tracking-tight text-[#111318]">
              {ARTIST_INFO.name}
            </span>
          </a>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1 pr-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    handleLinkClick(item.id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`rounded-full px-4 py-1.5 font-sans text-lg whitespace-nowrap shrink-0 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                    isActive
                      ? 'bg-[#2563EB] text-white shadow-[0_4px_14px_rgba(37,99,235,0.3)]'
                      : 'text-[#272D38] hover:bg-[#111318]/6 hover:text-[#111318]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex md:hidden h-10 w-10 items-center justify-center rounded-full border border-[#111318]/18 bg-[#F5F3EE] text-[#111318] transition-colors hover:bg-[#111318]/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] shrink-0"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>

        {/* Mobile dropdown panel */}
        {mobileOpen && (
          <div
            id="mobile-nav-menu"
            role="menu"
            aria-label="Mobile navigation"
            className="md:hidden mt-2.5 overflow-hidden rounded-3xl border border-[#111318]/16 bg-[#FCFBF8]/98 p-2.5 shadow-[0_18px_46px_rgba(17,19,24,0.16)] backdrop-blur-md"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    role="menuitem"
                    onClick={(event) => {
                      event.preventDefault();
                      handleLinkClick(item.id);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-[48px] items-center justify-between rounded-2xl px-4 py-3 font-sans text-xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                      isActive
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#1F242E] hover:bg-[#111318]/6 hover:text-[#111318]'
                    }`}
                  >
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
