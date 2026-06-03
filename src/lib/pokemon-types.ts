export function normalizeType(type: string) {
  const t = type.trim().toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export const typeStyles: Record<
  string,
  {
    emoji: string;
    accent: string;
    glow: string;
    border: string;
    bg: string;
  }
> = {
  Dragon: {
    emoji: "🐉",
    accent: "text-indigo-300",
    glow: "shadow-indigo-500/25",
    border: "border-indigo-500/40",
    bg: "from-indigo-950/80 to-indigo-900/40",
  },
  Fire: {
    emoji: "🔥",
    accent: "text-orange-300",
    glow: "shadow-orange-500/25",
    border: "border-orange-500/40",
    bg: "from-orange-950/80 to-orange-900/40",
  },
  Water: {
    emoji: "💧",
    accent: "text-sky-300",
    glow: "shadow-sky-500/25",
    border: "border-sky-500/40",
    bg: "from-sky-950/80 to-sky-900/40",
  },
  Grass: {
    emoji: "🌿",
    accent: "text-emerald-300",
    glow: "shadow-emerald-500/25",
    border: "border-emerald-500/40",
    bg: "from-emerald-950/80 to-emerald-900/40",
  },
  Electric: {
    emoji: "⚡",
    accent: "text-yellow-300",
    glow: "shadow-yellow-500/25",
    border: "border-yellow-500/40",
    bg: "from-yellow-950/80 to-yellow-900/40",
  },
  Psychic: {
    emoji: "🔮",
    accent: "text-fuchsia-300",
    glow: "shadow-fuchsia-500/25",
    border: "border-fuchsia-500/40",
    bg: "from-fuchsia-950/80 to-fuchsia-900/40",
  },
  Fighting: {
    emoji: "🥊",
    accent: "text-red-300",
    glow: "shadow-red-500/25",
    border: "border-red-500/40",
    bg: "from-red-950/80 to-red-900/40",
  },
  Dark: {
    emoji: "🌑",
    accent: "text-slate-300",
    glow: "shadow-slate-500/25",
    border: "border-slate-500/40",
    bg: "from-slate-950/80 to-slate-900/40",
  },
  Fairy: {
    emoji: "✨",
    accent: "text-pink-300",
    glow: "shadow-pink-500/25",
    border: "border-pink-500/40",
    bg: "from-pink-950/80 to-pink-900/40",
  },
  Rock: {
    emoji: "🪨",
    accent: "text-amber-300",
    glow: "shadow-amber-500/25",
    border: "border-amber-500/40",
    bg: "from-amber-950/80 to-amber-900/40",
  },
  Ground: {
    emoji: "⛰️",
    accent: "text-yellow-400",
    glow: "shadow-yellow-600/25",
    border: "border-yellow-600/40",
    bg: "from-yellow-950/80 to-amber-900/40",
  },
  Flying: {
    emoji: "🕊️",
    accent: "text-cyan-300",
    glow: "shadow-cyan-500/25",
    border: "border-cyan-500/40",
    bg: "from-cyan-950/80 to-cyan-900/40",
  },
  Poison: {
    emoji: "☠️",
    accent: "text-purple-300",
    glow: "shadow-purple-500/25",
    border: "border-purple-500/40",
    bg: "from-purple-950/80 to-purple-900/40",
  },
  Ice: {
    emoji: "❄️",
    accent: "text-blue-200",
    glow: "shadow-blue-400/25",
    border: "border-blue-400/40",
    bg: "from-blue-950/80 to-blue-900/40",
  },
  Bug: {
    emoji: "🐛",
    accent: "text-lime-300",
    glow: "shadow-lime-500/25",
    border: "border-lime-500/40",
    bg: "from-lime-950/80 to-lime-900/40",
  },
  Steel: {
    emoji: "⚙️",
    accent: "text-stone-300",
    glow: "shadow-stone-500/25",
    border: "border-stone-500/40",
    bg: "from-stone-950/80 to-stone-900/40",
  },
  Ghost: {
    emoji: "👻",
    accent: "text-violet-300",
    glow: "shadow-violet-500/25",
    border: "border-violet-500/40",
    bg: "from-violet-950/80 to-violet-900/40",
  },
  Normal: {
    emoji: "👤",
    accent: "text-neutral-300",
    glow: "shadow-neutral-500/25",
    border: "border-neutral-500/40",
    bg: "from-neutral-950/80 to-neutral-900/40",
  },
  Colorless: {
    emoji: "⚪",
    accent: "text-neutral-300",
    glow: "shadow-neutral-500/25",
    border: "border-neutral-500/40",
    bg: "from-neutral-950/80 to-neutral-900/40",
  },
};

export const ALL_TYPES = Object.keys(typeStyles);

export function getTypeStyle(type: string) {
  return typeStyles[normalizeType(type)] ?? typeStyles.Normal;
}

export function generationFromDex(dex?: number) {
  if (!dex) return undefined;
  if (dex <= 151) return 1;
  if (dex <= 251) return 2;
  if (dex <= 386) return 3;
  if (dex <= 493) return 4;
  if (dex <= 649) return 5;
  if (dex <= 721) return 6;
  if (dex <= 809) return 7;
  if (dex <= 905) return 8;
  return 9;
}
