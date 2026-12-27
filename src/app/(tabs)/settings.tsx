import { useContext, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppButton from "../../components/AppButton";
import SettingRow from "../../components/SettingRow";
import TopBar from "../../components/TopBar";
import { AuthContext } from "../../context/AuthContext";
import { DataContext } from "../../context/DataContext";
import { SettingsContext } from "../../context/SettingsContext";
import type { ThemeName } from "../../types";

const Settings = () => {
  const { playerName, changeName } = useContext(AuthContext);
  const { resetBook } = useContext(DataContext);
  const { settings, theme, setSounds, setHaptics, setThemeName } = useContext(SettingsContext);

  const [name, setName] = useState(playerName ?? "");
  const [message, setMessage] = useState<string | null>(null);

  const saveName = async () => {
    const error = await changeName(name.trim());
    setMessage(error ?? "Name saved!");
  };

  const confirmReset = () => {
    Alert.alert("Reset your potion book?", "You'll lose your discoveries.", [
      { text: "Cancel", style: "cancel" },
      { text: "Reset", style: "destructive", onPress: () => resetBook() },
    ]);
  };

  const themeOption = (themeName: ThemeName, label: string) => {
    const selected = settings.theme === themeName;
    return (
      <Pressable
        style={[styles.option, { backgroundColor: selected ? theme.accent : "transparent" }]}
        onPress={() => setThemeName(themeName)}
      >
        <Text style={[styles.optionText, { color: selected ? theme.accentText : theme.text }]}>{label}</Text>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={["top"]}>
      <TopBar title="Settings" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.groupTitle, { color: theme.mutedText }]}>PROFILE</Text>
        <View style={[styles.group, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.profile}>
            <Text style={[styles.label, { color: theme.text }]}>Display name</Text>
            <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.accent }]}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
            <Text style={[styles.help, { color: theme.mutedText }]}>
              Saved with your brews and discoveries
            </Text>
            {message && <Text style={[styles.message, { color: theme.accent }]}>{message}</Text>}
            <AppButton title="Save name" onPress={saveName} secondary />
          </View>
        </View>

        <Text style={[styles.groupTitle, { color: theme.mutedText }]}>SOUND</Text>
        <View style={[styles.group, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <SettingRow label="Sounds" value={settings.sounds} onChange={setSounds} />
          <SettingRow label="Haptics" value={settings.haptics} onChange={setHaptics} />
        </View>

        <Text style={[styles.groupTitle, { color: theme.mutedText }]}>APPEARANCE</Text>
        <View style={[styles.segmented, { borderColor: theme.accent }]}>
          {themeOption("night", "Night")}
          {themeOption("day", "Day café")}
        </View>

        <Text style={[styles.groupTitle, { color: theme.mutedText }]}>DEMO TOOLS</Text>
        <AppButton title="Reset my potion book" onPress={confirmReset} secondary />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    gap: 8,
  },
  groupTitle: {
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 1,
    marginTop: 12,
  },
  group: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  profile: {
    padding: 16,
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  help: {
    fontSize: 12,
  },
  message: {
    fontWeight: "600",
  },
  segmented: {
    flexDirection: "row",
    borderRadius: 12,
    borderWidth: 2,
    overflow: "hidden",
  },
  option: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
  },
  optionText: {
    fontSize: 15,
    fontWeight: "bold",
  },
});

export default Settings;
