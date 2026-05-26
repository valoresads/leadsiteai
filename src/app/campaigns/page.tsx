import Link from "next/link";
import { AppShell } from "@/components/app/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";

export default async function CampaignsPage() { const supabase = await createClient(); const { data } = await supabase.from("search_campaigns").select("*").order("created_at", { ascending: false }); return <AppShell><div className="mb-6 flex items-center justify-between"><div><p className="text-xs font-medium uppercase text-zinc-500">Campanhas</p><h1 className="text-3xl font-semibold tracking-tight text-zinc-900">Buscas locais</h1></div><Button asChild><Link href="/campaigns/new">Nova campanha</Link></Button></div><div className="grid gap-4">{data?.map(c => <Card key={c.id} className="flex items-center justify-between"><div><h2 className="text-base font-semibold text-zinc-900">{c.category} em {c.city}/{c.state}</h2><p className="text-sm text-zinc-500">{c.radius} km · até {c.max_results} resultados · {formatDate(c.created_at)}</p></div><span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600">{c.status}</span></Card>)}</div></AppShell>; }
