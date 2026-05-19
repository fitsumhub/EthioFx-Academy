import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const SUPABASE_URL = 'https://veadwisqsvxablavodoh.supabase.co';
const SUPABASE_ANON_KEY =
  'sb_publishable_quUmqsLLX7o7rooxs5g7JA_mhQCJJc9';

/** expo-secure-store is native-only; web has no SecureStore native module. */
const webAuthStorage = {
  getItem: (key: string) =>
    Promise.resolve(
      typeof globalThis !== 'undefined' &&
      'localStorage' in globalThis &&
      globalThis.localStorage != null
        ? globalThis.localStorage.getItem(key)
        : null
    ),
  setItem: (key: string, value: string) => {
    if (
      typeof globalThis !== 'undefined' &&
      'localStorage' in globalThis &&
      globalThis.localStorage != null
    ) {
      globalThis.localStorage.setItem(key, value);
    }
    return Promise.resolve();
  },
  removeItem: (key: string) => {
    if (
      typeof globalThis !== 'undefined' &&
      'localStorage' in globalThis &&
      globalThis.localStorage != null
    ) {
      globalThis.localStorage.removeItem(key);
    }
    return Promise.resolve();
  },
};

const nativeAuthStorage = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

const authStorage =
  Platform.OS === 'web' ? webAuthStorage : nativeAuthStorage;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: authStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
