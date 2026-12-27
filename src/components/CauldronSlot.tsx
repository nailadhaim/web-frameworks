import { useContext } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { SettingsContext } from "../context/SettingsContext";
import { ingredientImages } from "../lib/images";
import type { Ingredient } from "../types";

interface CauldronSlotProps {
  ingredient: Ingredient | null;
  onRemove: () => void;
}

const CauldronSlot = ({ ingredient, onRemove }: CauldronSlotProps) => {
  const { theme } = useContext(SettingsContext);

  if (ingredient === null) {
    return (
      <View style={styles.slot}>
        <View style={[styles.circle, styles.emptyCircle, { borderColor: theme.mutedText }]}>
          <Text style={[styles.plus, { color: theme.mutedText }]}>+</Text>
        </View>
        <Text style={styles.name}> </Text>
      </View>
    );
  }

  return (
    <Pressable style={styles.slot} onPress={onRemove}>
      <View style={[styles.circle, { borderColor: theme.accent, backgroundColor: theme.card }]}>
        <Image source={ingredientImages[ingredient.id]} style={styles.image} />
      </View>
      <Text style={[styles.name, { color: theme.text }]}>{ingredient.name}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  slot: {
    width: 84,
    alignItems: "center",
    gap: 4,
  },
  circle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCircle: {
    borderStyle: "dashed",
  },
  plus: {
    fontSize: 28,
  },
  image: {
    width: 42,
    height: 42,
  },
  name: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
});

export default CauldronSlot;
