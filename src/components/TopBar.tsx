import { useContext, type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SettingsContext } from "../context/SettingsContext";

interface TopBarProps {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}

const TopBar = ({ title, subtitle, children }: TopBarProps) => {
  const { theme } = useContext(SettingsContext);

  return (
    <View style={[styles.bar, { borderBottomColor: theme.border }]}>
      <View>
        <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
        {subtitle && <Text style={[styles.subtitle, { color: theme.mutedText }]}>{subtitle}</Text>}
      </View>
      <View style={styles.right}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 13,
  },
  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
});

export default TopBar;
