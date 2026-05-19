import React from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../lib/colors';
import { useSignals } from '../../hooks/useData';
import { useProfile } from '../../hooks/useData';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { GradientHero } from '../../components/ui/GradientHero';

export default function SignalsScreen() {
  const router = useRouter();
  const { signals, loading } = useSignals();
  const { profile } = useProfile();

  if (loading) {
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
          Live Signals
        </Text>
        <Text style={{ color: Colors.textPrimary, fontSize: 26, fontWeight: '800', letterSpacing: -0.5, marginTop: 4 }}>
          Trading Signals 📡
        </Text>
        <Text style={{ color: Colors.textSecondary, fontSize: 13, marginTop: 6 }}>
          Educational trade setups for learning purposes only
        </Text>
      </GradientHero>

      <View style={{ padding: 20, gap: 12 }}>
        {/* Warning */}
        <Card style={{ borderLeftWidth: 3, borderLeftColor: Colors.warning }}>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
            <Text style={{ fontSize: 18 }}>⚠️</Text>
            <Text style={{ color: Colors.textSecondary, fontSize: 13, flex: 1, lineHeight: 19 }}>
              These signals are for educational purposes only. Always apply proper risk management and never risk more than you can afford to lose.
            </Text>
          </View>
        </Card>

        {signals.length === 0 && (
          <View style={{ alignItems: 'center', paddingVertical: 60 }}>
            <Text style={{ fontSize: 48, marginBottom: 12 }}>📡</Text>
            <Text style={{ color: Colors.textSecondary, fontSize: 15, textAlign: 'center' }}>
              No signals available right now.{'\n'}Check back soon!
            </Text>
          </View>
        )}

        {signals.map((signal) => {
          const isLocked = signal.is_premium && !profile?.is_premium;
          const isBuy = signal.direction === 'BUY';

          return (
            <Card key={signal.id} style={{ gap: 14, opacity: isLocked ? 0.85 : 1 }}>
              {/* Header row */}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Text style={{ color: Colors.textPrimary, fontSize: 18, fontWeight: '800' }}>
                    {signal.pair}
                  </Text>
                  {signal.is_premium && <Badge label="Pro" variant="accent" size="sm" />}
                </View>
                <Badge
                  label={signal.direction}
                  variant={isBuy ? 'success' : 'destructive'}
                />
              </View>

              {isLocked ? (
                <View style={{ alignItems: 'center', paddingVertical: 8, gap: 10 }}>
                  <Text style={{ fontSize: 32 }}>🔒</Text>
                  <Text style={{ color: Colors.textSecondary, fontSize: 13, textAlign: 'center' }}>
                    Upgrade to Premium to view this signal
                  </Text>
                  <Button
                    title="Upgrade Now ✨"
                    onPress={() => router.push('/(app)/premium')}
                    variant="accent"
                    size="sm"
                    fullWidth={false}
                  />
                </View>
              ) : (
                <>
                  {/* Price levels */}
                  <View
                    style={{
                      flexDirection: 'row',
                      backgroundColor: Colors.background,
                      borderRadius: 12,
                      overflow: 'hidden',
                      borderWidth: 1,
                      borderColor: Colors.border,
                    }}
                  >
                    {[
                      { label: 'Entry', value: signal.entry_price, color: Colors.primary },
                      { label: 'Take Profit', value: signal.take_profit, color: Colors.success },
                      { label: 'Stop Loss', value: signal.stop_loss, color: Colors.destructive },
                    ].map((item, idx) => (
                      <View
                        key={item.label}
                        style={{
                          flex: 1,
                          alignItems: 'center',
                          padding: 10,
                          borderRightWidth: idx < 2 ? 1 : 0,
                          borderRightColor: Colors.border,
                        }}
                      >
                        <Text style={{ color: Colors.textMuted, fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                          {item.label}
                        </Text>
                        <Text style={{ color: item.color, fontSize: 14, fontWeight: '800', marginTop: 4 }}>
                          {item.value.toFixed(5)}
                        </Text>
                      </View>
                    ))}
                  </View>

                  {/* Notes */}
                  {signal.notes && (
                    <Text style={{ color: Colors.textSecondary, fontSize: 13, lineHeight: 18 }}>
                      {signal.notes}
                    </Text>
                  )}

                  <Text style={{ color: Colors.textMuted, fontSize: 11 }}>
                    {new Date(signal.created_at).toLocaleDateString('en-US', {
                      weekday: 'short', month: 'short', day: 'numeric',
                    })}
                  </Text>
                </>
              )}
            </Card>
          );
        })}
      </View>
    </ScrollView>
  );
}
