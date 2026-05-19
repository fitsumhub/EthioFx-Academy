import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../lib/colors';
import { useAuth } from '../../hooks/useAuth';
import { useProfile, useProgress, useModules } from '../../hooks/useData';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { StatTile } from '../../components/ui/GradientHero';

export default function ProfileScreen() {
  const router = useRouter();
  const { signOut, user } = useAuth();
  const { profile } = useProfile();
  const { completedIds } = useProgress();
  const { modules } = useModules();

  const initials = (profile?.display_name ?? user?.email ?? 'U')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: signOut },
    ]);
  };

  const NAV_ROWS = [
    { icon: '🏆', label: 'My Certificates', onPress: () => router.push('/(app)/certificates') },
    { icon: '✨', label: 'Premium Plan', onPress: () => router.push('/(app)/premium') },
    { icon: '⚙️', label: 'Settings', onPress: () => router.push('/(app)/settings') },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: Colors.background }} showsVerticalScrollIndicator={false}>
      {/* Hero */}
      <LinearGradient
        colors={['#0F172A', '#1a2744', '#0F172A']}
        style={{ paddingTop: 56, paddingBottom: 28, paddingHorizontal: 20, alignItems: 'center' }}
      >
        {/* Avatar */}
        <LinearGradient
          colors={Colors.gradientAccent}
          style={{
            width: 84,
            height: 84,
            borderRadius: 42,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 14,
            shadowColor: Colors.accent,
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.4,
            shadowRadius: 14,
            elevation: 10,
          }}
        >
          <Text style={{ color: Colors.textInverse, fontSize: 30, fontWeight: '800' }}>{initials}</Text>
        </LinearGradient>

        <Text style={{ color: Colors.textPrimary, fontSize: 22, fontWeight: '800' }}>
          {profile?.display_name ?? 'Trader'}
        </Text>
        <Text style={{ color: Colors.textSecondary, fontSize: 13, marginTop: 3 }}>
          {user?.email}
        </Text>

        {profile?.is_premium && (
          <Badge label="✨ Premium Member" variant="accent" style={{ marginTop: 10 }} />
        )}
      </LinearGradient>

      <View style={{ padding: 20, gap: 20 }}>
        {/* Stats */}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <StatTile label="Level" value={profile?.level ?? 1} icon="🎖️" color={Colors.primary} />
          <StatTile label="Day Streak" value={`${profile?.streak_days ?? 0}🔥`} color={Colors.accent} />
          <StatTile label="Completed" value={completedIds.size} icon="✅" color={Colors.success} />
        </View>

        {/* Upgrade banner */}
        {!profile?.is_premium && (
          <TouchableOpacity onPress={() => router.push('/(app)/premium')} activeOpacity={0.9}>
            <LinearGradient
              colors={Colors.gradientPrimary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                borderRadius: 16,
                padding: 18,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                shadowColor: Colors.primary,
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.3,
                shadowRadius: 12,
                elevation: 8,
              }}
            >
              <View>
                <Text style={{ color: '#fff', fontSize: 16, fontWeight: '800' }}>
                  Upgrade to Premium ✨
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 12, marginTop: 3 }}>
                  Unlock all lessons, signals & certificates
                </Text>
              </View>
              <Text style={{ color: '#fff', fontSize: 20 }}>→</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}

        {/* Navigation rows */}
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          {NAV_ROWS.map((row, i) => (
            <TouchableOpacity
              key={row.label}
              onPress={row.onPress}
              activeOpacity={0.8}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 14,
                padding: 16,
                borderBottomWidth: i < NAV_ROWS.length - 1 ? 1 : 0,
                borderBottomColor: Colors.border,
              }}
            >
              <Text style={{ fontSize: 20 }}>{row.icon}</Text>
              <Text style={{ color: Colors.textPrimary, fontSize: 15, fontWeight: '600', flex: 1 }}>
                {row.label}
              </Text>
              <Text style={{ color: Colors.textMuted, fontSize: 16 }}>›</Text>
            </TouchableOpacity>
          ))}
        </Card>

        <Button
          title="Sign Out"
          onPress={handleSignOut}
          variant="outline"
          style={{ borderColor: Colors.destructive + '60' }}
          textStyle={{ color: Colors.destructive }}
        />

        <Text style={{ color: Colors.textMuted, fontSize: 11, textAlign: 'center', lineHeight: 16, paddingBottom: 8 }}>
          EthioForex Academy · v1.0.0{'\n'}
          Trading Forex involves significant risk of loss.
        </Text>
      </View>
    </ScrollView>
  );
}
