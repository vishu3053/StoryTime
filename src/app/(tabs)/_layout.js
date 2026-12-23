import { BottomTabBar, Tabs } from 'expo-router/js-tabs';

import { Icon, MiniPlayer } from '@/components';
import { colors, fonts } from '@/theme';

// Library (Phase 4) and Settings (Phase 6) get their own tab when they exist.
const TABS = [
  { name: 'home', title: 'Home', icon: 'home' },
  { name: 'favorites', title: 'Favorites', icon: 'heart' },
];

const withMiniPlayer = (props) => (
  <>
    <MiniPlayer />
    <BottomTabBar {...props} />
  </>
);

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={withMiniPlayer}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.placeholder,
        tabBarLabelStyle: { fontFamily: fonts.bodyBold, fontSize: 13 },
        tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.lavender },
      }}
    >
      {TABS.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{ title, tabBarIcon: ({ color }) => <Icon name={icon} color={color} /> }}
        />
      ))}
    </Tabs>
  );
}
