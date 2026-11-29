import type { Metadata } from "next";
import { Robot } from "@/components/robot/robot";
import { ForgotPasswordForm } from "@/components/admin/forgot-password-form";

export const metadata: Metadata = { title: "Reset password", robots: { index: false, follow: false } };

export default function ForgotPasswordPage() {
  return (
    <main id="main-content" className="admin-login-page">
      <div className="admin-login-card">
        <Robot pose="type" />
        <span className="page-kicker">Forgot password</span>
        <h1>No worries.</h1>
        <p>Enter your owner email and we&rsquo;ll send a reset link.</p>
        <ForgotPasswordForm />
      </div>
    </main>
  );
}
