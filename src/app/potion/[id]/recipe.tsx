import Ionicons from "@expo/vector-icons/Ionicons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, useLocalSearchParams } from "expo-router";
import { useContext, useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppButton from "../../../components/AppButton";
import { DataContext } from "../../../context/DataContext";
import { SettingsContext } from "../../../context/SettingsContext";
import { shareRecipePdf } from "../../../lib/recipePdf";

const RecipeScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { potions, recipes } = useContext(DataContext);
  const { theme } = useContext(SettingsContext);
  const [checked, setChecked] = useState<number[]>([]);
  const [busy, setBusy] = useState<boolean>(false);
  const [shareError, setShareError] = useState<string | null>(null);

  const storageKey = "checked-" + id;

  useEffect(() => {
    let cancel = false;
    const loadChecked = async () => {
      try {
        const json = await AsyncStorage.getItem(storageKey);
        const saved = json ? JSON.parse(json) : [];
        if (!cancel) setChecked(Array.isArray(saved) ? saved : []);
      } catch {
        if (!cancel) setChecked([]);
      }
    };
    loadChecked();
    return () => {
      cancel = true;
    };
  }, [storageKey]);

  const potion = potions.find((potion) => potion.id === Number(id));
  const recipe = recipes.find((recipe) => recipe.potion_id === Number(id));
  if (potion === undefined || recipe === undefined) {
    return <Text style={{ color: theme.text, padding: 20 }}>Recipe not found.</Text>;
  }

  const toggleReagent = (index: number) => {
    const newChecked = checked.includes(index)
      ? checked.filter((item) => item !== index)
      : [...checked, index];
    setChecked(newChecked);
    AsyncStorage.setItem(storageKey, JSON.stringify(newChecked)).catch(() => {
      Alert.alert("Could not save your checklist on this device.");
    });
  };

  const share = async () => {
    setBusy(true);
    setShareError(null);
    try {
      setShareError(await shareRecipePdf(potion, recipe));
    } catch {
      setShareError("Something went wrong while creating the recipe card.");
    }
    setBusy(false);
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <Stack.Screen options={{ title: "Recipe" }} />
      <ScrollView>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.accent }]}>
          <Text style={[styles.title, { color: theme.text }]}>{potion.drink_name}</Text>
          <Text style={[styles.meta, { color: theme.mutedText }]}>
            Serves {recipe.servings} · {recipe.minutes} min
          </Text>

          <Text style={[styles.sectionTitle, { color: theme.mutedText }]}>REAGENTS</Text>
          {recipe.reagents.map((reagent, index) => {
            const done = checked.includes(index);
            return (
              <Pressable
                key={reagent}
                style={[styles.reagent, { borderBottomColor: theme.border }]}
                onPress={() => toggleReagent(index)}
              >
                <Ionicons name={done ? "checkbox" : "square-outline"} size={24} color={theme.accent} />
                <Text style={[styles.reagentText, { color: theme.text }, done && styles.done]}>{reagent}</Text>
              </Pressable>
            );
          })}

          <Text style={[styles.sectionTitle, { color: theme.mutedText }]}>INCANTATION</Text>
          {recipe.steps.map((step, index) => (
            <View key={step} style={styles.step}>
              <Text style={[styles.stepNumber, { color: theme.accent }]}>{index + 1}</Text>
              <Text style={[styles.stepText, { color: theme.text }]}>{step}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.bottom, { borderTopColor: theme.border }]}>
        {shareError && <Text style={[styles.error, { color: theme.danger }]}>{shareError}</Text>}
        <AppButton
          title={busy ? "Creating your recipe card…" : "Share as PDF"}
          onPress={share}
          disabled={busy}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  card: {
    margin: 20,
    padding: 18,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
  },
  meta: {
    fontSize: 14,
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 1,
    marginTop: 16,
    marginBottom: 4,
  },
  reagent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  reagentText: {
    flex: 1,
    fontSize: 15,
  },
  done: {
    textDecorationLine: "line-through",
    opacity: 0.5,
  },
  step: {
    flexDirection: "row",
    gap: 10,
    paddingVertical: 6,
  },
  stepNumber: {
    width: 20,
    fontSize: 16,
    fontWeight: "bold",
  },
  stepText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
  },
  bottom: {
    padding: 16,
    gap: 8,
    borderTopWidth: 1,
  },
  error: {
    fontWeight: "600",
    textAlign: "center",
  },
});

export default RecipeScreen;
