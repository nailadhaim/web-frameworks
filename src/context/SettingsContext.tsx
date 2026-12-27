import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useEffect, useState, type ReactNode } from "react";
import { Alert } from "react-native";
import { dayTheme, nightTheme, type Theme } from "../theme";
import type { Settings, ThemeName } from "../types";

const STORAGE_KEY = "settings";

const defaultSettings: Settings = {
  sounds: true,
  haptics: true,
  theme: "night",
};

interface ISettingsContext {
  settings: Settings;
  theme: Theme;
  setSounds: (sounds: boolean) => void;
  setHaptics: (haptics: boolean) => void;
  setThemeName: (themeName: ThemeName) => void;
}

export const SettingsContext = createContext<ISettingsContext>({
  settings: defaultSettings,
  theme: nightTheme,
  setSounds: () => {},
  setHaptics: () => {},
  setThemeName: () => {},
});

const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettings] = useState<Settings>(defaultSettings);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const json = await AsyncStorage.getItem(STORAGE_KEY);
        if (json) setSettings({ ...defaultSettings, ...JSON.parse(json) });
      } catch {
        Alert.alert("Could not load your settings. Using the defaults.");
      }
    };
    loadSettings();
  }, []);

  const saveSettings = (newSettings: Settings) => {
    setSettings(newSettings);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings)).catch(() => {
      Alert.alert("Could not save your settings on this device.");
    });
  };

  const setSounds = (sounds: boolean) => {
    saveSettings({ ...settings, sounds });
  };

  const setHaptics = (haptics: boolean) => {
    saveSettings({ ...settings, haptics });
  };

  const setThemeName = (themeName: ThemeName) => {
    saveSettings({ ...settings, theme: themeName });
  };

  const theme = settings.theme === "day" ? dayTheme : nightTheme;

  return (
    <SettingsContext.Provider
      value={{ settings, theme, setSounds, setHaptics, setThemeName }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export default SettingsProvider;
