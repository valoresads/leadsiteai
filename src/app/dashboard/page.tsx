import { AppShell } from "@/components/app/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

type DashboardCard = [string, number];

export default async function DashboardPage() {
  const supabase = await createClient();
  const [campaigns, leads, noSite, highOpportunity, sites] = await Promise.all([
    supabase.from("search_campaigns").select("id", { count: "exact", head: true }),
    supabase.from("leads").select("id", { count: "exact", head: true }),
    supabase.from("leads").select("id", { count: "exact", head: true }).eq("has_website", false),
    supabase.from("leads").select("id", { count: "exact", head: true }).gte("opportunity_score", 70),
    supabase.from("generated_sites").select("id", { count: "exact", head: true }),
  ]);
  const cards: DashboardCard[] = [
    ["Total de campanhas", campaigns.count || 0],
    ["Total de leads encontrados", leads.count || 0],
    ["Leads sem site", noSite.count || 0],
    ["Oportunidade alta", highOpportunity.count || 0],
    ["Sites gerados", sites.count || 0],
    ["Contatos realizados", 0],
  ];

  return (
    <AppShell>
      <div className="mb-6"><p className="text-xs font-medium uppercase text-zinc-500">Dashboard</p><h1 className="text-3xl font-semibold tracking-tight text-zinc-900">Pipeline de prospecção</h1></div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{cards.map(([label, value]) => <Card key={label}><CardHeader><CardTitle>{label}</CardTitle></CardHeader><CardContent><p className="text-4xl font-semibold text-zinc-900">{value}</p></CardContent></Card>)}</div>
    </AppShell>
  );
}
