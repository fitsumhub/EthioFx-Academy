import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import {
  isDemoMode,
  DEMO_PROFILE,
  DEMO_MODULES,
  DEMO_LESSONS,
  DEMO_SIGNALS,
  DEMO_COMPLETED_LESSONS,
} from "@/lib/demo";
import type { Database } from "@/integrations/supabase/types";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Module = Database["public"]["Tables"]["modules"]["Row"];
export type Lesson = Database["public"]["Tables"]["lessons"]["Row"];
export type Signal = Database["public"]["Tables"]["signals"]["Row"];

export function useProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode()) {
      setProfile(DEMO_PROFILE as unknown as Profile);
      setLoading(false);
      return;
    }
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }
    let active = true;
    (async () => {
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
      if (active) {
        setProfile(data);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [user]);

  const refresh = async () => {
    if (isDemoMode() || !user) return;
    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
    setProfile(data);
  };

  return { profile, loading, refresh };
}

export function useModules() {
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode()) {
      setModules(DEMO_MODULES as unknown as Module[]);
      setLoading(false);
      return;
    }
    (async () => {
      const { data } = await supabase.from("modules").select("*").order("order_index");
      setModules(data ?? []);
      setLoading(false);
    })();
  }, []);

  return { modules, loading };
}

export function useLessonsByModule(moduleId?: string) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode()) {
      setLessons(DEMO_LESSONS.filter((l) => l.module_id === moduleId) as unknown as Lesson[]);
      setLoading(false);
      return;
    }
    if (!moduleId) return;
    (async () => {
      const { data } = await supabase
        .from("lessons")
        .select("*")
        .eq("module_id", moduleId)
        .order("order_index");
      setLessons(data ?? []);
      setLoading(false);
    })();
  }, [moduleId]);

  return { lessons, loading };
}

export function useAllLessons() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode()) {
      setLessons(DEMO_LESSONS as unknown as Lesson[]);
      setLoading(false);
      return;
    }
    (async () => {
      const { data } = await supabase.from("lessons").select("*").order("order_index");
      setLessons(data ?? []);
      setLoading(false);
    })();
  }, []);

  return { lessons, loading };
}

export function useProgress() {
  const { user } = useAuth();
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    if (isDemoMode()) return;
    if (!user) return;
    const { data } = await supabase
      .from("lesson_progress")
      .select("lesson_id")
      .eq("user_id", user.id);
    setCompletedIds(new Set((data ?? []).map((r) => r.lesson_id)));
  };

  useEffect(() => {
    if (isDemoMode()) {
      setCompletedIds(new Set(DEMO_COMPLETED_LESSONS));
      setLoading(false);
      return;
    }
    if (!user) {
      setLoading(false);
      return;
    }
    (async () => {
      await refresh();
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return { completedIds, loading, refresh };
}

export function useSignals() {
  const [signals, setSignals] = useState<Signal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode()) {
      setSignals(DEMO_SIGNALS as unknown as Signal[]);
      setLoading(false);
      return;
    }
    (async () => {
      const { data } = await supabase
        .from("signals")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });
      setSignals(data ?? []);
      setLoading(false);
    })();
  }, []);

  return { signals, loading };
}
