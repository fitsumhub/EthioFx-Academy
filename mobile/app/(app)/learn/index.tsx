import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../../lib/colors';
import { useModules, useLessons, useProgress } from '../../../hooks/useData';
import { useProfile } from '../../../hooks/useData';
import { Card } from '../../../components/ui/Card';
import { Progress } from '../../../components/ui/Progress';
import { Badge } from '../../../components/ui/Badge';
import { GradientHero } from '../../../components/ui/GradientHero';

export default function LearnScreen() {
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
        <Text style={{ color: Colors.textSecondary, fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 }}>
          Curriculum
        </Text>
        <Text style={{ color: Colors.textPrimary, fontSize: 26, fontWeight: '800', letterSpacing: -0.5, marginTop: 4 }}>
          Forex Learning Path
        </Text>
        <Text style={{ color: Colors.textSecondary, fontSize: 14, marginTop: 6, lineHeight: 20 }}>
          Master trading from fundamentals to advanced strategies
        </Text>
      </GradientHero>

      <View style={{ padding: 20, gap: 12 }}>
        {modules.map((mod, i) => {
          const modLessons = lessons.filter((l) => l.module_id === mod.id);
          const completed = modLessons.filter((l) => completedIds.has(l.id)).length;
          const percent = modLessons.length > 0 ? (completed / modLessons.length) * 100 : 0;
          const color = Colors.moduleColors[i % Colors.moduleColors.length];
          const isLocked = mod.is_premium && !profile?.is_premium;

          return (
            <TouchableOpacity
              key={mod.id}
              onPress={() => router.push(`/(app)/learn/${mod.id}`)}
              activeOpacity={0.85}
            >
              <Card style={{ opacity: isLocked ? 0.7 : 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 14 }}>
                  <View
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 14,
                      backgroundColor: color + '25',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderWidth: 1,
                      borderColor: color + '40',
                    }}
                  >
                    <Text style={{ fontSize: 24 }}>{mod.icon ?? '📖'}</Text>
                  </View>

                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                      <Text style={{ color: Colors.textMuted, fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                        Module {i + 1}
                      </Text>
                      <View style={{ flexDirection: 'row', gap: 6 }}>
                        {isLocked && <Badge label="🔒 Pro" variant="warning" size="sm" />}
                        {percent === 100 && <Badge label="✓ Done" variant="success" size="sm" />}
                      </View>
                    </View>

                    <Text style={{ color: Colors.textPrimary, fontSize: 15, fontWeight: '700', lineHeight: 21 }}>
                      {mod.title}
                    </Text>

                    {mod.description && (
                      <Text style={{ color: Colors.textSecondary, fontSize: 13, marginTop: 4, lineHeight: 18 }} numberOfLines={2}>
                        {mod.description}
                      </Text>
                    )}

                    <View style={{ marginTop: 10, gap: 6 }}>
                      <Progress value={percent} variant="primary" height={5} />
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ color: Colors.textMuted, fontSize: 11 }}>
                          {completed}/{modLessons.length} lessons completed
                        </Text>
                        <Text style={{ color: color, fontSize: 11, fontWeight: '600' }}>
                          {Math.round(percent)}%
                        </Text>
                      </View>
                    </View>
                  </View>

                  <Text style={{ color: Colors.textMuted, fontSize: 18, marginTop: 12 }}>›</Text>
                </View>
              </Card>
            </TouchableOpacity>
          );
        })}

        {modules.length === 0 && (
          <View style={{ alignItems: 'center', paddingVertical: 60 }}>
            <Text style={{ fontSize: 48, marginBottom: 12 }}>📚</Text>
            <Text style={{ color: Colors.textSecondary, fontSize: 15, textAlign: 'center' }}>
              No modules available yet.{'\n'}Check back soon!
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
