import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../lib/colors';
import { useLibrary } from '../../hooks/useData';
import { useProfile } from '../../hooks/useData';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { GradientHero } from '../../components/ui/GradientHero';

type Tab = 'pdf' | 'video' | 'note';

const TABS: { key: Tab; label: string; icon: string }[] = [
  { key: 'pdf', label: 'eBooks', icon: '📕' },
  { key: 'video', label: 'Videos', icon: '🎬' },
  { key: 'note', label: 'Notes', icon: '📝' },
];

export default function LibraryScreen() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('pdf');
  const [search, setSearch] = useState('');
  const { resources, loading } = useLibrary(tab);
  const { profile } = useProfile();

  const filtered = resources.filter(
    (r) =>
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      (r.description ?? '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: Colors.background }} showsVerticalScrollIndicator={false}>
      <GradientHero>
        <Text style={{ color: Colors.textSecondary, fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 }}>
          Resource Library
        </Text>
        <Text style={{ color: Colors.textPrimary, fontSize: 26, fontWeight: '800', letterSpacing: -0.5, marginTop: 4 }}>
          Learning Library 🗂️
        </Text>
        <Text style={{ color: Colors.textSecondary, fontSize: 13, marginTop: 6 }}>
          eBooks, videos, and notes for every level
        </Text>
      </GradientHero>

      <View style={{ padding: 20, gap: 16 }}>
        {/* Search */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: Colors.card,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: Colors.border,
            paddingHorizontal: 14,
            height: 46,
            gap: 10,
          }}
        >
          <Text style={{ fontSize: 16 }}>🔍</Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search resources..."
            placeholderTextColor={Colors.textMuted}
            style={{ flex: 1, color: Colors.textPrimary, fontSize: 14 }}
          />
        </View>

        {/* Tabs */}
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: Colors.card,
            borderRadius: 12,
            padding: 4,
            gap: 4,
            borderWidth: 1,
            borderColor: Colors.border,
          }}
        >
          {TABS.map((t) => (
            <TouchableOpacity
              key={t.key}
              onPress={() => setTab(t.key)}
              style={{
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                paddingVertical: 8,
                borderRadius: 10,
                backgroundColor: tab === t.key ? Colors.primary : 'transparent',
              }}
              activeOpacity={0.8}
            >
              <Text style={{ fontSize: 14 }}>{t.icon}</Text>
              <Text
                style={{
                  color: tab === t.key ? '#fff' : Colors.textMuted,
                  fontSize: 13,
                  fontWeight: '700',
                }}
              >
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Content */}
        {loading ? (
          <ActivityIndicator color={Colors.primary} style={{ paddingVertical: 40 }} />
        ) : filtered.length === 0 ? (
          <View style={{ alignItems: 'center', paddingVertical: 60 }}>
            <Text style={{ fontSize: 48, marginBottom: 12 }}>
              {TABS.find((t) => t.key === tab)?.icon}
            </Text>
            <Text style={{ color: Colors.textSecondary, fontSize: 15, textAlign: 'center' }}>
              No {tab}s available yet.{'\n'}Check back soon!
            </Text>
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            {filtered.map((res) => {
              const isLocked = res.is_premium && !profile?.is_premium;

              return (
                <Card key={res.id}>
                  <View style={{ flexDirection: 'row', gap: 14, alignItems: 'flex-start' }}>
                    {/* Thumbnail or placeholder */}
                    <View
                      style={{
                        width: 56,
                        height: 72,
                        borderRadius: 8,
                        backgroundColor: Colors.surface,
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderWidth: 1,
                        borderColor: Colors.border,
                      }}
                    >
                      <Text style={{ fontSize: 24 }}>
                        {tab === 'pdf' ? '📕' : tab === 'video' ? '🎬' : '📝'}
                      </Text>
                    </View>

                    <View style={{ flex: 1, gap: 6 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Text
                          style={{ color: Colors.textPrimary, fontSize: 14, fontWeight: '700', flex: 1 }}
                          numberOfLines={2}
                        >
                          {res.title}
                        </Text>
                        {res.is_premium && <Badge label="Pro" variant="accent" size="sm" style={{ marginLeft: 8 }} />}
                      </View>

                      {res.description && (
                        <Text style={{ color: Colors.textSecondary, fontSize: 12, lineHeight: 17 }} numberOfLines={2}>
                          {res.description}
                        </Text>
                      )}

                      {isLocked ? (
                        <Button
                          title="Unlock Premium ✨"
                          onPress={() => router.push('/(app)/premium')}
                          variant="accent"
                          size="sm"
                          fullWidth={false}
                          style={{ marginTop: 4 }}
                        />
                      ) : res.file_url ? (
                        <Button
                          title={tab === 'pdf' ? 'Open eBook' : tab === 'video' ? 'Watch Video' : 'Read Note'}
                          onPress={() => Linking.openURL(res.file_url!)}
                          variant="outline"
                          size="sm"
                          fullWidth={false}
                          style={{ marginTop: 4 }}
                        />
                      ) : null}
                    </View>
                  </View>
                </Card>
              );
            })}
          </View>
        )}
      </View>
    </ScrollView>
  );
}
