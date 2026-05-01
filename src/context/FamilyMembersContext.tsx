import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./AuthContext";

export interface FamilyMember {
  id: string;
  name: string;
  relation?: string | null;
  color: string; // HSL triplet, e.g. "252 87% 67%"
}

interface FamilyMembersCtx {
  members: FamilyMember[];
  loading: boolean;
  addMember: (m: Omit<FamilyMember, "id">) => Promise<void>;
  updateMember: (id: string, m: Omit<FamilyMember, "id">) => Promise<void>;
  deleteMember: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const FamilyMembersContext = createContext<FamilyMembersCtx | null>(null);

const mapRow = (r: any): FamilyMember => ({
  id: r.id,
  name: r.name,
  relation: r.relation,
  color: r.color,
});

// Palette of HSL triplets matched to the design tokens.
export const MEMBER_COLORS: string[] = [
  "252 87% 67%", // primary purple
  "199 89% 55%", // sky
  "158 84% 42%", // mint
  "38 95% 55%",  // amber
  "330 80% 60%", // pink
  "0 80% 60%",   // red
  "270 70% 60%", // violet
  "190 80% 50%", // cyan
];

export const FamilyMembersProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setMembers([]);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from("family_members")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });
    if (!error && data) setMembers(data.map(mapRow));
    setLoading(false);
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addMember = useCallback(
    async (m: Omit<FamilyMember, "id">) => {
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("family_members")
        .insert({
          user_id: user.id,
          name: m.name,
          relation: m.relation ?? null,
          color: m.color,
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      if (data) setMembers((prev) => [...prev, mapRow(data)]);
    },
    [user]
  );

  const updateMember = useCallback(async (id: string, m: Omit<FamilyMember, "id">) => {
    const { data, error } = await supabase
      .from("family_members")
      .update({ name: m.name, relation: m.relation ?? null, color: m.color })
      .eq("id", id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    if (data) {
      const updated = mapRow(data);
      setMembers((prev) => prev.map((x) => (x.id === id ? updated : x)));
    }
  }, []);

  const deleteMember = useCallback(async (id: string) => {
    const { error } = await supabase.from("family_members").delete().eq("id", id);
    if (error) throw new Error(error.message);
    setMembers((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const value = useMemo(
    () => ({ members, loading, addMember, updateMember, deleteMember, refresh }),
    [members, loading, addMember, updateMember, deleteMember, refresh]
  );

  return <FamilyMembersContext.Provider value={value}>{children}</FamilyMembersContext.Provider>;
};

export const useFamilyMembers = () => {
  const ctx = useContext(FamilyMembersContext);
  if (!ctx) throw new Error("useFamilyMembers must be used within FamilyMembersProvider");
  return ctx;
};
