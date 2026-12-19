import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Lock } from "lucide-react";
import logo from "@/assets/kpn-sports-logo.png.asset.json";
import { supabase } from "@/integrations/supabase/client";
import { usernameToEmail } from "@/lib/admin";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/auth")({
  head: () => pageHead("Sign in", "Sign in.", true),
  component: AuthPage,
});

const input =
  "mt-2 h-12 w-full rounded-md border border-input bg-surface px-3 text-sm outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20";

function AuthPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) void navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const username = String(form.get("username") ?? "");
    const password = String(form.get("password") ?? "");
    if (!username.trim() || !password) {
      setError("Enter your username and password.");
      return;
    }
    setBusy(true);
    setError("");
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: usernameToEmail(username),
      password,
    });
    setBusy(false);
    if (signInError) {
      setError("Wrong username or password.");
      return;
    }
    void navigate({ to: "/admin", replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <form onSubmit={submit} noValidate className="w-full max-w-sm rounded-xl border border-border bg-card p-8">
        <img src={logo.url} alt="KPN SPORTS" width={96} height={100} className="mx-auto mb-5 h-24 w-auto" />
        <h1 className="display-title text-center text-4xl">Admin Sign In</h1>
        <p className="mt-2 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Lock className="size-3.5 text-primary" /> Staff only
        </p>
        <label className="mt-7 block">
          <span className="text-sm font-medium">Username</span>
          <input name="username" autoComplete="username" autoCapitalize="none" className={input} />
        </label>
        <label className="mt-5 block">
          <span className="text-sm font-medium">Password</span>
          <input name="password" type="password" autoComplete="current-password" className={input} />
        </label>
        {error ? (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <button type="submit" disabled={busy} className="btn-fire mt-7 w-full">
          {busy ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </div>
  );
}
