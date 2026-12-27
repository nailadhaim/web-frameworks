import { useContext } from "react";
import { StyleSheet, View } from "react-native";
import { SettingsContext } from "../context/SettingsContext";

interface CauldronArtProps {
  progress: number;
}

const BUBBLES = [
  { left: 88, top: 46, size: 10 },
  { left: 158, top: 32, size: 12 },
  { left: 36, top: 24, size: 16 },
  { left: 100, top: 28, size: 14 },
  { left: 126, top: 6, size: 20 },
  { left: 176, top: 10, size: 18 },
  { left: 64, top: 2, size: 24 },
];

const CauldronArt = ({ progress }: CauldronArtProps) => {
  const { theme } = useContext(SettingsContext);

  const bubbleCount = Math.ceil(progress * BUBBLES.length);

  const bubbles = BUBBLES.slice(0, bubbleCount).map((bubble, index) => (
    <View
      key={index}
      style={[
        styles.bubble,
        {
          left: bubble.left,
          top: bubble.top,
          width: bubble.size,
          height: bubble.size,
          borderRadius: bubble.size / 2,
          backgroundColor: theme.potion,
        },
      ]}
    >
      <View style={styles.bubbleShine} />
    </View>
  ));

  return (
    <View style={styles.container}>
      <View style={styles.bubbleArea}>{bubbles}</View>

      <View style={[styles.potion, { backgroundColor: theme.potion }]} />
      <View style={[styles.rim, { backgroundColor: theme.accent }]} />

      <View style={[styles.pot, { backgroundColor: theme.cauldron }]}>
        <View style={styles.potShine} />
      </View>

      <View style={styles.legs}>
        <View style={[styles.leg, { backgroundColor: theme.cauldron }]} />
        <View style={[styles.leg, { backgroundColor: theme.cauldron }]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
  },
  bubbleArea: {
    width: 230,
    height: 62,
  },
  bubble: {
    position: "absolute",
  },
  bubbleShine: {
    position: "absolute",
    top: "18%",
    left: "18%",
    width: "32%",
    height: "32%",
    borderRadius: 99,
    backgroundColor: "rgba(255, 255, 255, 0.6)",
  },
  potion: {
    width: 196,
    height: 20,
    borderRadius: 10,
    marginBottom: -10,
  },
  rim: {
    width: 230,
    height: 22,
    borderRadius: 11,
    zIndex: 1,
  },
  pot: {
    width: 200,
    height: 110,
    marginTop: -8,
    borderBottomLeftRadius: 100,
    borderBottomRightRadius: 100,
  },
  potShine: {
    position: "absolute",
    left: 28,
    top: 20,
    width: 14,
    height: 50,
    borderRadius: 7,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
  },
  legs: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: 110,
    marginTop: -14,
  },
  leg: {
    width: 16,
    height: 18,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
  },
});

export default CauldronArt;
