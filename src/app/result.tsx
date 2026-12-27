import Ionicons from "@expo/vector-icons/Ionicons";
import { useAudioPlayer } from "expo-audio";
import { router, useLocalSearchParams } from "expo-router";
import { useContext, useEffect, type ReactNode } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppButton from "../components/AppButton";
import DrinkPill from "../components/DrinkPill";
import { DataContext } from "../context/DataContext";
import { SettingsContext } from "../context/SettingsContext";
import { formatDate } from "../lib/formatDate";
import { failedBrewImage, potionImages } from "../lib/images";

const chimeSound = require("../../assets/sounds/chime.wav");
const bloopSound = require("../../assets/sounds/bloop.wav");
const burpSound = require("../../assets/sounds/burp.wav");

const Result = () => {
  const { status, id } = useLocalSearchParams<{ status: string; id: string }>();
  const { potions, discoveries } = useContext(DataContext);
  const { settings, theme } = useContext(SettingsContext);

  let sound = burpSound;
  if (status === "new") {
    sound = chimeSound;
  } else if (status === "known") {
    sound = bloopSound;
  }
  const player = useAudioPlayer(sound);

  useEffect(() => {
    if (settings.sounds) {
      player.play();
    }
  }, [player, settings.sounds]);

  const close = () => {
    router.back();
  };

  const closeButton = (
    <Pressable style={[styles.close, { borderColor: theme.border }]} onPress={close}>
      <Ionicons name="close" size={22} color={theme.text} />
    </Pressable>
  );

  if (status === "failed") {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        {closeButton}
        <View style={styles.center}>
          <Image source={failedBrewImage} style={styles.art} />
          <Text style={[styles.title, { color: theme.text }]}>Failed brew… the cauldron burps.</Text>
          <Text style={[styles.hint, { color: theme.mutedText }]}>Try a different combination</Text>
        </View>
        <AppButton title="Try again" onPress={close} />
      </SafeAreaView>
    );
  }

  const potion = potions.find((potion) => potion.id === Number(id));
  if (potion === undefined) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        {closeButton}
        <Text style={{ color: theme.text }}>Potion not found.</Text>
      </SafeAreaView>
    );
  }

  let banner: ReactNode;
  if (status === "new") {
    banner = (
      <>
        <View style={[styles.newBanner, { backgroundColor: theme.potion }]}>
          <Text style={styles.newBannerText}>New potion discovered!</Text>
        </View>
        <View style={styles.sparkles}>
          <Ionicons name="sparkles" size={22} color={theme.accent} />
          <Ionicons name="sparkles" size={28} color={theme.accent} />
          <Ionicons name="sparkles" size={22} color={theme.accent} />
        </View>
      </>
    );
  } else {
    let date = "";
    const discovery = discoveries.find((discovery) => discovery.potion_id === potion.id);
    if (discovery !== undefined) {
      date = formatDate(discovery.discovered_at);
    }
    banner = (
      <>
        <View style={[styles.knownBanner, { borderColor: theme.text }]}>
          <Ionicons name="checkmark-circle" size={20} color={theme.text} />
          <Text style={[styles.knownBannerText, { color: theme.text }]}>You&apos;ve brewed this before</Text>
        </View>
        <Text style={[styles.hint, { color: theme.mutedText }]}>In your Potion Book since {date}</Text>
      </>
    );
  }

  const seeRecipe = () => {
    router.replace({ pathname: "/potion/[id]/recipe", params: { id: potion.id } });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {closeButton}
      <View style={styles.center}>
        {banner}
        <Image source={potionImages[potion.id]} style={styles.art} />
        <Text style={[styles.title, { color: theme.text }]}>{potion.name}</Text>
        <DrinkPill drinkName={potion.drink_name} />
      </View>
      <View style={styles.buttons}>
        <AppButton title="See recipe" onPress={seeRecipe} />
        <AppButton title="Stir again" onPress={close} secondary />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  close: {
    alignSelf: "flex-end",
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  art: {
    width: 160,
    height: 160,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
  },
  hint: {
    fontSize: 15,
    textAlign: "center",
  },
  newBanner: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  newBannerText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },
  sparkles: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  knownBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 20,
    borderWidth: 2,
  },
  knownBannerText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  buttons: {
    gap: 10,
  },
});

export default Result;
