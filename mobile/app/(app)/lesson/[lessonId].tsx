import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors } from '../../../lib/colors';
import { useLessons, useProgress, useProfile } from '../../../hooks/useData';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { LinearGradient } from 'expo-linear-gradient';

export default function LessonScreen() {
  const router = useRouter();
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const { lessons, loading } = useLessons();
  const { completedIds, markComplete } = useProgress();
  const { profile } = useProfile();
  const [completing, setCompleting] = useState(false);

  const lesson = lessons.find((l) => l.id === lessonId);
  const isDone = lesson ? completedIds.has(lesson.id) : false;
  const isLocked = lesson?.is_premium && !profile?.is_premium;

  if (loading || !lesson) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    );
  }

  if (isLocked) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background }}>
        <LinearGradient
          colors={['#0F172A', '#1a2744', '#0F172A']}
          style={{ paddingTop: 56, paddingHorizontal: 20, paddingBottom: 40, alignItems: 'center' }}
        >
          <TouchableOpacity onPress={() => router.back()} style={{ alignSelf: 'flex-start', marginBottom: 24 }}>
            <Text style={{ color: Colors.primaryLight, fontSize: 14, fontWeight: '600' }}>← Back</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: 64, marginBottom: 16 }}>🔒</Text>
          <Text style={{ color: Colors.textPrimary, fontSize: 22, fontWeight: '800', textAlign: 'center' }}>
            Premium Lesson
          </Text>
          <Text style={{ color: Colors.textSecondary, fontSize: 14, textAlign: 'center', marginTop: 8, lineHeight: 20 }}>
            Upgrade to Premium to unlock all lessons, signals, and certificates
          </Text>
          <Button
            title="Upgrade to Premium ✨"
            onPress={() => router.push('/(app)/premium')}
            variant="accent"
            style={{ marginTop: 24, minWidth: 200 }}
          />
        </LinearGradient>
      </View>
    );
  }

  const handleComplete = async () => {
    if (isDone) return;
    setCompleting(true);
    await markComplete(lesson.id, lesson.xp_reward);
    setCompleting(false);
    Alert.alert('Lesson Complete! 🎉', `You earned +${lesson.xp_reward} XP!`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      {/* Sticky header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 52,
          paddingBottom: 12,
          paddingHorizontal: 20,
          backgroundColor: Colors.card,
          borderBottomWidth: 1,
          borderBottomColor: Colors.border,
        }}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: Colors.primaryLight, fontSize: 14, fontWeight: '600' }}>← Back</Text>
        </TouchableOpacity>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Text style={{ color: Colors.textMuted, fontSize: 13 }}>⏱ {lesson.duration_min} min</Text>
          <Text style={{ color: Colors.accent, fontSize: 13, fontWeight: '700' }}>+{lesson.xp_reward} XP</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 32 }}>
        {/* Title */}
        <Text style={{ color: Colors.textPrimary, fontSize: 24, fontWeight: '800', lineHeight: 32, letterSpacing: -0.3, marginBottom: 20 }}>
          {lesson.title}
        </Text>

        {/* Content */}
        <View style={{ gap: 14 }}>
          {lesson.content.split('\n\n').map((para, i) => (
            <Text key={i} style={{ color: Colors.textSecondary, fontSize: 15, lineHeight: 26 }}>
              {para.trim()}
            </Text>
          ))}
        </View>

        {/* Tips */}
        {lesson.tips && lesson.tips.length > 0 && (
          <Card
            style={{
              marginTop: 24,
              borderLeftWidth: 3,
              borderLeftColor: Colors.accent,
              backgroundColor: Colors.card,
            }}
          >
            <Text style={{ color: Colors.accent, fontSize: 13, fontWeight: '700', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              💡 Pro Tips
            </Text>
            {lesson.tips.map((tip, i) => (
              <View key={i} style={{ flexDirection: 'row', gap: 8, marginBottom: 6 }}>
                <Text style={{ color: Colors.accent, fontSize: 14 }}>•</Text>
                <Text style={{ color: Colors.textSecondary, fontSize: 14, flex: 1, lineHeight: 20 }}>{tip}</Text>
              </View>
            ))}
          </Card>
        )}

        {/* Warnings */}
        {lesson.warnings && lesson.warnings.length > 0 && (
          <Card
            style={{
              marginTop: 12,
              borderLeftWidth: 3,
              borderLeftColor: Colors.destructive,
              backgroundColor: Colors.card,
            }}
          >
            <Text style={{ color: Colors.destructive, fontSize: 13, fontWeight: '700', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              ⚠️ Warnings
            </Text>
            {lesson.warnings.map((w, i) => (
              <View key={i} style={{ flexDirection: 'row', gap: 8, marginBottom: 6 }}>
                <Text style={{ color: Colors.destructive, fontSize: 14 }}>•</Text>
                <Text style={{ color: Colors.textSecondary, fontSize: 14, flex: 1, lineHeight: 20 }}>{w}</Text>
              </View>
            ))}
          </Card>
        )}

        {/* Complete button */}
        <View style={{ marginTop: 32 }}>
          {isDone ? (
            <View
              style={{
                backgroundColor: Colors.success + '20',
                borderRadius: 12,
                padding: 16,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                borderWidth: 1,
                borderColor: Colors.success + '40',
              }}
            >
              <Text style={{ fontSize: 20 }}>✅</Text>
              <Text style={{ color: Colors.success, fontSize: 15, fontWeight: '700' }}>Lesson Completed</Text>
            </View>
          ) : (
            <Button
              title={completing ? 'Saving...' : 'Mark as Complete ✓'}
              onPress={handleComplete}
              loading={completing}
            />
          )}
        </View>

        <Text style={{ color: Colors.textMuted, fontSize: 11, textAlign: 'center', marginTop: 20, lineHeight: 16 }}>
          ⚠️ Trading Forex involves significant risk. Educational content only.
        </Text>
      </ScrollView>
    </View>
  );
}
