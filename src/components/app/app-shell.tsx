import { redirect } from "next/navigation";
import { Sidebar } from "@/components/app/sidebar";
import { createClient } from "@/lib/supabase/server";

export async function AppShell({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");
  return <div className="min-h-screen lg:flex"><Sidebar /><main className="flex-1 p-4 sm:p-8"><div className="mx-auto max-w-7xl">{children}</div></main></div>;
}
