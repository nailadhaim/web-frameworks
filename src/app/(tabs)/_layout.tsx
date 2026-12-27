import { NativeTabs } from "expo-router/native-tabs";
import { useContext } from "react";
import { SettingsContext } from "../../context/SettingsContext";

const TabLayout = () => {
  const { theme } = useContext(SettingsContext);

  return (
    <NativeTabs backgroundColor={theme.card} tintColor={theme.accent}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Cauldron</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="flask.fill" md="science" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="book">
        <NativeTabs.Trigger.Label>Book</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="book.fill" md="menu_book" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="rankings">
        <NativeTabs.Trigger.Label>Most Brewed</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="trophy.fill" md="emoji_events" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>Settings</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="gearshape.fill" md="settings" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
};

export default TabLayout;
