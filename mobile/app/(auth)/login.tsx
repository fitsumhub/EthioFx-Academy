import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { DEMO_EMAIL, DEMO_PASSWORD } from '../../lib/demo-credentials';
import { Colors } from '../../lib/colors';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password.');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) Alert.alert('Login Failed', error.message);
    else router.replace('/(app)');
  };

  const fillDemoCredentials = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
  };

  return (
    <LinearGradient
      colors={['#0F172A', '#0d1f36', '#0F172A']}
      style={{ flex: 1 }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, padding: 24, justifyContent: 'center' }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo / Brand */}
          <View style={{ alignItems: 'center', marginBottom: 40 }}>
            <LinearGradient
              colors={Colors.gradientPrimary}
              style={{
                width: 72,
                height: 72,
                borderRadius: 20,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
                shadowColor: Colors.primary,
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.5,
                shadowRadius: 16,
                elevation: 12,
              }}
            >
              <Text style={{ fontSize: 36 }}>📈</Text>
            </LinearGradient>
            <Text style={{ color: Colors.textPrimary, fontSize: 28, fontWeight: '800', letterSpacing: -0.5 }}>
              EthioForex Academy
            </Text>
            <Text style={{ color: Colors.textSecondary, fontSize: 14, marginTop: 4, textAlign: 'center' }}>
              Master Forex trading — sign in to continue
            </Text>
          </View>

          {/* Card */}
          <View
            style={{
              backgroundColor: Colors.card,
              borderRadius: 20,
              padding: 24,
              borderWidth: 1,
              borderColor: Colors.border,
              gap: 16,
            }}
          >
            <Text style={{ color: Colors.textPrimary, fontSize: 20, fontWeight: '700', marginBottom: 4 }}>
              Welcome back
            </Text>
            <TouchableOpacity onPress={fillDemoCredentials} activeOpacity={0.7} style={{ marginBottom: 8 }}>
              <Text style={{ color: Colors.accent, fontSize: 12, fontWeight: '600' }}>
                Use demo: {DEMO_EMAIL} · tap to fill fields
              </Text>
            </TouchableOpacity>

            <Input
              label="Email address"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Input
              label="Password"
              placeholder="Your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <Button
              title="Sign In"
              onPress={handleLogin}
              loading={loading}
              style={{ marginTop: 4 }}
            />

            {/* Divider */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 4 }}>
              <View style={{ flex: 1, height: 1, backgroundColor: Colors.border }} />
              <Text style={{ color: Colors.textMuted, fontSize: 12 }}>or</Text>
              <View style={{ flex: 1, height: 1, backgroundColor: Colors.border }} />
            </View>

            <Button
              title="Continue with Google"
              onPress={() => Alert.alert('OAuth', 'Google sign-in not available in mobile build yet.')}
              variant="outline"
              icon={<Text style={{ fontSize: 16 }}>🌐</Text>}
            />
          </View>

          {/* Footer */}
          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 24, gap: 4 }}>
            <Text style={{ color: Colors.textSecondary, fontSize: 14 }}>Don't have an account?</Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/signup')}>
              <Text style={{ color: Colors.primaryLight, fontSize: 14, fontWeight: '700' }}>Sign up</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}
