import Ionicons from "@expo/vector-icons/Ionicons";
import { createAudioPlayer, type AudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";
import { router, useIsFocused } from "expo-router";
import { Accelerometer } from "expo-sensors";
import { useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ActivityIndicator, Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppButton from "../../components/AppButton";
import CauldronArt from "../../components/CauldronArt";
import CauldronSlot from "../../components/CauldronSlot";
import IngredientTile from "../../components/IngredientTile";
import StirBar from "../../components/StirBar";
import TopBar from "../../components/TopBar";
import { AuthContext } from "../../context/AuthContext";
import { DataContext } from "../../context/DataContext";
import { SettingsContext } from "../../context/SettingsContext";
import type { Ingredient } from "../../types";

const bubbleSound = require("../../../assets/sounds/bubbles.wav");
const MAX_INGREDIENTS = 3;

const Cauldron = () => {
  const { ingredients, loading, error, reload, brew } = useContext(DataContext);
  const { playerName } = useContext(AuthContext);
  const { settings, theme, setSounds } = useContext(SettingsContext);

  const [selected, setSelected] = useState<Ingredient[]>([]);
  const [progress, setProgress] = useState<number>(0);
  const [canShake, setCanShake] = useState<boolean>(true);
  const [holding, setHolding] = useState<boolean>(false);
  const bubblePlayer = useRef<AudioPlayer | null>(null);
  const mounted = useRef(true);

  const isFocused = useIsFocused();

  useEffect(() => {
    mounted.current = true;
    const checkSensor = async () => {
      try {
        const available = await Accelerometer.isAvailableAsync();
        const allowed = available && (await Accelerometer.requestPermissionsAsync()).granted;
        if (mounted.current) setCanShake(allowed);
      } catch {
        if (mounted.current) setCanShake(false);
      }
    };
    checkSensor();
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!isFocused || !canShake || selected.length < 2) {
      return;
    }

    Accelerometer.setUpdateInterval(100);
    const subscription = Accelerometer.addListener((measurement) => {
      const strength = Math.sqrt(
        measurement.x * measurement.x + measurement.y * measurement.y + measurement.z * measurement.z
      );
      if (strength > 1.5) {
        setProgress((oldProgress) => oldProgress + (strength - 1) * 0.05);
        if (settings.haptics) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        }
      }
    });

    return () => {
      subscription.remove();
    };
  }, [isFocused, canShake, selected.length, settings.haptics]);

  useEffect(() => {
    if (!isFocused || !holding) {
      return;
    }

    const handle = setInterval(() => {
      setProgress((oldProgress) => oldProgress + 0.04);
      if (settings.haptics) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }
    }, 100);

    return () => {
      clearInterval(handle);
    };
  }, [isFocused, holding, settings.haptics]);

  useEffect(() => {
    const player = createAudioPlayer(bubbleSound);
    player.loop = true;
    bubblePlayer.current = player;
    return () => {
      player.release();
      bubblePlayer.current = null;
    };
  }, []);

  useEffect(() => {
    const player = bubblePlayer.current;
    if (!player) return;
    if (!isFocused || !settings.sounds || progress === 0) {
      player.pause();
      return;
    }
    player.volume = Math.min(1, 0.2 + progress * 0.8);
    if (!player.playing) player.play();
  }, [isFocused, progress, settings.sounds]);

  useEffect(() => {
    if (progress < 1) {
      return;
    }

    const finishBrew = async () => {
      const ingredientIds = selected.map((ingredient) => ingredient.id);
      setProgress(0);
      setHolding(false);
      setSelected([]);

      const result = await brew(ingredientIds);
      if (!mounted.current) return;
      if (result === null) {
        Alert.alert("Your brew wasn't saved", "Check your connection and database setup, then try again.");
        return;
      }
      router.push({ pathname: "/result", params: { status: result.status, id: result.potionId } });
    };
    finishBrew();
  }, [progress, selected, brew]);

  const addIngredient = (ingredient: Ingredient) => {
    if (selected.length >= MAX_INGREDIENTS || isInCauldron(ingredient)) return;
    setSelected([...selected, ingredient]);
  };

  const removeIngredient = (index: number) => {
    setSelected(selected.filter((_ingredient, i) => i !== index));
    setProgress(0);
  };

  const clearCauldron = () => {
    setSelected([]);
    setProgress(0);
  };

  const isInCauldron = (ingredient: Ingredient) => {
    return selected.some((item) => item.id === ingredient.id);
  };

  const slots = [0, 1, 2].map((index) => (
    <CauldronSlot key={index} ingredient={selected[index] ?? null} onRemove={() => removeIngredient(index)} />
  ));

  let instruction: ReactNode;
  if (selected.length < 2) {
    instruction = (
      <Text style={[styles.instruction, { color: theme.text }]}>Pick 2 or 3 ingredients from the shelf</Text>
    );
  } else if (canShake) {
    instruction = <Text style={[styles.instruction, { color: theme.text }]}>Shake your phone to stir!</Text>;
  } else {
    instruction = (
      <Pressable
        style={[styles.holdButton, { backgroundColor: theme.accent }]}
        onPressIn={() => setHolding(true)}
        onPressOut={() => setHolding(false)}
      >
        <Text style={[styles.holdText, { color: theme.accentText }]}>Hold to stir</Text>
      </Pressable>
    );
  }

  let shelf: ReactNode;
  if (error !== null) {
    shelf = (
      <View style={styles.shelfMessage}>
        <Text style={{ color: theme.text }}>{error}</Text>
        <AppButton title="Try again" onPress={reload} />
      </View>
    );
  } else if (loading) {
    shelf = <ActivityIndicator style={styles.shelfMessage} color={theme.accent} />;
  } else {
    shelf = (
      <FlatList
        horizontal
        data={ingredients}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <IngredientTile ingredient={item} dimmed={isInCauldron(item)} onPress={addIngredient} />
        )}
        style={styles.shelf}
        contentContainerStyle={styles.shelfList}
        showsHorizontalScrollIndicator={false}
      />
    );
  }

  const soundIcon = settings.sounds ? "volume-high" : "volume-mute";
  const clearColor = selected.length === 0 ? theme.mutedText : theme.text;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={["top"]}>
      <TopBar title="Stir & Spell">
        <Pressable onPress={() => setSounds(!settings.sounds)}>
          <Ionicons name={soundIcon} size={24} color={theme.text} />
        </Pressable>
        <Pressable onPress={clearCauldron} disabled={selected.length === 0}>
          <Text style={[styles.clear, { color: clearColor }]}>Clear</Text>
        </Pressable>
      </TopBar>

      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <View style={styles.content}>
          <Text style={[styles.greeting, { color: theme.mutedText }]} numberOfLines={1}>
            Welcome back, <Text style={{ color: theme.text, fontWeight: "bold" }}>{playerName}</Text>
          </Text>
          <View style={styles.slots}>{slots}</View>
          <CauldronArt progress={progress} />
          <StirBar progress={progress} />
          {instruction}
        </View>

        <Text style={[styles.shelfTitle, { color: theme.mutedText }]}>THE SHELF</Text>
        {shelf}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  clear: {
    fontSize: 16,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
  content: {
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  greeting: {
    fontSize: 15,
  },
  slots: {
    flexDirection: "row",
    gap: 12,
  },
  instruction: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
  holdButton: {
    alignSelf: "stretch",
    alignItems: "center",
    paddingVertical: 18,
    borderRadius: 16,
  },
  holdText: {
    fontSize: 18,
    fontWeight: "bold",
  },
  shelfTitle: {
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 1,
    paddingHorizontal: 20,
  },
  shelf: {
    flexGrow: 0,
  },
  shelfList: {
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  shelfMessage: {
    padding: 20,
    gap: 10,
  },
});

export default Cauldron;
