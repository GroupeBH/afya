import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import { HapticTab } from '@/components/haptic-tab';
import { Colors, Layout, Shadows } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.tabIconDefault,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarHideOnKeyboard: true,
        tabBarActiveBackgroundColor: theme.surfaceSoft,
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopWidth: 0,
          height: Platform.select({ ios: 88, default: 78 }),
          paddingTop: 8,
          paddingBottom: Platform.select({ ios: 14, default: 10 }),
          paddingHorizontal: 8,
          marginHorizontal: 12,
          marginBottom: 12,
          borderRadius: Layout.radius.md,
          position: 'absolute',
          ...Shadows.float,
        },
        tabBarItemStyle: {
          marginHorizontal: 4,
          borderRadius: 18,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <MaterialIcons name="home-filled" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'AI Chat',
          tabBarIcon: ({ color }) => <MaterialIcons name="medical-services" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="medications"
        options={{
          title: 'Medications',
          tabBarIcon: ({ color }) => <MaterialIcons name="medication" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile-tab"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <MaterialIcons name="person" size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}
