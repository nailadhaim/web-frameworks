import { router } from "expo-router";
import { useContext } from "react";
import { Alert, FlatList, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import RankRow from "../../components/RankRow";
import TopBar from "../../components/TopBar";
import { DataContext } from "../../context/DataContext";
import { SettingsContext } from "../../context/SettingsContext";
import type { Potion } from "../../types";

const Rankings = () => {
  const { potions, loading, error, reload, isDiscovered, brewCount } = useContext(DataContext);
  const { theme } = useContext(SettingsContext);

  const brewedPotions = potions
    .map((potion) => ({ potion, count: brewCount(potion.id) }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);

  const openPotion = (potion: Potion) => {
    if (isDiscovered(potion.id)) {
      router.push({ pathname: "/potion/[id]", params: { id: potion.id } });
    } else {
      Alert.alert("Not discovered yet", "Brew this potion in the Cauldron first.");
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={["top"]}>
      <TopBar title="Most Brewed" subtitle="The potions you brew most often" />
      {error && <Text style={[styles.error, { color: theme.danger }]}>{error}</Text>}
      {!error && !loading && brewedPotions.length === 0 && (
        <Text style={[styles.empty, { color: theme.mutedText }]}>
          You haven&apos;t brewed any potions yet. Head to the Cauldron!
        </Text>
      )}
      <FlatList
        data={brewedPotions}
        keyExtractor={(item) => item.potion.id.toString()}
        renderItem={({ item, index }) => (
          <RankRow
            rank={index + 1}
            potion={item.potion}
            count={item.count}
            discovered={isDiscovered(item.potion.id)}
            onPress={openPotion}
          />
        )}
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
  error: {
    padding: 16,
  },
  empty: {
    fontSize: 15,
    padding: 16,
    textAlign: "center",
  },
});

export default Rankings;
