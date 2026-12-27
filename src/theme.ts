export interface Theme {
  background: string;
  card: string;
  border: string;
  text: string;
  mutedText: string;
  accent: string;
  accentText: string;
  potion: string;
  cauldron: string;
  locked: string;
  danger: string;
  statusBar: "light" | "dark";
}

export const nightTheme: Theme = {
  background: "#1B1828",
  card: "#262238",
  border: "#3B3555",
  text: "#F5F0FF",
  mutedText: "#B8AFD6",
  accent: "#C4B0FF",
  accentText: "#1B1828",
  potion: "#1E7A62",
  cauldron: "#453E62",
  locked: "#110F1B",
  danger: "#FF8A80",
  statusBar: "light",
};

export const dayTheme: Theme = {
  background: "#F6F2FF",
  card: "#FFFFFF",
  border: "#E3D9FA",
  text: "#261F3D",
  mutedText: "#655C85",
  accent: "#6B4FC8",
  accentText: "#FFFFFF",
  potion: "#1C7A60",
  cauldron: "#261F3D",
  locked: "#E4DEF2",
  danger: "#C0362C",
  statusBar: "dark",
};
