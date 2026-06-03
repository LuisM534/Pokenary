export type CardAttack = {
  name: string;
  damage?: string;
  text?: string;
};

export type CardAbility = {
  name: string;
  text?: string;
  type?: string;
};

export type Card = {
  id: string;
  name: string;
  supertype?: string;
  subtypes?: string[];
  types?: string[];
  number?: string;
  hp?: string;
  attacks?: CardAttack[];
  abilities?: CardAbility[] | null;
  nationalPokedexNumbers?: { nationalPokedexNumber: number }[];
  images?: {
    small?: string;
    large?: string;
  };
  set?: {
    name?: string;
    series?: string;
    printedTotal?: number;
  };
};

export type PokemonDetails = {
  id: number;
  name: string;
  types: string[];
  stats?: { name: string; value: number }[];
  evolutions: { name: string; id: number }[];
  generation: number;
};

export type SortOption = "name" | "number" | "hp";

export type BinderView = "binder" | "favorites" | "recent";

export type EnrichedCard = Card & {
  speciesSlug: string;
  primaryType: string;
  dexNumber?: number;
  generation?: number;
  statTotal?: number;
};
