
import { supabase } from "@/lib/supabase";

export async function signUpWithEmail(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}) {
  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim().toLowerCase(),
    password: input.password,
    options: {
      data: {
        full_name: input.name.trim(),
        phone: input.phone.trim(),
      },
      emailRedirectTo: `${window.location.origin}/verify`,
    },
  });

  if (error) throw error;

  return data;
}

export async function signInWithEmail(
  email: string,
  password: string,
) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) throw error;

  return data;
}

export async function signOutFromSupabase() {
  const { error } = await supabase.auth.signOut();

  if (error) throw error;
}

export async function sendPasswordResetEmail(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(
    email.trim().toLowerCase(),
    {
      redirectTo: `${window.location.origin}/reset-password`,
    },
  );

  if (error) throw error;
}

export async function updateSupabasePassword(password: string) {
  const { error } = await supabase.auth.updateUser({
    password,
  });

  if (error) throw error;
}

export async function signInAndLoadProfile(
  email: string,
  password: string,
  remember: boolean,
) {
  const { data: authData, error: authError } =
    await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

  if (authError) throw authError;

  const authUser = authData.user;

  if (!authUser.email_confirmed_at) {
    await supabase.auth.signOut();
    throw new Error("Please verify your email before logging in.");
  }

  try {
    const [
      { data: profile, error: profileError },
      { data: roles, error: rolesError },
    ] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, full_name, phone, city, preferred_mode")
        .eq("id", authUser.id)
        .single(),

      supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", authUser.id),
    ]);

    if (profileError) throw profileError;
    if (rolesError) throw rolesError;

    if (!profile) {
      throw new Error("Your account profile could not be found.");
    }

    const roleNames = (roles ?? []).map((item) => item.role);

    return {
      id: authUser.id,
      name: profile.full_name || authUser.email || "SkillConnect User",
      email: authUser.email ?? "",
      phone: profile.phone ?? "",
      city: profile.city ?? "Pune",
      emailVerified: !!authUser.email_confirmed_at,
      preferredMode:
        profile.preferred_mode === "provider"
          ? ("provider" as const)
          : ("customer" as const),
      roles: {
        customer: roleNames.includes("customer"),
        provider: roleNames.includes("provider"),
        admin: roleNames.includes("admin"),
      },
      remember,
    };
  } catch (error) {
    await supabase.auth.signOut();
    throw error;
  }
}

export async function restoreSupabaseUser() {
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError) throw sessionError;

  if (!session) return null;

  const authUser = session.user;

  if (!authUser.email_confirmed_at) {
    return null;
  }

  const [
    { data: profile, error: profileError },
    { data: roles, error: rolesError },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, phone, city, preferred_mode")
      .eq("id", authUser.id)
      .single(),

    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", authUser.id),
  ]);

  if (profileError) throw profileError;
  if (rolesError) throw rolesError;

  if (!profile) {
    throw new Error("Your account profile could not be found.");
  }

  const roleNames = (roles ?? []).map((item) => item.role);

  return {
    id: authUser.id,
    name: profile.full_name || authUser.email || "SkillConnect User",
    email: authUser.email ?? "",
    phone: profile.phone ?? "",
    city: profile.city ?? "Pune",
    emailVerified: !!authUser.email_confirmed_at,
    preferredMode:
      profile.preferred_mode === "provider"
        ? ("provider" as const)
        : ("customer" as const),
    roles: {
      customer: roleNames.includes("customer"),
      provider: roleNames.includes("provider"),
      admin: roleNames.includes("admin"),
    },
    remember: true,
  };
}
