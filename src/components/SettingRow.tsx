import { useContext } from "react";
import { StyleSheet, Switch, Text, View } from "react-native";
import { SettingsContext } from "../context/SettingsContext";

interface SettingRowProps {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

const SettingRow = ({ label, value, onChange }: SettingRowProps) => {
  const { theme } = useContext(SettingsContext);

  return (
    <View style={[styles.row, { borderBottomColor: theme.border }]}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      <Switch value={value} onValueChange={onChange} />
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  label: {
    fontSize: 16,
  },
});

export default SettingRow;
