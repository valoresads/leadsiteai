import Link from "next/link";
import { AppShell } from "@/components/app/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export default async function LeadsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("leads")
    .select("*")
    .order("opportunity_score", { ascending: false });

  return (
    <AppShell>
      <div className="mb-6">
        <p className="text-xs font-medium uppercase text-zinc-500">Leads</p>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">Empresas encontradas</h1>
      </div>
      <div className="grid gap-4">
        {data?.map((lead) => (
          <Link key={lead.id} href={`/leads/${lead.id}`}>
            <Card className="transition hover:-translate-y-1 hover:shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-zinc-900">{lead.business_name}</h2>
                  <p className="text-sm text-zinc-500">{lead.formatted_address || lead.category}</p>
                </div>
                <div className="flex gap-2">
                  <Badge>{lead.has_website ? "com site" : "sem site"}</Badge>
                  <Badge className="bg-lime-200 text-black">score {lead.opportunity_score}</Badge>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
