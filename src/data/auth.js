import supabase from "./supabase";

export class LoginError extends Error {}

async function isAdmin() {
  const { data, error } = await supabase.rpc("is_admin");
  if (error) throw error;
  return data === true;
}

export async function getAdmin() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (!data.session) return null;
  if (await isAdmin()) return data.session.user;
  await supabase.auth.signOut({ scope: "local" });
  return null;
}

export async function getAdminName() {
  const { data } = await supabase.auth.getSession();
  const { user } = data.session;
  const { data: admin, error } = await supabase.from("admins").select("full_name").eq("id", user.id).maybeSingle();
  if (error) throw error;
  return admin?.full_name || user.email;
}

export async function logIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    if (error.code === "invalid_credentials") {
      throw new LoginError("The email or password is not right. Try again.");
    }
    if (error.status === 429) {
      throw new LoginError("Too many tries. Wait a few minutes, then try again.");
    }
    throw new LoginError("The login didn't go through. Check your connection and try again.");
  }

  let allowed;
  try {
    allowed = await isAdmin();
  } catch {
    await supabase.auth.signOut({ scope: "local" });
    throw new LoginError("The login didn't go through. Check your connection and try again.");
  }

  if (!allowed) {
    await supabase.auth.signOut({ scope: "local" });
    throw new LoginError("This account can't open the dashboard.");
  }
  return data.user;
}

export async function logOut() {
  await supabase.auth.signOut({ scope: "local" });
}

export function onLogOut(callback) {
  const { data } = supabase.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_OUT") callback();
  });
  return () => data.subscription.unsubscribe();
}

export async function changePassword(current, next) {
  const { data } = await supabase.auth.getSession();
  const { error: wrong } = await supabase.auth.signInWithPassword({ email: data.session.user.email, password: current });
  if (wrong?.code === "invalid_credentials") return "current";
  if (wrong) throw wrong;
  const { error } = await supabase.auth.updateUser({ password: next });
  if (error?.code === "weak_password" || error?.code === "same_password") return error.code;
  if (error) throw error;
  return "";
}
