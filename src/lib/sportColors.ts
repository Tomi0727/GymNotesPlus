export interface SportColorTheme {
  id: string;
  label: string;
  swatch: string;
  cardBg: string;
  cardRing: string;
  badgeBg: string;
  badgeText: string;
  accentBg: string;
  accentText: string;
}

export const SPORT_COLORS: SportColorTheme[] = [
  {
    id: 'sky',
    label: 'Celeste',
    swatch: 'bg-sky-500',
    cardBg: 'bg-sky-500/12',
    cardRing: 'ring-sky-500/35',
    badgeBg: 'bg-sky-500/20',
    badgeText: 'text-sky-300',
    accentBg: 'bg-sky-500',
    accentText: 'text-sky-400',
  },
  {
    id: 'blue',
    label: 'Azul',
    swatch: 'bg-blue-500',
    cardBg: 'bg-blue-500/12',
    cardRing: 'ring-blue-500/35',
    badgeBg: 'bg-blue-500/20',
    badgeText: 'text-blue-300',
    accentBg: 'bg-blue-500',
    accentText: 'text-blue-400',
  },
  {
    id: 'indigo',
    label: 'Índigo',
    swatch: 'bg-indigo-500',
    cardBg: 'bg-indigo-500/12',
    cardRing: 'ring-indigo-500/35',
    badgeBg: 'bg-indigo-500/20',
    badgeText: 'text-indigo-300',
    accentBg: 'bg-indigo-500',
    accentText: 'text-indigo-400',
  },
  {
    id: 'violet',
    label: 'Violeta',
    swatch: 'bg-violet-500',
    cardBg: 'bg-violet-500/12',
    cardRing: 'ring-violet-500/35',
    badgeBg: 'bg-violet-500/20',
    badgeText: 'text-violet-300',
    accentBg: 'bg-violet-500',
    accentText: 'text-violet-400',
  },
  {
    id: 'fuchsia',
    label: 'Fucsia',
    swatch: 'bg-fuchsia-500',
    cardBg: 'bg-fuchsia-500/12',
    cardRing: 'ring-fuchsia-500/35',
    badgeBg: 'bg-fuchsia-500/20',
    badgeText: 'text-fuchsia-300',
    accentBg: 'bg-fuchsia-500',
    accentText: 'text-fuchsia-400',
  },
  {
    id: 'rose',
    label: 'Rosa',
    swatch: 'bg-rose-500',
    cardBg: 'bg-rose-500/12',
    cardRing: 'ring-rose-500/35',
    badgeBg: 'bg-rose-500/20',
    badgeText: 'text-rose-300',
    accentBg: 'bg-rose-500',
    accentText: 'text-rose-400',
  },
  {
    id: 'red',
    label: 'Rojo',
    swatch: 'bg-red-500',
    cardBg: 'bg-red-500/12',
    cardRing: 'ring-red-500/35',
    badgeBg: 'bg-red-500/20',
    badgeText: 'text-red-300',
    accentBg: 'bg-red-500',
    accentText: 'text-red-400',
  },
  {
    id: 'orange',
    label: 'Naranja',
    swatch: 'bg-orange-500',
    cardBg: 'bg-orange-500/12',
    cardRing: 'ring-orange-500/35',
    badgeBg: 'bg-orange-500/20',
    badgeText: 'text-orange-300',
    accentBg: 'bg-orange-500',
    accentText: 'text-orange-400',
  },
  {
    id: 'amber',
    label: 'Ámbar',
    swatch: 'bg-amber-500',
    cardBg: 'bg-amber-500/12',
    cardRing: 'ring-amber-500/35',
    badgeBg: 'bg-amber-500/20',
    badgeText: 'text-amber-300',
    accentBg: 'bg-amber-500',
    accentText: 'text-amber-400',
  },
  {
    id: 'lime',
    label: 'Lima',
    swatch: 'bg-lime-500',
    cardBg: 'bg-lime-500/12',
    cardRing: 'ring-lime-500/35',
    badgeBg: 'bg-lime-500/20',
    badgeText: 'text-lime-300',
    accentBg: 'bg-lime-500',
    accentText: 'text-lime-400',
  },
  {
    id: 'teal',
    label: 'Turquesa',
    swatch: 'bg-teal-500',
    cardBg: 'bg-teal-500/12',
    cardRing: 'ring-teal-500/35',
    badgeBg: 'bg-teal-500/20',
    badgeText: 'text-teal-300',
    accentBg: 'bg-teal-500',
    accentText: 'text-teal-400',
  },
  {
    id: 'cyan',
    label: 'Cian',
    swatch: 'bg-cyan-500',
    cardBg: 'bg-cyan-500/12',
    cardRing: 'ring-cyan-500/35',
    badgeBg: 'bg-cyan-500/20',
    badgeText: 'text-cyan-300',
    accentBg: 'bg-cyan-500',
    accentText: 'text-cyan-400',
  },
];

export function getSportColor(id?: string): SportColorTheme {
  return SPORT_COLORS.find((c) => c.id === id) ?? SPORT_COLORS[0];
}