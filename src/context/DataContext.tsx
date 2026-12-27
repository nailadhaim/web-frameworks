import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "../lib/supabase";
import type { Brew, BrewResult, Discovery, Ingredient, Potion, Recipe } from "../types";
import { AuthContext } from "./AuthContext";

interface IDataContext {
  ingredients: Ingredient[];
  potions: Potion[];
  recipes: Recipe[];
  discoveries: Discovery[];
  brews: Brew[];
  loading: boolean;
  error: string | null;
  reload: () => void;
  isDiscovered: (potionId: number) => boolean;
  brewCount: (potionId: number) => number;
  brew: (ingredientIds: number[]) => Promise<BrewResult | null>;
  resetBook: () => Promise<void>;
}

export const DataContext = createContext<IDataContext>({
  ingredients: [],
  potions: [],
  recipes: [],
  discoveries: [],
  brews: [],
  loading: false,
  error: null,
  reload: () => {},
  isDiscovered: () => false,
  brewCount: () => 0,
  brew: async () => null,
  resetBook: async () => {},
});

const sameIngredients = (potionIds: number[], pickedIds: number[]) => {
  if (potionIds.length !== pickedIds.length) {
    return false;
  }
  return pickedIds.every((id) => potionIds.includes(id));
};

const DataProvider = ({ children }: { children: ReactNode }) => {
  const { session, playerName } = useContext(AuthContext);
  if (!session || playerName === null) return children;

  const userId = session.user.id;
  return (
    <PlayerData key={userId} userId={userId}>
      {children}
    </PlayerData>
  );
};

const PlayerData = ({ userId, children }: { userId: string; children: ReactNode }) => {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [potions, setPotions] = useState<Potion[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [discoveries, setDiscoveries] = useState<Discovery[]>([]);
  const [brews, setBrews] = useState<Brew[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [trigger, setTrigger] = useState<number>(0);

  useEffect(() => {
    let cancel = false;
    const loadData = async () => {
      setLoading(true);
      setError(null);

      const ingredientsResult = await supabase.from("ingredients").select("*").order("id");
      const potionsResult = await supabase.from("potions").select("*").order("id");
      const recipesResult = await supabase.from("recipes").select("*");
      const discoveriesResult = await supabase
        .from("discoveries")
        .select("potion_id, discovered_at")
        .eq("player_id", userId);
      const brewsResult = await supabase.from("brews").select("potion_id").eq("player_id", userId);
      if (cancel) {
        return;
      }

      const loadError =
        ingredientsResult.error ??
        potionsResult.error ??
        recipesResult.error ??
        discoveriesResult.error ??
        brewsResult.error;
      if (loadError) {
        setError(loadError.message);
      } else {
        setIngredients(ingredientsResult.data ?? []);
        setPotions(potionsResult.data ?? []);
        setRecipes(recipesResult.data ?? []);
        setDiscoveries(discoveriesResult.data ?? []);
        setBrews(brewsResult.data ?? []);
      }
      setLoading(false);
    };
    loadData();

    return () => {
      cancel = true;
    };
  }, [userId, trigger]);

  const reload = () => {
    setTrigger((trigger) => trigger + 1);
  };

  const isDiscovered = (potionId: number) => {
    return discoveries.some((discovery) => discovery.potion_id === potionId);
  };

  const brewCount = (potionId: number) => {
    return brews.filter((brew) => brew.potion_id === potionId).length;
  };

  const brew = async (ingredientIds: number[]): Promise<BrewResult | null> => {
    const potion = potions.find((potion) => sameIngredients(potion.ingredient_ids, ingredientIds));
    if (potion === undefined) {
      return { status: "failed", potionId: 0 };
    }

    const { data, error } = await supabase
      .rpc("record_brew", { p_potion_id: potion.id })
      .single<{ is_new: boolean; discovered_at: string }>();
    if (error || !data) return null;

    const discovery = { potion_id: potion.id, discovered_at: data.discovered_at };
    setDiscoveries((list) => [...list.filter((item) => item.potion_id !== potion.id), discovery]);
    setBrews((list) => [...list, { potion_id: potion.id }]);
    return { status: data.is_new ? "new" : "known", potionId: potion.id };
  };

  const resetBook = async () => {
    setDiscoveries([]);
    const { error } = await supabase.from("discoveries").delete().eq("player_id", userId);
    if (error) {
      setError(error.message);
      reload();
    }
  };

  return (
    <DataContext.Provider
      value={{
        ingredients, potions, recipes, discoveries, brews, loading, error,
        reload, isDiscovered, brewCount, brew, resetBook,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export default DataProvider;
