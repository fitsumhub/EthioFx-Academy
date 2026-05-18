import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Animated, Dimensions, Easing, Modal, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

import type {
  ReactNode} from "react";

interface DrawerContextValue {
  open: () => void;
  close: () => void;
  isOpen: boolean;
}

const DrawerContext = createContext<DrawerContextValue | null>(null);

export function useDrawer() {
  const ctx = useContext(DrawerContext);
  if (!ctx) throw new Error("useDrawer must be used inside DrawerProvider");
  return ctx;
}

interface MenuItem {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
  badge?: string;
}

const MENU_ITEMS: MenuItem[] = [
  { label: "Home", icon: "home", route: "/" },
  { label: "Learn", icon: "school", route: "/learn" },
  { label: "Library", icon: "library", route: "/library" },
  { label: "Video", icon: "play-circle", route: "/video" },
  { label: "Signals", icon: "pulse", route: "/signals" },
  { label: "Certificates", icon: "ribbon", route: "/certificates" },
  { label: "Premium", icon: "star", route: "/premium", badge: "Upgrade" },
  { label: "Settings", icon: "settings", route: "/settings" },
];

export function DrawerProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const slide = useRef(new Animated.Value(-1)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { state, level } = useApp();
  const width = Math.min(320, Dimensions.get("window").width * 0.84);

  const close = useCallback(() => {
    Animated.parallel([
      Animated.timing(slide, {
        toValue: -1,
        duration: 220,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(fade, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => {
      setIsOpen(false);
      setMounted(false);
    });
  }, [slide, fade]);

  const open = useCallback(() => {
    setMounted(true);
    setIsOpen(true);
  }, []);

  useEffect(() => {
    if (mounted && isOpen) {
      Animated.parallel([
        Animated.timing(slide, {
          toValue: 0,
          duration: 280,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }),
      ]).start();
    }
  }, [mounted, isOpen, slide, fade]);

  const navigate = useCallback(
    (route: string) => {
      close();
      setTimeout(() => {
        // @ts-expect-error - dynamic route
        router.push(route);
      }, 240);
    },
    [router, close],
  );

  const topInset = Platform.OS === "web" ? Math.max(insets.top, 24) : insets.top;
  const bottomInset = Platform.OS === "web" ? Math.max(insets.bottom, 34) : insets.bottom;

  return (
    <DrawerContext.Provider value={{ open, close, isOpen }}>
      {children}
      <Modal
        visible={mounted}
        transparent
        animationType="none"
        onRequestClose={close}
        statusBarTranslucent
      >
        <Animated.View
          style={{
            flex: 1,
            flexDirection: "row",
            backgroundColor: "rgba(15, 23, 42, 0.55)",
            opacity: fade,
          }}
        >
          <Animated.View
            style={{
              width,
              backgroundColor: colors.background,
              transform: [
                {
                  translateX: slide.interpolate({ inputRange: [-1, 0], outputRange: [-width, 0] }),
                },
              ],
              shadowColor: "#000",
              shadowOpacity: 0.15,
              shadowRadius: 16,
              shadowOffset: { width: 4, height: 0 },
              elevation: 16,
            }}
          >
            <LinearGradient
              colors={[colors.primary, colors.primaryLight]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ paddingTop: topInset + 18, paddingBottom: 22, paddingHorizontal: 20 }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 18,
                    backgroundColor: "rgba(255,255,255,0.18)",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="trending-up" size={26} color="#fff" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 16 }}>
                    {state.name}
                  </Text>
                  <Text
                    style={{
                      color: "rgba(255,255,255,0.85)",
                      fontFamily: "Inter_500Medium",
                      fontSize: 12,
                      marginTop: 2,
                    }}
                  >
                    Lvl {level.level} · {level.name}
                  </Text>
                </View>
              </View>
              <View style={{ marginTop: 18 }}>
                <View
                  style={{
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: "rgba(255,255,255,0.22)",
                    overflow: "hidden",
                  }}
                >
                  <View
                    style={{
                      width: `${level.progress * 100}%`,
                      height: "100%",
                      backgroundColor: colors.accent,
                      borderRadius: 3,
                    }}
                  />
                </View>
                <View
                  style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 }}
                >
                  <Text
                    style={{
                      color: "rgba(255,255,255,0.85)",
                      fontFamily: "Inter_500Medium",
                      fontSize: 11,
                    }}
                  >
                    {state.xp} XP
                  </Text>
                  <Text
                    style={{
                      color: "rgba(255,255,255,0.85)",
                      fontFamily: "Inter_500Medium",
                      fontSize: 11,
                    }}
                  >
                    {level.xpForNext} XP to {level.nextName}
                  </Text>
                </View>
              </View>
            </LinearGradient>

            <View style={{ paddingVertical: 12, paddingHorizontal: 8, flex: 1 }}>
              {MENU_ITEMS.map((item) => (
                <Pressable
                  key={item.route}
                  onPress={() => { navigate(item.route); }}
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    paddingVertical: 12,
                    paddingHorizontal: 12,
                    borderRadius: 12,
                    backgroundColor: pressed ? colors.secondary : "transparent",
                    gap: 14,
                    marginVertical: 2,
                  })}
                >
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      backgroundColor: colors.secondary,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Ionicons name={item.icon} size={18} color={colors.primary} />
                  </View>
                  <Text
                    style={{
                      flex: 1,
                      color: colors.foreground,
                      fontFamily: "Inter_600SemiBold",
                      fontSize: 15,
                    }}
                  >
                    {item.label}
                  </Text>
                  {item.badge ? (
                    <View
                      style={{
                        backgroundColor: colors.gold + "26",
                        paddingHorizontal: 8,
                        paddingVertical: 3,
                        borderRadius: 999,
                      }}
                    >
                      <Text style={{ color: "#A56500", fontFamily: "Inter_700Bold", fontSize: 10 }}>
                        {item.badge}
                      </Text>
                    </View>
                  ) : null}
                </Pressable>
              ))}
            </View>

            <View
              style={{
                paddingHorizontal: 20,
                paddingBottom: bottomInset + 10,
                paddingTop: 12,
                borderTopWidth: 1,
                borderTopColor: colors.border,
              }}
            >
              <Text
                style={{
                  color: colors.mutedForeground,
                  fontFamily: "Inter_500Medium",
                  fontSize: 11,
                }}
              >
                FX Academy Pro · v1.0
              </Text>
              <Text
                style={{
                  color: colors.mutedForeground,
                  fontFamily: "Inter_400Regular",
                  fontSize: 10,
                  marginTop: 4,
                }}
              >
                Educational content. Forex trading involves substantial risk.
              </Text>
            </View>
          </Animated.View>

          <Pressable style={{ flex: 1 }} onPress={close} />
        </Animated.View>
      </Modal>
    </DrawerContext.Provider>
  );
}
