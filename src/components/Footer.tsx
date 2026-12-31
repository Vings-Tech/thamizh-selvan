import { ARTIST_INFO } from '../data/artworks';
import { PaperWrinkles } from './PaperWrinkles';

export function Footer() {
  return (
    <footer className="section-paper-wrinkles relative overflow-hidden border-t border-[#111318]/18 py-9">
      <PaperWrinkles variant="footer" />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-5 text-center sm:flex-row sm:px-8 sm:text-left">
        <p className="font-display text-2xl font-bold tracking-tight text-[#111318]">
          {ARTIST_INFO.name}
        </p>
        <a
          href="https://www.instagram.com/vingstechofficial/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Visit Vingstech Official on Instagram"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-[#2563EB]/35 bg-white shadow-[0_0_12px_rgba(37,99,235,0.35),0_0_28px_rgba(37,99,235,0.2)] transition-shadow hover:shadow-[0_0_18px_rgba(37,99,235,0.6),0_0_38px_rgba(37,99,235,0.35)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
        >
          <img src="/Icon.png" alt="" className="h-9 w-9 rounded-full object-cover" />
        </a>
        <p className="font-sans text-base text-[#3F4652]">
          © [2027] {ARTIST_INFO.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
