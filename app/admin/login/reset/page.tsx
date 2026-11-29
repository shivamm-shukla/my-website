import type { Metadata } from "next";
import { Robot } from "@/components/robot/robot";
import { ResetPasswordForm } from "@/components/admin/reset-password-form";

export const metadata: Metadata = { title: "Set new password", robots: { index: false, follow: false } };

export default function ResetPasswordPage() {
  return (
    <main id="main-content" className="admin-login-page">
      <div className="admin-login-card">
        <Robot pose="type" />
        <span className="page-kicker">Almost there</span>
        <h1>Pick a new password.</h1>
        <p>Make it at least 8 characters.</p>
        <ResetPasswordForm />
      </div>
    </main>
  );
}
