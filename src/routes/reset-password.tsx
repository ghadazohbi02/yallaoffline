import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/community";

export const Route = createFileRoute("/reset-password")({
  head: () => pageHead("Reset Password", "Set a new password for your Yalla Offline account."),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) setError(err.message);
    else setMessage("Your password has been updated. You can now sign in.");
  }

  return (
    <section className="section site-container max-w-md">
      <div className="tool-panel">
        <h1 className="text-2xl font-bold mb-2">Choose a new password</h1>
        <p className="text-sm text-muted-foreground mb-5">Enter at least 8 characters for your private Yalla Offline account.</p>
        {message ? (
          <div className="grid gap-4">
            <p className="status-note">{message}</p>
            <Button asChild><Link to="/">Return home</Link></Button>
          </div>
        ) : (
          <form onSubmit={submit} className="form-stack">
            <label className="form-label">
              New password
              <input
                type="password"
                className="field mt-2"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {error && <p role="alert" className="error-text">{error}</p>}
            <Button type="submit" disabled={busy}>{busy ? "Updating…" : "Update password"}</Button>
          </form>
        )}
      </div>
    </section>
  );
}