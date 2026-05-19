import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Colors } from '../../lib/colors';
import { useAuth } from '../../hooks/useAuth';
import { useProfile, useModules, useLessons, useProgress } from '../../hooks/useData';
import { Card } from '../../components/ui/Card';
import { Progress } from '../../components/ui/Progress';
import { Badge } from '../../components/ui/Badge';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { profile, loading: profileLoading } = useProfile();
  const { modules } = useModules();
  const { lessons } = useLessons();
  const { completedIds } = useProgress();

  if (profileLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    );
  }

  const xpForNextLevel = (profile?.level ?? 1) * 200;
  const xpPercent = Math.min(100, ((profile?.xp ?? 0) / xpForNextLevel) * 100);

  const nextLesson = lessons.find((l) => !completedIds.has(l.id));
  const nextModule = nextLesson ? modules.find((m) => m.id === nextLesson.module_id) : null;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.background }}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero Header */}
      <LinearGradient
        colors={['#0F172A', '#1a2e50', '#0F172A']}
        style={{ paddingTop: 56, paddingHorizontal: 20, paddingBottom: 28 }}
      >
        <View style={{ position: 'absolute', top: 30, right: -20, width: 130, height: 130, borderRadius: 65, backgroundColor: Colors.primary, opacity: 0.1 }} />
        <View style={{ position: 'absolute', bottom: 0, left: -30, width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.accent, opacity: 0.08 }} />

        <Text style={{ color: Colors.textSecondary, fontSize: 14, fontWeight: '500' }}>
          {getGreeting()},
        </Text>
        <Text style={{ color: Colors.textPrimary, fontSize: 26, fontWeight: '800', letterSpacing: -0.5, marginTop: 2 }}>
          {profile?.display_name ?? user?.email?.split('@')[0] ?? 'Trader'} 👋
        </Text>
        {profile?.is_premium && (
          <Badge label="✨ Premium" variant="accent" style={{ marginTop: 8 }} />
        )}

        {/* XP / Level / Streak card */}
        <Card
          style={{ marginTop: 20, backgroundColor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.08)' }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <View>
              <Text style={{ color: Colors.textSecondary, fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8 }}>Level</Text>
              <Text style={{ color: Colors.textPrimary, fontSize: 28, fontWeight: '900' }}>{profile?.level ?? 1}</Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ color: Colors.textSecondary, fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8 }}>Streak</Text>
              <Text style={{ color: Colors.accent, fontSize: 22, fontWeight: '800' }}>🔥 {profile?.streak_days ?? 0}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ color: Colors.textSecondary, fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8 }}>XP</Text>
              <Text style={{ color: Colors.textPrimary, fontSize: 22, fontWeight: '800' }}>{profile?.xp ?? 0}</Text>
            </View>
          </View>
          <Progress value={xpPercent} variant="primary" height={8} />
          <Text style={{ color: Colors.textMuted, fontSize: 11, marginTop: 6, textAlign: 'right' }}>
            {profile?.xp ?? 0} / {xpForNextLevel} XP to Level {(profile?.level ?? 1) + 1}
          </Text>
        </Card>
      </LinearGradient>

      <View style={{ padding: 20, gap: 20 }}>
        {/* Continue Learning */}
        {nextLesson && nextModule && (
          <View>
            <Text style={{ color: Colors.textPrimary, fontSize: 16, fontWeight: '700', marginBottom: 10 }}>
              Continue Learning
            </Text>
            <TouchableOpacity
              onPress={() => router.push(`/(app)/lesson/${nextLesson.id}`)}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={Colors.gradientPrimary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  borderRadius: 16,
                  padding: 20,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  shadowColor: Colors.primary,
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: 0.35,
                  shadowRadius: 12,
                  elevation: 8,
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8 }}>
                    {nextModule.title}
                  </Text>
                  <Text style={{ color: '#fff', fontSize: 17, fontWeight: '700', marginTop: 4, lineHeight: 22 }}>
                    {nextLesson.title}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 12, marginTop: 10 }}>
                    <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 12 }}>⏱ {nextLesson.duration_min} min</Text>
                    <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 12 }}>⚡ +{nextLesson.xp_reward} XP</Text>
                  </View>
                </View>
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginLeft: 12,
                  }}
                >
                  <Text style={{ fontSize: 20 }}>▶️</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {/* Daily Mission */}
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <LinearGradient
              colors={Colors.gradientAccent}
              style={{ width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}
            >
              <Text style={{ fontSize: 22 }}>🎯</Text>
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={{ color: Colors.textPrimary, fontSize: 15, fontWeight: '700' }}>Daily Mission</Text>
              <Text style={{ color: Colors.textSecondary, fontSize: 13, marginTop: 2 }}>
                Complete 1 lesson today · +15 XP
              </Text>
            </View>
            <Badge label="+15 XP" variant="accent" />
          </View>
        </Card>

        {/* Modules Grid */}
        <View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Text style={{ color: Colors.textPrimary, fontSize: 16, fontWeight: '700' }}>Modules</Text>
            <TouchableOpacity onPress={() => router.push('/(app)/learn')}>
              <Text style={{ color: Colors.primaryLight, fontSize: 13, fontWeight: '600' }}>View all →</Text>
            </TouchableOpacity>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {modules.slice(0, 4).map((mod, i) => {
              const modLessons = lessons.filter((l) => l.module_id === mod.id);
              const completed = modLessons.filter((l) => completedIds.has(l.id)).length;
              const percent = modLessons.length > 0 ? (completed / modLessons.length) * 100 : 0;
              const color = Colors.moduleColors[i % Colors.moduleColors.length];

              return (
                <TouchableOpacity
                  key={mod.id}
                  onPress={() => router.push(`/(app)/learn/${mod.id}`)}
                  activeOpacity={0.85}
                  style={{ width: '47%' }}
                >
                  <Card style={{ gap: 10 }}>
                    <View
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 10,
                        backgroundColor: color + '30',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={{ fontSize: 20 }}>{mod.icon ?? '📖'}</Text>
                    </View>
                    <Text style={{ color: Colors.textPrimary, fontSize: 13, fontWeight: '700', lineHeight: 18 }} numberOfLines={2}>
                      {mod.title}
                    </Text>
                    <Progress value={percent} variant="primary" height={4} />
                    <Text style={{ color: Colors.textMuted, fontSize: 11 }}>
                      {completed}/{modLessons.length} lessons
                    </Text>
                  </Card>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Market Insight */}
        <Card style={{ borderLeftWidth: 3, borderLeftColor: Colors.accent }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Text style={{ fontSize: 18 }}>💡</Text>
            <Text style={{ color: Colors.accent, fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 }}>
              Market Insight
            </Text>
          </View>
          <Text style={{ color: Colors.textPrimary, fontSize: 15, fontWeight: '600', marginBottom: 4 }}>
            USD/ETB Technical Outlook
          </Text>
          <Text style={{ color: Colors.textSecondary, fontSize: 13, lineHeight: 20 }}>
            The USD/ETB pair shows a bullish trend. Watch key resistance levels and manage risk with proper stop-loss placement.
          </Text>
        </Card>

        {/* Risk disclaimer */}
        <Text style={{ color: Colors.textMuted, fontSize: 11, textAlign: 'center', lineHeight: 16, paddingBottom: 8 }}>
          ⚠️ Trading Forex involves significant risk. Past performance is not indicative of future results. Trade responsibly.
        </Text>
      </View>
    </ScrollView>
  );
}
