import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User as SupabaseUser } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface Profile extends User {
  monthly_income: number;
  monthly_budget: number;
  onboarded: boolean;
}

interface AuthCtx {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (
    patch: Partial<{ name: string; email: string; avatar: string | undefined; monthly_income: number; monthly_budget: number; onboarded: boolean }>
  ) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthCtx | null>(null);

const mapProfileRow = (row: any): Profile => ({
  id: row.user_id,
  name: row.name ?? "",
  email: row.email ?? "",
  avatar: row.avatar_url ?? undefined,
  monthly_income: Number(row.monthly_income ?? 0),
  monthly_budget: Number(row.monthly_budget ?? 0),
  onboarded: !!row.onboarded,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [supaUser, setSupaUser] = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) {
      console.error("Failed to load profile", error);
      return null;
    }
    return data ? mapProfileRow(data) : null;
  }, []);

  useEffect(() => {
    // Set up listener FIRST
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setSupaUser(newSession?.user ?? null);
      if (newSession?.user) {
        // Defer to avoid deadlocking the auth event
        setTimeout(() => {
          loadProfile(newSession.user.id).then((p) => setProfile(p));
        }, 0);
      } else {
        setProfile(null);
      }
    });

    // Then check existing session
    supabase.auth.getSession().then(({ data: { session: existing } }) => {
      setSession(existing);
      setSupaUser(existing?.user ?? null);
      if (existing?.user) {
        loadProfile(existing.user.id).then((p) => {
          setProfile(p);
          setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const refreshProfile = useCallback(async () => {
    if (!supaUser) return;
    const p = await loadProfile(supaUser.id);
    setProfile(p);
  }, [supaUser, loadProfile]);

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
  };

  const signup = async (name: string, email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: { name },
      },
    });
    if (error) throw new Error(error.message);
  };

  const signInWithGoogle = async () => {
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/dashboard`,
    });
    if (result.error) throw new Error(result.error.message ?? "Google sign-in failed");
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  const updateProfile: AuthCtx["updateProfile"] = async (patch) => {
    if (!supaUser) throw new Error("Not authenticated");
    const dbPatch: {
      name?: string;
      email?: string;
      avatar_url?: string | null;
      monthly_income?: number;
      monthly_budget?: number;
      onboarded?: boolean;
    } = {};
    if (patch.name !== undefined) dbPatch.name = patch.name;
    if (patch.email !== undefined) dbPatch.email = patch.email;
    if ("avatar" in patch) dbPatch.avatar_url = patch.avatar ?? null;
    if (patch.monthly_income !== undefined) dbPatch.monthly_income = patch.monthly_income;
    if (patch.monthly_budget !== undefined) dbPatch.monthly_budget = patch.monthly_budget;
    if (patch.onboarded !== undefined) dbPatch.onboarded = patch.onboarded;

    const { error } = await supabase
      .from("profiles")
      .update(dbPatch)
      .eq("user_id", supaUser.id);
    if (error) throw new Error(error.message);

    // Update auth email if requested
    if (patch.email && patch.email !== supaUser.email) {
      const { error: authErr } = await supabase.auth.updateUser({ email: patch.email });
      if (authErr) throw new Error(authErr.message);
    }

    await refreshProfile();
  };

  const user: User | null = profile
    ? { id: profile.id, name: profile.name, email: profile.email, avatar: profile.avatar }
    : supaUser
    ? { id: supaUser.id, name: supaUser.email?.split("@")[0] ?? "", email: supaUser.email ?? "" }
    : null;

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        loading,
        login,
        signup,
        signInWithGoogle,
        logout,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
