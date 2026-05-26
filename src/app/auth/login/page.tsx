import { Bot } from "lucide-react";
import { Card } from "@/components/ui/card";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return <main className="grid min-h-screen place-items-center bg-zinc-950 p-6">
    <Card className="w-full max-w-md border-white/10 bg-white p-8">
      <div className="mb-8 flex items-center gap-3"><div className="rounded-2xl bg-lime-300 p-3"><Bot /></div><div><h1 className="text-2xl font-black">Entrar no LeadSite AI</h1><p className="text-sm text-zinc-500">Acesse seu painel de prospecção.</p></div></div>
      <LoginForm />
    </Card>
  </main>;
}
