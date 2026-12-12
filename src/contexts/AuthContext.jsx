import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../services/supabaseClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadProfile(userId) {
    if (!userId) {
      setProfile(null);
      return;
    }
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, email, role, github_username")
      .eq("id", userId)
      .single();
    setProfile(data || null);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      loadProfile(currentUser?.id).finally(() => setLoading(false));
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      loadProfile(currentUser?.id);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email, password, selectedRole) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    if (selectedRole) {
      sessionStorage.setItem("arjunsetu_role_override", selectedRole);
    } else {
      sessionStorage.removeItem("arjunsetu_role_override");
    }
    return data;
  };

  const signUp = async ({ email, password, fullName, role = "student" }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          requested_role: role,
        },
      },
    });
    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    sessionStorage.removeItem("arjunsetu_role_override");
    setProfile(null);
  };

  const roleOverride =
    typeof window !== "undefined"
      ? sessionStorage.getItem("arjunsetu_role_override")
      : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role:
          roleOverride ||
          profile?.role ||
          user?.user_metadata?.requested_role ||
          "student",
        loading,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
