import type { Translations } from '@/lib/i18n';

export interface SportIconOption {
  id: string;
  labelKey: keyof Pick<
    Translations,
    | 'iconSoccer'
    | 'iconWalking'
    | 'iconBike'
    | 'iconTreadmill'
    | 'iconSwimming'
    | 'iconRugby'
    | 'iconVolleyball'
    | 'iconBasketball'
  >;
}

export const SPORT_ICON_OPTIONS: SportIconOption[] = [
  { id: 'soccer', labelKey: 'iconSoccer' },
  { id: 'walking', labelKey: 'iconWalking' },
  { id: 'bike', labelKey: 'iconBike' },
  { id: 'treadmill', labelKey: 'iconTreadmill' },
  { id: 'swimming', labelKey: 'iconSwimming' },
  { id: 'rugby', labelKey: 'iconRugby' },
  { id: 'volleyball', labelKey: 'iconVolleyball' },
  { id: 'basketball', labelKey: 'iconBasketball' },
];

export function SportIcon({
  icon = 'soccer',
  className = 'h-4 w-4',
}: {
  icon?: string;
  className?: string;
}) {
  const baseProps = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true as const,
  };

  switch (icon) {
    case 'walking':
      return (
        <svg {...baseProps}>
          <circle cx="13" cy="4.5" r="2" />
          <path d="M12.5 8.5l-1.5 5 3.5 3 1.5 4.5" />
          <path d="M11 13.5l-2.5 4.5-1.5 3" />
          <path d="M9.5 10.5l3-2 3.5 2.5" />
        </svg>
      );

    case 'bike':
      return (
        <svg {...baseProps}>
          <circle cx="5.5" cy="16.5" r="3.5" />
          <circle cx="18.5" cy="16.5" r="3.5" />
          <path d="M5.5 16.5L10 9.5h4.5l4 7" />
          <path d="M10 9.5l2 7h6.5" />
          <path d="M8.5 7.5h3" />
          <path d="M14.5 9.5l1-3h2" />
        </svg>
      );

    case 'treadmill':
      return (
        <svg {...baseProps}>
          <path d="M3 18.5l14-2.5" />
          <path d="M3 20.5h15" />
          <path d="M17 16l2.5-9.5" />
          <path d="M16.5 6.5h4" />
          <circle cx="17" cy="18.5" r="1.5" />
        </svg>
      );

    case 'swimming':
      return (
        <svg {...baseProps}>
          <circle cx="15.5" cy="6.5" r="1.8" />
          <path d="M5 13l4.5-3 3.5 2.5 3-1.5" />
          <path d="M3 16.5c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0" />
          <path d="M3 20c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0" />
        </svg>
      );

    case 'rugby':
      return (
        <svg {...baseProps}>
          <ellipse cx="12" cy="12" rx="9.5" ry="6" transform="rotate(-35 12 12)" />
          <line x1="9.2" y1="14" x2="14.8" y2="10" />
          <line x1="10.2" y1="11.8" x2="11.4" y2="13.5" />
          <line x1="11.6" y1="10.8" x2="12.8" y2="12.5" />
          <line x1="13" y1="9.8" x2="14.2" y2="11.5" />
        </svg>
      );

    case 'volleyball':
      return (
        <svg {...baseProps}>
          <circle cx="12" cy="12" r="9.5" />
          <path d="M12 2.5c0 4.5-2.5 7.5-7 9.5" />
          <path d="M20.2 16.8c-3.8-2.2-7.5-2.2-11.2 0" />
          <path d="M12 12c3.5-1.5 6.5-1.5 9.2 0" />
          <path d="M7.5 4.2c1.5 3 2.5 5.5 4.5 7.8" />
        </svg>
      );

    case 'basketball':
      return (
        <svg {...baseProps}>
          <circle cx="12" cy="12" r="9.5" />
          <line x1="2.5" y1="12" x2="21.5" y2="12" />
          <line x1="12" y1="2.5" x2="12" y2="21.5" />
          <path d="M5.5 5.2c3.5 3.8 3.5 9.8 0 13.6" />
          <path d="M18.5 5.2c-3.5 3.8-3.5 9.8 0 13.6" />
        </svg>
      );

    case 'soccer':
    default:
      return (
        <svg {...baseProps}>
          <circle cx="12" cy="12" r="9.5" />
          <polygon points="12 8 15.8 10.7 14.3 15.2 9.7 15.2 8.2 10.7" />
          <line x1="12" y1="2.5" x2="12" y2="8" />
          <line x1="21" y1="9.2" x2="15.8" y2="10.7" />
          <line x1="17.6" y1="19.7" x2="14.3" y2="15.2" />
          <line x1="6.4" y1="19.7" x2="9.7" y2="15.2" />
          <line x1="3" y1="9.2" x2="8.2" y2="10.7" />
        </svg>
      );
  }
}