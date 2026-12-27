import { router } from "expo-router";
import { useContext } from "react";
import { Alert, FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppButton from "../../components/AppButton";
import PotionTile from "../../components/PotionTile";
import TopBar from "../../components/TopBar";
import { DataContext } from "../../context/DataContext";
import { SettingsContext } from "../../context/SettingsContext";
import type { Potion } from "../../types";

const Book = () => {
  const { potions, discoveries, loading, error, reload, isDiscovered } = useContext(DataContext);
  const { theme } = useContext(SettingsContext);

  const openPotion = (potion: Potion) => {
    if (isDiscovered(potion.id)) {
      router.push({ pathname: "/potion/[id]", params: { id: potion.id } });
    } else {
      Alert.alert("Not discovered yet", "Brew this potion in the Cauldron first.");
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={["top"]}>
      <TopBar title="Potion Book">
        <Text style={[styles.counter, { color: theme.mutedText, borderColor: theme.border }]}>
          {discoveries.length} / {potions.length} discovered
        </Text>
      </TopBar>
      {error && <Text style={[styles.error, { color: theme.danger }]}>{error}</Text>}
      {!error && !loading && discoveries.length === 0 && (
        <View style={[styles.banner, { backgroundColor: theme.card, borderColor: theme.accent }]}>
          <Text style={[styles.bannerTitle, { color: theme.text }]}>Your potion book is empty</Text>
          <Text style={[styles.bannerText, { color: theme.mutedText }]}>
            Brew your first potion in the Cauldron to start unlocking these pages.
          </Text>
          <AppButton title="Go to the Cauldron" onPress={() => router.navigate("/")} />
        </View>
      )}
      <FlatList
        data={potions}
        numColumns={2}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <PotionTile potion={item} discovered={isDiscovered(item.id)} onPress={openPotion} />
        )}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        refreshing={loading}
        onRefresh={reload}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  counter: {
    fontSize: 13,
    fontWeight: "600",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  row: {
    gap: 12,
  },
  error: {
    padding: 16,
  },
  banner: {
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    gap: 10,
    borderRadius: 16,
    borderWidth: 2,
  },
  bannerTitle: {
    fontSize: 19,
    fontWeight: "bold",
    textAlign: "center",
  },
  bannerText: {
    fontSize: 15,
    textAlign: "center",
  },
});

export default Book;
