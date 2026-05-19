import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../lib/colors';
import { Card } from '../../components/ui/Card';

interface SettingRowProps {
  icon: string;
  label: string;
  subtitle?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  showChevron?: boolean;
}

function SettingRow({ icon, label, subtitle, onPress, rightElement, showChevron = true }: SettingRowProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingVertical: 14,
        paddingHorizontal: 16,
      }}
    >
      <View
        style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          backgroundColor: Colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ fontSize: 18 }}>{icon}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: Colors.textPrimary, fontSize: 15, fontWeight: '600' }}>{label}</Text>
        {subtitle && (
          <Text style={{ color: Colors.textMuted, fontSize: 12, marginTop: 1 }}>{subtitle}</Text>
        )}
      </View>
      {rightElement ?? (showChevron && onPress && (
        <Text style={{ color: Colors.textMuted, fontSize: 18 }}>›</Text>
      ))}
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const router = useRouter();

  const SETTING_GROUPS = [
    {
      title: 'Preferences',
      rows: [
        {
          icon: '🌙',
          label: 'Dark Mode',
          subtitle: 'App uses dark mode',
          rightElement: <Switch value={true} disabled thumbColor={Colors.primary} trackColor={{ true: Colors.primary + '60', false: Colors.surface }} />,
        },
        {
          icon: '🔔',
          label: 'Notifications',
          subtitle: 'Daily reminders & updates',
          rightElement: <Switch value={false} thumbColor={Colors.textMuted} trackColor={{ true: Colors.primary + '60', false: Colors.surface }} onValueChange={() => Alert.alert('Coming Soon', 'Notifications will be available in a future update.')} />,
        },
      ],
    },
    {
      title: 'Account',
      rows: [
        {
          icon: '🔒',
          label: 'Change Password',
          subtitle: 'Update your account password',
          onPress: () => Alert.alert('Change Password', 'A password reset link will be sent to your email.'),
        },
        {
          icon: '📋',
          label: 'Terms of Service',
          onPress: () => Alert.alert('Terms of Service', 'Please visit our website for full terms.'),
        },
        {
          icon: '🔏',
          label: 'Privacy Policy',
          onPress: () => Alert.alert('Privacy Policy', 'Please visit our website for our privacy policy.'),
        },
      ],
    },
    {
      title: 'Support',
      rows: [
        {
          icon: '💬',
          label: 'Contact Support',
          subtitle: 'Get help from our team',
          onPress: () => Alert.alert('Contact Support', 'Email us at support@ethioforexacademy.com'),
        },
        {
          icon: 'ℹ️',
          label: 'App Version',
          subtitle: 'v1.0.0',
          showChevron: false,
        },
      ],
    },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: Colors.background }} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View
        style={{
          paddingTop: 56,
          paddingBottom: 16,
          paddingHorizontal: 20,
          backgroundColor: Colors.card,
          borderBottomWidth: 1,
          borderBottomColor: Colors.border,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: Colors.primaryLight, fontSize: 14, fontWeight: '600' }}>← Back</Text>
        </TouchableOpacity>
        <Text style={{ color: Colors.textPrimary, fontSize: 20, fontWeight: '800' }}>Settings</Text>
      </View>

      <View style={{ padding: 20, gap: 20 }}>
        {SETTING_GROUPS.map((group) => (
          <View key={group.title}>
            <Text style={{ color: Colors.textMuted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>
              {group.title}
            </Text>
            <Card style={{ padding: 0, overflow: 'hidden' }}>
              {group.rows.map((row, idx) => (
                <View key={row.label}>
                  <SettingRow
                    icon={row.icon}
                    label={row.label}
                    subtitle={row.subtitle}
                    onPress={row.onPress}
                    rightElement={row.rightElement}
                    showChevron={row.showChevron ?? true}
                  />
                  {idx < group.rows.length - 1 && (
                    <View style={{ height: 1, backgroundColor: Colors.border, marginLeft: 68 }} />
                  )}
                </View>
              ))}
            </Card>
          </View>
        ))}

        <Text style={{ color: Colors.textMuted, fontSize: 11, textAlign: 'center', lineHeight: 16, paddingBottom: 8 }}>
          ⚠️ Trading Forex involves significant risk.{'\n'}This app is for educational purposes only.
        </Text>
      </View>
    </ScrollView>
  );
}
