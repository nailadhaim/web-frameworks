import { useContext } from "react";
import { StyleSheet, View } from "react-native";
import { SettingsContext } from "../context/SettingsContext";

interface StirBarProps {
  progress: number;
}

const StirBar = ({ progress }: StirBarProps) => {
  const { theme } = useContext(SettingsContext);

  let filled = progress;
  if (filled > 1) {
    filled = 1;
  }

  return (
    <View style={[styles.bar, { borderColor: theme.accent }]}>
      <View style={{ flex: filled, backgroundColor: theme.accent }} />
      <View style={{ flex: 1 - filled }} />
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    width: 260,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    overflow: "hidden",
  },
});

export default StirBar;
