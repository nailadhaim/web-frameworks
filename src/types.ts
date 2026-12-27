export interface Ingredient {
  id: number;
  name: string;
}

export interface Potion {
  id: number;
  name: string;
  flavour_text: string;
  drink_name: string;
  ingredient_ids: number[];
}

export interface Recipe {
  potion_id: number;
  servings: number;
  minutes: number;
  reagents: string[];
  steps: string[];
}

export interface Discovery {
  potion_id: number;
  discovered_at: string;
}

export interface Brew {
  potion_id: number;
}

export type BrewStatus = "new" | "known" | "failed";

export interface BrewResult {
  status: BrewStatus;
  potionId: number;
}

export type ThemeName = "night" | "day";

export interface Settings {
  sounds: boolean;
  haptics: boolean;
  theme: ThemeName;
}
