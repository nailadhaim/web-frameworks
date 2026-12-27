import { useContext } from "react";
import { Image, Pressable, StyleSheet, Text } from "react-native";
import { SettingsContext } from "../context/SettingsContext";
import { potionImages } from "../lib/images";
import type { Potion } from "../types";

interface RankRowProps {
  rank: number;
  potion: Potion;
  count: number;
  discovered: boolean;
  onPress: (potion: Potion) => void;
}

const RankRow = ({ rank, potion, count, discovered, onPress }: RankRowProps) => {
  const { theme } = useContext(SettingsContext);

  let check = "";
  if (discovered) {
    check = "✓";
  }

  let countText = count + " brews";
  if (count === 1) {
    countText = "1 brew";
  }

  return (
    <Pressable style={[styles.row, { borderBottomColor: theme.border }]} onPress={() => onPress(potion)}>
      <Text style={[styles.rank, { color: theme.text }]}>{rank}</Text>
      <Image source={potionImages[potion.id]} style={styles.image} />
      <Text style={[styles.name, { color: theme.text }]}>{potion.name}</Text>
      <Text style={[styles.count, { color: theme.mutedText }]}>{countText}</Text>
      <Text style={[styles.check, { color: theme.accent }]}>{check}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  rank: {
    width: 28,
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
  image: {
    width: 36,
    height: 36,
  },
  name: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
  },
  count: {
    fontSize: 15,
    fontWeight: "bold",
  },
  check: {
    width: 22,
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
  },
});

export default RankRow;
