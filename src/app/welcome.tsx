import { useContext, useState } from "react";
import { Image, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from "react-native";
import AppButton from "../components/AppButton";
import { AuthContext } from "../context/AuthContext";
import { SettingsContext } from "../context/SettingsContext";
import { witchHatImage } from "../lib/images";

const Welcome = () => {
  const { startJourney } = useContext(AuthContext);
  const { theme } = useContext(SettingsContext);
  const [name, setName] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<boolean>(false);

  const onStart = async () => {
    setBusy(true);
    setError(await startJourney(name.trim()));
    setBusy(false);
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Image source={witchHatImage} style={styles.art} />
        <Text style={[styles.title, { color: theme.text }]}>Every witch needs a name</Text>
        <Text style={[styles.text, { color: theme.mutedText }]}>
          Pick a name to start your potion journey. It&apos;s saved with your brews and discoveries.
        </Text>

        <Text style={[styles.label, { color: theme.text }]}>Your witch name</Text>
        <TextInput
          style={[styles.input, { color: theme.text, borderColor: theme.accent }]}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />
        <Text style={[styles.help, { color: theme.mutedText }]}>
          Try a name like Hazel of the Hollow. You can change it later in Settings.
        </Text>
        {error && <Text style={[styles.error, { color: theme.danger }]}>{error}</Text>}

        <AppButton title="Start brewing" onPress={onStart} disabled={name.trim() === "" || busy} />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  card: {
    padding: 24,
    gap: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  art: {
    width: 96,
    height: 96,
    alignSelf: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
  },
  text: {
    fontSize: 15,
    textAlign: "center",
    marginBottom: 8,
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
  error: {
    fontWeight: "600",
  },
});

export default Welcome;
