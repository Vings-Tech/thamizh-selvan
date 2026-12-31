import { useId } from 'react';

interface PaperWrinklesProps {
  variant?: 'hero' | 'about' | 'gallery' | 'contact' | 'footer';
}

/**
 * Crisp inline SVG paper-crease highlights and shadows.
 * Renders cleanly across mobile, tablet, and desktop with zero external assets.
 */
export function PaperWrinkles({ variant = 'hero' }: PaperWrinklesProps) {
  const reactId = useId().replace(/:/g, '');
  const filterId = `paper-relief-${variant}-${reactId}`;

  const pathsByVariant: Record<NonNullable<PaperWrinklesProps['variant']>, { dark: string[]; light: string[] }> = {
    hero: {
      dark: [
        'M-20 180 L190 95 L370 215 L620 120 L880 265 L1220 140',
        'M110 -10 L215 160 L150 380 L285 620 L210 860',
        'M760 -10 L690 220 L840 430 L740 720 L890 920',
        'M-10 520 L260 440 L520 590 L790 480 L1220 630',
        'M420 20 L480 290 L380 510 L530 790',
      ],
      light: [
        'M-20 183 L190 98 L370 218 L620 123 L880 268 L1220 143',
        'M113 -10 L218 160 L153 380 L288 620 L213 860',
        'M763 -10 L693 220 L843 430 L743 720 L893 920',
        'M-10 523 L260 443 L520 593 L790 483 L1220 633',
        'M423 20 L483 290 L383 510 L533 790',
      ],
    },
    about: {
      dark: [
        'M-10 120 L290 235 L580 110 L920 210 L1220 95',
        'M260 -10 L195 210 L315 440 L220 710',
        'M860 -10 L765 240 L905 490 L810 790',
        'M-10 470 L320 390 L640 530 L960 410 L1220 510',
      ],
      light: [
        'M-10 123 L290 238 L580 113 L920 213 L1220 98',
        'M263 -10 L198 210 L318 440 L223 710',
        'M863 -10 L768 240 L908 490 L813 790',
        'M-10 473 L320 393 L640 533 L960 413 L1220 513',
      ],
    },
    gallery: {
      dark: [
        'M-10 150 L240 60 L540 190 L860 75 L1220 185',
        'M-10 490 L310 390 L610 520 L930 380 L1220 485',
        'M-10 830 L280 730 L570 860 L880 725 L1220 820',
        'M-10 1160 L260 1060 L590 1190 L910 1065 L1220 1170',
        'M180 -10 L260 320 L140 680 L290 1020 L200 1350',
        'M680 -10 L590 360 L720 710 L610 1090 L740 1360',
        'M1010 -10 L920 310 L1060 660 L950 1040 L1050 1360',
      ],
      light: [
        'M-10 153 L240 63 L540 193 L860 78 L1220 188',
        'M-10 493 L310 393 L610 523 L930 383 L1220 488',
        'M-10 833 L280 733 L570 863 L880 728 L1220 823',
        'M-10 1163 L260 1063 L590 1193 L910 1068 L1220 1173',
        'M183 -10 L263 320 L143 680 L293 1020 L203 1350',
        'M683 -10 L593 360 L723 710 L613 1090 L743 1360',
        'M1013 -10 L923 310 L1063 660 L953 1040 L1053 1360',
      ],
    },
    contact: {
      dark: [
        'M-10 140 L270 250 L580 120 L890 245 L1220 115',
        'M-10 500 L310 410 L640 555 L950 430 L1220 535',
        'M210 -10 L150 260 L290 540 L190 830',
        'M780 -10 L860 270 L730 560 L850 860',
      ],
      light: [
        'M-10 143 L270 253 L580 123 L890 248 L1220 118',
        'M-10 503 L310 413 L640 558 L950 433 L1220 538',
        'M213 -10 L153 260 L293 540 L193 830',
        'M783 -10 L863 270 L733 560 L853 860',
      ],
    },
    footer: {
      dark: ['M-10 60 L340 24 L740 82 L1220 35'],
      light: ['M-10 62 L340 26 L740 84 L1220 37'],
    },
  };

  const viewBoxHeight =
    variant === 'gallery' ? 1320 : variant === 'footer' ? 120 : 860;
  const { dark, light } = pathsByVariant[variant];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Tactile SVG fractal noise bump layer scaled cleanly for mobile & desktop */}
      <svg
        className="h-full w-full opacity-[0.34] mix-blend-multiply"
        preserveAspectRatio="none"
        viewBox={`0 0 1200 ${viewBoxHeight}`}
      >
        <defs>
          <filter id={filterId} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.0085 0.014"
              numOctaves="4"
              seed={
                variant === 'hero'
                  ? 11
                  : variant === 'about'
                    ? 23
                    : variant === 'gallery'
                      ? 37
                      : variant === 'contact'
                        ? 51
                        : 67
              }
              result="noise"
            />
            <feDiffuseLighting
              in="noise"
              lightingColor="#faf8f3"
              surfaceScale="1.9"
              result="light"
            >
              <feDistantLight azimuth="52" elevation="62" />
            </feDiffuseLighting>
          </filter>
        </defs>

        <rect
          width="1200"
          height={viewBoxHeight}
          filter={`url(#${filterId})`}
        />
      </svg>

      {/* Crisp physical fold creases (shadow side + lit ridge) */}
      <svg
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="none"
        viewBox={`0 0 1200 ${viewBoxHeight}`}
      >
        {dark.map((d, idx) => (
          <path
            key={`d-${idx}`}
            d={d}
            fill="none"
            stroke="#111318"
            strokeOpacity="0.09"
            strokeWidth="2.2"
          />
        ))}
        {light.map((d, idx) => (
          <path
            key={`l-${idx}`}
            d={d}
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.82"
            strokeWidth="2.4"
          />
        ))}
      </svg>
    </div>
  );
}
