import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useContext } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import AppButton from "../components/AppButton";
import AuthProvider, { AuthContext } from "../context/AuthContext";
import DataProvider from "../context/DataContext";
import SettingsProvider, { SettingsContext } from "../context/SettingsContext";

const RootNavigator = () => {
  const { playerName, loading, error, retry } = useContext(AuthContext);
  const { theme } = useContext(SettingsContext);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", backgroundColor: theme.background }}>
        <ActivityIndicator size="large" color={theme.accent} />
      </View>
    );
  }

  if (error !== null) {
    return (
      <View style={{ flex: 1, justifyContent: "center", gap: 16, padding: 24, backgroundColor: theme.background }}>
        <Text style={{ color: theme.text, fontSize: 16, textAlign: "center" }}>{error}</Text>
        <AppButton title="Try again" onPress={retry} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={theme.statusBar} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.card },
          headerTintColor: theme.text,
          contentStyle: { backgroundColor: theme.background },
        }}
      >
        <Stack.Protected guard={playerName === null}>
          <Stack.Screen name="welcome" options={{ headerShown: false }} />
        </Stack.Protected>

        <Stack.Protected guard={playerName !== null}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: "Cauldron" }} />
          <Stack.Screen name="potion/[id]/index" options={{ title: "Potion" }} />
          <Stack.Screen name="potion/[id]/recipe" options={{ title: "Recipe" }} />
          <Stack.Screen name="result" options={{ presentation: "modal", headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </>
  );
};

const RootLayout = () => {
  return (
    <SettingsProvider>
      <AuthProvider>
        <DataProvider>
          <RootNavigator />
        </DataProvider>
      </AuthProvider>
    </SettingsProvider>
  );
};

export default RootLayout;
