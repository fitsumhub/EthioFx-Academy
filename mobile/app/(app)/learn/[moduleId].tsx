import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors } from '../../../lib/colors';
import { useModules, useLessons, useProgress } from '../../../hooks/useData';
import { useProfile } from '../../../hooks/useData';
import { Card } from '../../../components/ui/Card';
import { Progress } from '../../../components/ui/Progress';
import { Badge } from '../../../components/ui/Badge';
import { LinearGradient } from 'expo-linear-gradient';

export default function ModuleDetailScreen() {
  const router = useRouter();
  const { moduleId } = useLocalSearchParams<{ moduleId: string }>();
  const { modules } = useModules();
  const { lessons, loading } = useLessons(moduleId);
  const { completedIds } = useProgress();
  const { profile } = useProfile();

  const mod = modules.find((m) => m.id === moduleId);
  const completed = lessons.filter((l) => completedIds.has(l.id)).length;
  const percent = lessons.length > 0 ? (completed / lessons.length) * 100 : 0;

  if (loading || !mod) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: Colors.background }} showsVerticalScrollIndicator={false}>
      {/* Hero */}
      <LinearGradient
        colors={['#0F172A', '#1a2744', '#0F172A']}
        style={{ paddingTop: 56, paddingHorizontal: 20, paddingBottom: 24 }}
      >
        <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 16 }}>
          <Text style={{ color: Colors.primaryLight, fontSize: 14, fontWeight: '600' }}>← Back</Text>
        </TouchableOpacity>
        <Text style={{ color: Colors.textMuted, fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, fontWeight: '600' }}>
          Module
        </Text>
        <Text style={{ color: Colors.textPrimary, fontSize: 24, fontWeight: '800', marginTop: 4, letterSpacing: -0.3 }}>
          {mod.title}
        </Text>
        {mod.description && (
          <Text style={{ color: Colors.textSecondary, fontSize: 14, marginTop: 8, lineHeight: 20 }}>
            {mod.description}
          </Text>
        )}

        {/* Progress strip */}
        <View
          style={{
            marginTop: 16,
            backgroundColor: 'rgba(255,255,255,0.06)',
            borderRadius: 12,
            padding: 14,
            gap: 8,
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.08)',
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: Colors.textSecondary, fontSize: 12 }}>{completed}/{lessons.length} lessons</Text>
            <Text style={{ color: Colors.primary, fontSize: 12, fontWeight: '700' }}>{Math.round(percent)}%</Text>
          </View>
          <Progress value={percent} variant="primary" height={6} />
        </View>
      </LinearGradient>

      {/* Lessons list */}
      <View style={{ padding: 20, gap: 10 }}>
        <Text style={{ color: Colors.textPrimary, fontSize: 16, fontWeight: '700', marginBottom: 4 }}>
          Lessons
        </Text>
        {lessons.map((lesson, i) => {
          const isDone = completedIds.has(lesson.id);
          const isLocked = lesson.is_premium && !profile?.is_premium;

          return (
            <TouchableOpacity
              key={lesson.id}
              onPress={() => {
                if (!isLocked) router.push(`/(app)/lesson/${lesson.id}`);
              }}
              activeOpacity={0.85}
            >
              <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                {/* Number / Check */}
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isDone ? Colors.success + '25' : Colors.surface,
                    borderWidth: 2,
                    borderColor: isDone ? Colors.success : Colors.borderAlt,
                  }}
                >
                  <Text
                    style={{
                      color: isDone ? Colors.success : Colors.textMuted,
                      fontSize: 13,
                      fontWeight: '800',
                    }}
                  >
                    {isDone ? '✓' : i + 1}
                  </Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      color: isDone ? Colors.textSecondary : Colors.textPrimary,
                      fontSize: 14,
                      fontWeight: '600',
                      lineHeight: 20,
                      textDecorationLine: isDone ? 'line-through' : 'none',
                    }}
                    numberOfLines={2}
                  >
                    {lesson.title}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                    <Text style={{ color: Colors.textMuted, fontSize: 11 }}>⏱ {lesson.duration_min} min</Text>
                    <Text style={{ color: Colors.textMuted, fontSize: 11 }}>⚡ +{lesson.xp_reward} XP</Text>
                  </View>
                </View>

                {isLocked ? (
                  <Badge label="🔒" variant="warning" size="sm" />
                ) : isDone ? (
                  <Text style={{ color: Colors.success, fontSize: 18 }}>✓</Text>
                ) : (
                  <Text style={{ color: Colors.textMuted, fontSize: 18 }}>›</Text>
                )}
              </Card>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}
