"use client";

import { MAX_IMAGE_BYTES, MAX_REQUEST_BYTES, formatBytes } from "@/lib/upload-limits";

/** Shown when something in the studio fails on the server. Production hides the real message, so say what usually causes it. */
export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main id="main-content" className="admin-error" role="alert">
    <h1>The studio hit a problem</h1>
    <p>Your last change may not have been saved. Reload and check before trying again.</p>
    <p>The most common cause is an image that is too large. Each image must be under {formatBytes(MAX_IMAGE_BYTES)}, and one save can carry {formatBytes(MAX_REQUEST_BYTES)} in total.</p>
    {error.digest && <p className="field-help">Error reference: <code>{error.digest}</code>. Find it in the Vercel logs.</p>}
    <button type="button" onClick={reset}>Try again</button>
  </main>;
}
