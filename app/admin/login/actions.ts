"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ownerEmail } from "@/lib/supabase/config";

export type LoginState = { error: string; success?: string };

export async function loginOwner(_: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  if (!ownerEmail || email !== ownerEmail) return { error: "This studio is private." };
  const client = await createSupabaseServerClient();
  if (!client) return { error: "Supabase is not configured yet." };
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) return { error: "That email and password did not match." };
  redirect("/admin");
}

export async function requestPasswordReset(_: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  if (!ownerEmail || email !== ownerEmail) return { error: "This studio is private." };
  const client = await createSupabaseServerClient();
  if (!client) return { error: "Supabase is not configured yet." };
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/auth/callback?next=/admin/login/reset`,
  });
  if (error) return { error: "Could not send the reset email. Try again." };
  return { error: "", success: "Check your inbox — a reset link is on the way." };
}

export async function updatePassword(_: LoginState, formData: FormData): Promise<LoginState> {
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (password !== confirm) return { error: "Passwords don't match." };
  const client = await createSupabaseServerClient();
  if (!client) return { error: "Supabase is not configured yet." };
  const { error } = await client.auth.updateUser({ password });
  if (error) return { error: "Could not update the password. The link may have expired." };
  redirect("/admin");
}

export async function logoutOwner() {
  const client = await createSupabaseServerClient();
  await client?.auth.signOut();
  redirect("/admin/login");
}
