import { useContext } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { SettingsContext } from "../context/SettingsContext";

interface AppButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
}

const AppButton = ({ title, onPress, disabled = false, secondary = false }: AppButtonProps) => {
  const { theme } = useContext(SettingsContext);

  let backgroundColor = theme.accent;
  let textColor = theme.accentText;
  if (secondary) {
    backgroundColor = "transparent";
    textColor = theme.text;
  }

  let opacity = 1;
  if (disabled) {
    opacity = 0.4;
  }

  return (
    <Pressable
      style={[
        styles.button,
        { backgroundColor: backgroundColor, borderColor: theme.accent, opacity: opacity },
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={[styles.text, { color: textColor }]}>{title}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 14,
    borderWidth: 2,
  },
  text: {
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default AppButton;
