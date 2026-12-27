import { useContext } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SettingsContext } from "../context/SettingsContext";

interface DrinkPillProps {
  drinkName: string;
}

const DrinkPill = ({ drinkName }: DrinkPillProps) => {
  const { theme } = useContext(SettingsContext);

  return (
    <View style={[styles.pill, { borderColor: theme.accent, backgroundColor: theme.card }]}>
      <Text style={[styles.text, { color: theme.text }]}>Matches: {drinkName}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  pill: {
    alignSelf: "center",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  text: {
    textAlign: "center",
    fontSize: 14,
    fontWeight: "600",
  },
});

export default DrinkPill;
