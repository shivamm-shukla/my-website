"use client";

import { useActionState } from "react";
import Link from "next/link";
import { requestPasswordReset, type LoginState } from "@/app/admin/login/actions";

const initial: LoginState = { error: "" };

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, initial);

  if (state.success) {
    return (
      <div className="admin-login-form" style={{ textAlign: "center" }}>
        <p style={{ color: "var(--mint)", fontSize: 14, marginTop: 24 }}>{state.success}</p>
        <Link href="/admin/login" className="button" style={{ marginTop: 20, display: "inline-block" }}>Back to login</Link>
      </div>
    );
  }

  return (
    <form action={action} className="admin-login-form">
      <label htmlFor="reset-email">Owner email</label>
      <input id="reset-email" name="email" type="email" autoComplete="username" required />
      <button className="button" disabled={pending}>{pending ? "Sending…" : "Send reset link"}</button>
      {state.error && <p role="alert">{state.error}</p>}
      <Link href="/admin/login" className="admin-forgot-link">Back to login</Link>
    </form>
  );
}
