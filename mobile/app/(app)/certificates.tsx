import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../lib/colors';
import { useModules, useLessons, useProgress, useProfile } from '../../hooks/useData';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { GradientHero } from '../../components/ui/GradientHero';

export default function CertificatesScreen() {
  const router = useRouter();
  const { modules, loading: modulesLoading } = useModules();
  const { lessons } = useLessons();
  const { completedIds } = useProgress();
  const { profile } = useProfile();

  if (modulesLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: Colors.background }} showsVerticalScrollIndicator={false}>
      <GradientHero>
        <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 12 }}>
          <Text style={{ color: Colors.primaryLight, fontSize: 14, fontWeight: '600' }}>← Back</Text>
        </TouchableOpacity>
        <Text style={{ color: Colors.textPrimary, fontSize: 26, fontWeight: '800', letterSpacing: -0.5 }}>
          My Certificates 🏆
        </Text>
        <Text style={{ color: Colors.textSecondary, fontSize: 13, marginTop: 6 }}>
          Complete all lessons in a module to earn a certificate
        </Text>
      </GradientHero>

      <View style={{ padding: 20, gap: 12 }}>
        {modules.map((mod, i) => {
          const modLessons = lessons.filter((l) => l.module_id === mod.id);
          const completed = modLessons.filter((l) => completedIds.has(l.id)).length;
          const isEarned = modLessons.length > 0 && completed === modLessons.length;
          const color = Colors.moduleColors[i % Colors.moduleColors.length];

          return (
            <Card
              key={mod.id}
              style={{
                borderColor: isEarned ? Colors.accent + '60' : Colors.border,
                borderWidth: isEarned ? 2 : 1,
                opacity: isEarned ? 1 : 0.7,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <View
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 26,
                    backgroundColor: isEarned ? Colors.accent + '25' : Colors.surface,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderWidth: 2,
                    borderColor: isEarned ? Colors.accent : Colors.borderAlt,
                  }}
                >
                  <Text style={{ fontSize: 22 }}>{isEarned ? '🏆' : '🔒'}</Text>
                </View>

                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ color: Colors.textPrimary, fontSize: 15, fontWeight: '700' }}>
                    {mod.title}
                  </Text>
                  {isEarned ? (
                    <Badge label="Certificate Earned ✨" variant="accent" size="sm" />
                  ) : (
                    <Text style={{ color: Colors.textMuted, fontSize: 12 }}>
                      {completed}/{modLessons.length} lessons completed
                    </Text>
                  )}
                </View>

                <Text style={{ fontSize: 18, color: isEarned ? Colors.accent : Colors.textMuted }}>
                  {isEarned ? '🎖️' : '›'}
                </Text>
              </View>
            </Card>
          );
        })}
      </View>
    </ScrollView>
  );
}
