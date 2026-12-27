import { useContext } from "react";
import { Image, Pressable, StyleSheet, Text } from "react-native";
import { SettingsContext } from "../context/SettingsContext";
import { potionImages } from "../lib/images";
import type { Potion } from "../types";

interface PotionTileProps {
  potion: Potion;
  discovered: boolean;
  onPress: (potion: Potion) => void;
}

const PotionTile = ({ potion, discovered, onPress }: PotionTileProps) => {
  const { theme } = useContext(SettingsContext);

  return (
    <Pressable
      style={[styles.tile, {
        backgroundColor: discovered ? theme.card : theme.locked,
        borderColor: discovered ? theme.accent : theme.border,
      }]}
      onPress={() => onPress(potion)}
    >
      <Image
        source={potionImages[potion.id]}
        style={[styles.image, !discovered && { tintColor: theme.mutedText, opacity: 0.35 }]}
      />
      <Text style={[styles.name, { color: discovered ? theme.text : theme.mutedText }]}>
        {discovered ? potion.name : "???"}
      </Text>
      <Text style={[styles.small, { color: theme.mutedText }]}>
        {discovered ? potion.drink_name : `Needs ${potion.ingredient_ids.length} ingredients`}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    paddingVertical: 18,
    paddingHorizontal: 8,
    borderRadius: 14,
    borderWidth: 1,
  },
  image: {
    width: 64,
    height: 64,
  },
  name: {
    fontSize: 15,
    fontWeight: "bold",
    textAlign: "center",
  },
  small: {
    fontSize: 12,
    textAlign: "center",
  },
});

export default PotionTile;
