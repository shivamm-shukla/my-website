"use client";

import { useActionState } from "react";
import { updatePassword, type LoginState } from "@/app/admin/login/actions";

const initial: LoginState = { error: "" };

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, initial);
  return (
    <form action={action} className="admin-login-form">
      <label htmlFor="new-password">New password</label>
      <input id="new-password" name="password" type="password" autoComplete="new-password" minLength={8} required />
      <label htmlFor="confirm-password">Confirm password</label>
      <input id="confirm-password" name="confirm" type="password" autoComplete="new-password" minLength={8} required />
      <button className="button" disabled={pending}>{pending ? "Saving…" : "Set new password"}</button>
      {state.error && <p role="alert">{state.error}</p>}
    </form>
  );
}
