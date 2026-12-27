import { router, Stack, useLocalSearchParams } from "expo-router";
import { useContext } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import AppButton from "../../../components/AppButton";
import DrinkPill from "../../../components/DrinkPill";
import IngredientChip from "../../../components/IngredientChip";
import { DataContext } from "../../../context/DataContext";
import { SettingsContext } from "../../../context/SettingsContext";
import { formatDate } from "../../../lib/formatDate";
import { potionImages } from "../../../lib/images";

const PotionDetail = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { potions, ingredients, discoveries, brewCount } = useContext(DataContext);
  const { theme } = useContext(SettingsContext);

  const potion = potions.find((potion) => potion.id === Number(id));
  if (potion === undefined) {
    return <Text style={{ color: theme.text, padding: 20 }}>Potion not found.</Text>;
  }

  const madeWith = ingredients.filter((ingredient) => potion.ingredient_ids.includes(ingredient.id));

  let discoveredOn = "Not discovered yet";
  const discovery = discoveries.find((discovery) => discovery.potion_id === potion.id);
  if (discovery !== undefined) {
    discoveredOn = formatDate(discovery.discovered_at);
  }

  const openRecipe = () => {
    router.push({ pathname: "/potion/[id]/recipe", params: { id: potion.id } });
  };

  return (
    <ScrollView>
      <Stack.Screen options={{ title: potion.name }} />
      <View style={styles.container}>
        <Image source={potionImages[potion.id]} style={styles.art} />
        <Text style={[styles.name, { color: theme.text }]}>{potion.name}</Text>
        <Text style={[styles.flavour, { color: theme.mutedText }]}>{potion.flavour_text}</Text>
        <DrinkPill drinkName={potion.drink_name} />

        <Text style={[styles.sectionTitle, { color: theme.mutedText }]}>MADE WITH</Text>
        <View style={styles.chips}>
          {madeWith.map((ingredient) => (
            <IngredientChip key={ingredient.id} ingredient={ingredient} />
          ))}
        </View>

        <View style={styles.badges}>
          <View style={[styles.badge, { borderColor: theme.border }]}>
            <Text style={[styles.badgeLabel, { color: theme.mutedText }]}>Discovered on</Text>
            <Text style={[styles.badgeValue, { color: theme.text }]}>{discoveredOn}</Text>
          </View>
          <View style={[styles.badge, { borderColor: theme.border }]}>
            <Text style={[styles.badgeLabel, { color: theme.mutedText }]}>Brewed</Text>
            <Text style={[styles.badgeValue, { color: theme.text }]}>{brewCount(potion.id)} times</Text>
          </View>
        </View>

        <AppButton title="Get the recipe" onPress={openRecipe} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 12,
  },
  art: {
    width: 140,
    height: 140,
    alignSelf: "center",
  },
  name: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
  },
  flavour: {
    fontSize: 16,
    fontStyle: "italic",
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 1,
    marginTop: 8,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  badges: {
    flexDirection: "row",
    gap: 10,
    marginVertical: 8,
  },
  badge: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  badgeLabel: {
    fontSize: 13,
  },
  badgeValue: {
    fontSize: 17,
    fontWeight: "bold",
  },
});

export default PotionDetail;
