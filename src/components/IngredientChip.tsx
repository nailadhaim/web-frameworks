import { useContext } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { SettingsContext } from "../context/SettingsContext";
import { ingredientImages } from "../lib/images";
import type { Ingredient } from "../types";

interface IngredientChipProps {
  ingredient: Ingredient;
}

const IngredientChip = ({ ingredient }: IngredientChipProps) => {
  const { theme } = useContext(SettingsContext);

  return (
    <View style={[styles.chip, { borderColor: theme.border, backgroundColor: theme.card }]}>
      <Image source={ingredientImages[ingredient.id]} style={styles.image} />
      <Text style={[styles.name, { color: theme.text }]}>{ingredient.name}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
  },
  image: {
    width: 24,
    height: 24,
  },
  name: {
    fontSize: 14,
  },
});

export default IngredientChip;
