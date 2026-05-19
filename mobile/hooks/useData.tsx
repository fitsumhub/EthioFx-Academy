import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';

export interface Profile {
  id: string;
  display_name: string | null;
  email: string | null;
  xp: number;
  level: number;
  is_premium: boolean;
  role: string;
  last_active_date: string | null;
  streak_days: number;
  premium_until: string | null;
}

export function useProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setProfile(null); setLoading(false); return; }
    supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        setProfile(data);
        setLoading(false);
      });
  }, [user]);

  return { profile, loading, refetch: () => setLoading(true) };
}

export interface Module {
  id: string;
  title: string;
  title_am: string | null;
  description: string | null;
  description_am: string | null;
  order_index: number;
  is_premium: boolean;
  color: string | null;
  icon: string | null;
}

export function useModules() {
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('modules')
      .select('*')
      .order('order_index')
      .then(({ data }) => {
        setModules(data ?? []);
        setLoading(false);
      });
  }, []);

  return { modules, loading };
}

export interface Lesson {
  id: string;
  module_id: string;
  title: string;
  title_am: string | null;
  content: string;
  content_am: string | null;
  duration_min: number;
  xp_reward: number;
  is_premium: boolean;
  order_index: number;
  tips: string[] | null;
  warnings: string[] | null;
}

export function useLessons(moduleId?: string) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let query = supabase.from('lessons').select('*').order('order_index');
    if (moduleId) query = query.eq('module_id', moduleId);
    query.then(({ data }) => {
      setLessons(data ?? []);
      setLoading(false);
    });
  }, [moduleId]);

  return { lessons, loading };
}

export function useProgress() {
  const { user } = useAuth();
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const fetch = () => {
    if (!user) { setLoading(false); return; }
    supabase
      .from('lesson_progress')
      .select('lesson_id')
      .eq('user_id', user.id)
      .then(({ data }) => {
        setCompletedIds(new Set((data ?? []).map((r: any) => r.lesson_id)));
        setLoading(false);
      });
  };

  useEffect(fetch, [user]);

  const markComplete = async (lessonId: string, xpReward: number) => {
    if (!user || completedIds.has(lessonId)) return;
    await supabase.from('lesson_progress').insert({ lesson_id: lessonId, user_id: user.id });
    await supabase
      .from('profiles')
      .update({ xp: (await supabase.from('profiles').select('xp').eq('id', user.id).single()).data?.xp + xpReward })
      .eq('id', user.id);
    setCompletedIds(prev => new Set([...prev, lessonId]));
  };

  return { completedIds, loading, markComplete, refetch: fetch };
}

export interface Signal {
  id: string;
  pair: string;
  direction: 'BUY' | 'SELL';
  entry_price: number;
  take_profit: number;
  stop_loss: number;
  notes: string | null;
  is_premium: boolean;
  created_at: string;
}

export function useSignals() {
  const [signals, setSignals] = useState<Signal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('signals')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setSignals((data ?? []) as Signal[]);
        setLoading(false);
      });
  }, []);

  return { signals, loading };
}

export interface LibraryResource {
  id: string;
  title: string;
  title_am: string | null;
  description: string | null;
  type: 'pdf' | 'video' | 'note';
  file_url: string | null;
  thumbnail_url: string | null;
  is_premium: boolean;
  created_at: string;
}

export function useLibrary(type?: string) {
  const [resources, setResources] = useState<LibraryResource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let query = supabase.from('library_resources').select('*').order('created_at', { ascending: false });
    if (type) query = query.eq('type', type);
    query.then(({ data }) => {
      setResources((data ?? []) as LibraryResource[]);
      setLoading(false);
    });
  }, [type]);

  return { resources, loading };
}
