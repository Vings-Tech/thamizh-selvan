export interface ArtworkSlot {
  id: number;
  slotCode: string;
  /** Replace null with the real artwork image URL (e.g. "/images/work-01.jpg"). */
  imageUrl: string | null;
  /** Meaningful description for real artwork. Placeholder copy is shown when imageUrl is null. */
  altText?: string | null;
  /** Artist-supplied title. Leave null until provided. */
  title: string | null;
  /** Medium used (e.g. "Graphite on paper"). Leave null until provided. */
  medium: string | null;
  /** Physical dimensions (e.g. "29.7 × 42 cm"). Leave null until provided. */
  dimensions: string | null;
  /** Availability or price note (e.g. "Available" or price). Leave null until provided. */
  availabilityOrPrice: string | null;
}

export const ARTIST_INFO = {
  name: 'thamizh Selvan',
  monogram: 'TS',
  heroIntro: 'Self-taught artist working across graphite, charcoal, and other mediums.',
  phoneDisplay: '+919487252857',
  phoneHref: 'tel:+919487252857',
  whatsappNumber: '919487252857',
  instagramHandle: '@___.demon._arts.__',
  instagramUrl: 'https://www.instagram.com/___.demon._arts.__/',
  email: 'decentlyrudemts@gmail.com',
  emailHref: 'mailto:decentlyrudemts@gmail.com',
  primaryMediums: ['Graphite', 'Charcoal'],
  additionalMediums: ['Pen', 'Colored Media', 'Oil', 'Acrylic', 'Watercolor'],
} as const;

export const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'featured-work', label: 'Featured Work' },
  { id: 'contact', label: 'Contact' },
] as const;

export type SectionId = (typeof NAV_ITEMS)[number]['id'];

/**
 * 20 editable gallery slots.
 * Populate imageUrl, title, medium, dimensions, and availabilityOrPrice as
 * original artwork files and details become available.
 */
export const ARTWORK_SLOTS: ArtworkSlot[] = Array.from({ length: 20 }, (_, index) => {
  const id = index + 1;
  const slotCode = String(id).padStart(2, '0');
  return {
    id,
    slotCode,
    imageUrl: id <= 19 ? `/Pic ${id}.jpg` : null,
    altText: null,
    title: null,
    medium: null,
    dimensions: null,
    availabilityOrPrice: null,
  };
});

export function getArtworkAltText(artwork: ArtworkSlot): string {
  if (artwork.imageUrl) {
    if (artwork.altText && artwork.altText.trim().length > 0) {
      return artwork.altText.trim();
    }
    if (artwork.title && artwork.title.trim().length > 0) {
      return artwork.medium
        ? `${artwork.title.trim()} — ${artwork.medium} by thamizh Selvan`
        : `${artwork.title.trim()} by thamizh Selvan`;
    }
    return `Original artwork ${artwork.slotCode} by thamizh Selvan`;
  }
  return `Placeholder frame for artwork slot ${artwork.slotCode} — actual artwork image not yet supplied`;
}

export function getArtworkDisplayLabel(artwork: ArtworkSlot): string {
  return artwork.title && artwork.title.trim().length > 0
    ? artwork.title.trim()
    : `Artwork Slot ${artwork.slotCode}`;
}
