import { useContext } from "react";
import { Image, Pressable, StyleSheet, Text } from "react-native";
import { SettingsContext } from "../context/SettingsContext";
import { ingredientImages } from "../lib/images";
import type { Ingredient } from "../types";

interface IngredientTileProps {
  ingredient: Ingredient;
  dimmed: boolean;
  onPress: (ingredient: Ingredient) => void;
}

const IngredientTile = ({ ingredient, dimmed, onPress }: IngredientTileProps) => {
  const { theme } = useContext(SettingsContext);

  let opacity = 1;
  if (dimmed) {
    opacity = 0.35;
  }

  return (
    <Pressable
      style={[styles.tile, { backgroundColor: theme.card, borderColor: theme.border, opacity: opacity }]}
      onPress={() => onPress(ingredient)}
    >
      <Image source={ingredientImages[ingredient.id]} style={styles.image} />
      <Text style={[styles.name, { color: theme.text }]}>{ingredient.name}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  tile: {
    width: 84,
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  image: {
    width: 44,
    height: 44,
  },
  name: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
});

export default IngredientTile;
