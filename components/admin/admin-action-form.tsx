"use client";

import { useActionState, useState } from "react";
import type { FormEvent } from "react";
import type { AdminActionState } from "@/app/admin/actions";
import { checkUploadFiles } from "@/lib/upload-limits";

const initialState: AdminActionState = { error: "", success: "" };

type Action = (state: AdminActionState, formData: FormData) => Promise<AdminActionState>;

export function AdminActionForm({ action, className, children }: { action: Action; className: string; children: React.ReactNode }) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const [fileError, setFileError] = useState("");

  // Catch oversized images in the browser. If they reach the server, the request is rejected
  // before our code runs and the owner only sees a generic "This page couldn't load".
  const checkFiles = (event: FormEvent<HTMLFormElement>) => {
    const files = Array.from(new FormData(event.currentTarget).values()).filter((entry): entry is File => entry instanceof File);
    const problem = checkUploadFiles(files);
    setFileError(problem);
    if (problem) event.preventDefault();
  };

  const message = fileError || (pending ? "Saving…" : state.error || state.success);
  const isError = Boolean(fileError || state.error);
  return <form action={formAction} className={className} aria-busy={pending} onSubmit={checkFiles} onChange={() => fileError && setFileError("")}>
    {children}
    <p className={`admin-action-feedback${isError ? " is-error" : ""}`} role={isError ? "alert" : "status"} aria-live="polite">
      {message}
    </p>
  </form>;
}
