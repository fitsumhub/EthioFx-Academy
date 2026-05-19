import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../lib/colors';
import { useAuth } from '../../hooks/useAuth';
import { useProfile } from '../../hooks/useData';
import { supabase } from '../../lib/supabase';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

const PLANS = [
  {
    id: 'monthly',
    label: 'Monthly',
    price: '499 ETB',
    period: '/month',
    features: ['All premium lessons', 'Live signals', 'Certificates', 'Priority support'],
  },
  {
    id: 'yearly',
    label: 'Yearly',
    price: '3,999 ETB',
    period: '/year',
    savings: 'Save 33%',
    features: ['All monthly features', '2 free months', 'Exclusive webinars', 'VIP community access'],
  },
];

const PAYMENT_METHODS = [
  { id: 'cbe', label: 'CBE Birr', icon: '🏦', detail: 'Account: 1000123456789, Name: EthioForex Academy' },
  { id: 'telebirr', label: 'TeleBirr', icon: '📱', detail: 'Phone: 0911234567, Name: EthioForex Academy' },
  { id: 'chapa', label: 'Chapa', icon: '💳', detail: 'Use Chapa checkout link sent to your email' },
];

export default function PremiumScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { profile } = useProfile();
  const [plan, setPlan] = useState('monthly');
  const [method, setMethod] = useState('cbe');
  const [txnRef, setTxnRef] = useState('');
  const [loading, setLoading] = useState(false);

  if (profile?.is_premium) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background }}>
        <LinearGradient
          colors={['#0F172A', '#1a2744', '#0F172A']}
          style={{ paddingTop: 56, paddingHorizontal: 20, paddingBottom: 40, alignItems: 'center', flex: 1 }}
        >
          <TouchableOpacity onPress={() => router.back()} style={{ alignSelf: 'flex-start', marginBottom: 24 }}>
            <Text style={{ color: Colors.primaryLight, fontSize: 14, fontWeight: '600' }}>← Back</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: 72, marginBottom: 16 }}>👑</Text>
          <Text style={{ color: Colors.textPrimary, fontSize: 26, fontWeight: '800', textAlign: 'center' }}>
            You're Premium!
          </Text>
          <Text style={{ color: Colors.textSecondary, fontSize: 14, textAlign: 'center', marginTop: 10, lineHeight: 22 }}>
            You have full access to all lessons, signals, certificates, and exclusive content.
          </Text>
          {profile.premium_until && (
            <Badge
              label={`Valid until ${new Date(profile.premium_until).toLocaleDateString()}`}
              variant="accent"
              style={{ marginTop: 16 }}
            />
          )}
          <Button
            title="Continue Learning"
            onPress={() => router.push('/(app)/learn')}
            style={{ marginTop: 32, minWidth: 220 }}
          />
        </LinearGradient>
      </View>
    );
  }

  const handleSubmit = async () => {
    if (!txnRef.trim()) {
      Alert.alert('Missing Info', 'Please enter your transaction reference number.');
      return;
    }
    setLoading(true);
    const { error } = await supabase.from('payment_requests').insert({
      user_id: user!.id,
      plan,
      method,
      txn_ref: txnRef.trim(),
      status: 'pending',
    });
    setLoading(false);
    if (error) {
      Alert.alert('Error', 'Failed to submit payment. Please try again.');
    } else {
      Alert.alert(
        'Payment Submitted ✅',
        'Your payment request has been submitted. We will review and activate your premium access within 24 hours.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    }
  };

  const selectedMethod = PAYMENT_METHODS.find((m) => m.id === method);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: Colors.background }} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['#0F172A', '#1a2744', '#0F172A']}
        style={{ paddingTop: 56, paddingHorizontal: 20, paddingBottom: 28 }}
      >
        <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 16 }}>
          <Text style={{ color: Colors.primaryLight, fontSize: 14, fontWeight: '600' }}>← Back</Text>
        </TouchableOpacity>
        <Badge label="👑 Premium" variant="accent" style={{ marginBottom: 10 }} />
        <Text style={{ color: Colors.textPrimary, fontSize: 26, fontWeight: '800', letterSpacing: -0.5 }}>
          Unlock Full Access
        </Text>
        <Text style={{ color: Colors.textSecondary, fontSize: 14, marginTop: 6, lineHeight: 20 }}>
          Get unlimited access to all lessons, live signals, certificates and more
        </Text>

        {/* Features */}
        <View style={{ marginTop: 16, gap: 8 }}>
          {['📚 All premium lessons & modules', '📡 Live trading signals', '🏆 Completion certificates', '🎬 Full video library', '📕 All eBooks & notes'].map((f) => (
            <View key={f} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={{ color: Colors.success, fontSize: 14 }}>✓</Text>
              <Text style={{ color: Colors.textSecondary, fontSize: 14 }}>{f}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      <View style={{ padding: 20, gap: 20 }}>
        {/* Plans */}
        <View>
          <Text style={{ color: Colors.textPrimary, fontSize: 16, fontWeight: '700', marginBottom: 10 }}>Choose Plan</Text>
          <View style={{ gap: 10 }}>
            {PLANS.map((p) => (
              <TouchableOpacity
                key={p.id}
                onPress={() => setPlan(p.id)}
                activeOpacity={0.85}
              >
                <View
                  style={{
                    borderRadius: 16,
                    borderWidth: 2,
                    borderColor: plan === p.id ? Colors.primary : Colors.border,
                    backgroundColor: plan === p.id ? Colors.primary + '15' : Colors.card,
                    padding: 16,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={{ color: Colors.textPrimary, fontSize: 16, fontWeight: '700' }}>{p.label}</Text>
                      {p.savings && <Badge label={p.savings} variant="success" size="sm" />}
                    </View>
                    <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}>
                      {p.features.slice(0, 2).map((f) => (
                        <Text key={f} style={{ color: Colors.textMuted, fontSize: 11 }}>✓ {f}</Text>
                      ))}
                    </View>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{ color: Colors.textPrimary, fontSize: 20, fontWeight: '800' }}>{p.price}</Text>
                    <Text style={{ color: Colors.textMuted, fontSize: 11 }}>{p.period}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Payment method */}
        <View>
          <Text style={{ color: Colors.textPrimary, fontSize: 16, fontWeight: '700', marginBottom: 10 }}>Payment Method</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {PAYMENT_METHODS.map((m) => (
              <TouchableOpacity
                key={m.id}
                onPress={() => setMethod(m.id)}
                activeOpacity={0.85}
                style={{ flex: 1 }}
              >
                <View
                  style={{
                    borderRadius: 12,
                    borderWidth: 2,
                    borderColor: method === m.id ? Colors.primary : Colors.border,
                    backgroundColor: method === m.id ? Colors.primary + '15' : Colors.card,
                    padding: 12,
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Text style={{ fontSize: 22 }}>{m.icon}</Text>
                  <Text style={{ color: method === m.id ? Colors.primaryLight : Colors.textSecondary, fontSize: 11, fontWeight: '700' }}>
                    {m.label}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Payment details */}
        {selectedMethod && (
          <Card style={{ borderLeftWidth: 3, borderLeftColor: Colors.primary }}>
            <Text style={{ color: Colors.textSecondary, fontSize: 13, lineHeight: 19 }}>
              <Text style={{ fontWeight: '700', color: Colors.textPrimary }}>Payment Details:{'\n'}</Text>
              {selectedMethod.detail}
            </Text>
            <Text style={{ color: Colors.textMuted, fontSize: 11, marginTop: 8 }}>
              Send payment then enter the transaction reference below
            </Text>
          </Card>
        )}

        {/* Txn ref */}
        <View style={{ gap: 6 }}>
          <Text style={{ color: Colors.textSecondary, fontSize: 13, fontWeight: '600' }}>Transaction Reference Number</Text>
          <View
            style={{
              backgroundColor: Colors.card,
              borderRadius: 12,
              borderWidth: 1.5,
              borderColor: Colors.border,
              paddingHorizontal: 14,
              height: 50,
              justifyContent: 'center',
            }}
          >
            <TextInput
              value={txnRef}
              onChangeText={setTxnRef}
              placeholder="e.g. FT123456789"
              placeholderTextColor={Colors.textMuted}
              style={{ color: Colors.textPrimary, fontSize: 15 }}
            />
          </View>
        </View>

        <Button
          title="Submit Payment Request"
          onPress={handleSubmit}
          loading={loading}
        />

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <Text style={{ fontSize: 14 }}>🛡️</Text>
          <Text style={{ color: Colors.textMuted, fontSize: 12 }}>Reviewed and activated within 24 hours</Text>
        </View>
      </View>
    </ScrollView>
  );
}
