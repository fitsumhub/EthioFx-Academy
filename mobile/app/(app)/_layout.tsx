import React from 'react';
import { Tabs } from 'expo-router';
import { View, Text, TouchableOpacity } from 'react-native';
import { Colors } from '../../lib/colors';

const TAB_ITEMS = [
  { name: 'index', label: 'Home', icon: '🏠' },
  { name: 'learn/index', label: 'Learn', icon: '📚' },
  { name: 'signals', label: 'Signals', icon: '📡' },
  { name: 'library', label: 'Library', icon: '🗂️' },
  { name: 'profile', label: 'Profile', icon: '👤' },
];

function TabBar({ state, descriptors, navigation }: any) {
  const routes = state.routes;

  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: Colors.card,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        paddingBottom: 20,
        paddingTop: 8,
        paddingHorizontal: 8,
      }}
    >
      {routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;
        const tabItem = TAB_ITEMS.find((t) => {
          const routeName = route.name;
          return (
            t.name === routeName ||
            (t.name === 'index' && routeName === 'index')
          );
        });

        if (!tabItem) return null;

        return (
          <TouchableOpacity
            key={route.key}
            onPress={() => {
              const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name, route.params);
              }
            }}
            style={{ flex: 1, alignItems: 'center', gap: 3 }}
            activeOpacity={0.7}
          >
            <View
              style={{
                width: 44,
                height: 30,
                borderRadius: 10,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: isFocused ? 'rgba(37,99,235,0.15)' : 'transparent',
              }}
            >
              <Text style={{ fontSize: 18 }}>{tabItem.icon}</Text>
            </View>
            <Text
              style={{
                fontSize: 10,
                fontWeight: isFocused ? '700' : '500',
                color: isFocused ? Colors.primaryLight : Colors.textMuted,
                letterSpacing: 0.2,
              }}
            >
              {tabItem.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function AppLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="learn/index" />
      <Tabs.Screen name="learn/[moduleId]" options={{ href: null }} />
      <Tabs.Screen name="lesson/[lessonId]" options={{ href: null }} />
      <Tabs.Screen name="signals" />
      <Tabs.Screen name="library" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="settings" options={{ href: null }} />
      <Tabs.Screen name="premium" options={{ href: null }} />
      <Tabs.Screen name="certificates" options={{ href: null }} />
    </Tabs>
  );
}
