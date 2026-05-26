import Link from "next/link";
import { AppShell } from "@/components/app/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export default async function SitesPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("generated_sites")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <AppShell>
      <div className="mb-6">
        <p className="text-xs font-medium uppercase text-zinc-500">Sites gerados</p>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">Previews públicos</h1>
      </div>
      <div className="grid gap-4">
        {data?.map((site) => (
          <Card key={site.id} className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-zinc-900">{site.headline}</h2>
              <p className="text-sm text-zinc-500">/{site.slug}</p>
            </div>
            <Button asChild>
              <Link href={`/preview/${site.slug}`} target="_blank">Abrir preview</Link>
            </Button>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
