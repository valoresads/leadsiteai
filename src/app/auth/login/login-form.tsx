"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(mode: "login" | "signup", formData: FormData) {
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const email = String(formData.get("email"));
    const password = String(formData.get("password"));
    const result = mode === "login"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });

    setLoading(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <form className="space-y-4">
      {error ? <p className="rounded-2xl bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p> : null}
      <div><Label>Email</Label><Input name="email" type="email" required /></div>
      <div><Label>Senha</Label><Input name="password" type="password" minLength={6} required /></div>
      <div className="grid grid-cols-2 gap-3 pt-2">
        <Button formAction={(formData) => submit("login", formData)} disabled={loading}>Entrar</Button>
        <Button formAction={(formData) => submit("signup", formData)} variant="secondary" disabled={loading}>Criar conta</Button>
      </div>
    </form>
  );
}
