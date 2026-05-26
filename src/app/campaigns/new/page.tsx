import { AppShell } from "@/components/app/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createCampaign } from "@/app/actions";

export default function NewCampaignPage() { return <AppShell><div className="mb-6"><p className="text-xs font-medium uppercase text-zinc-500">Nova campanha</p><h1 className="text-3xl font-semibold tracking-tight text-zinc-900">Encontrar empresas</h1></div><Card className="max-w-3xl"><form action={createCampaign} className="grid gap-5 md:grid-cols-2"><div><Label>Categoria</Label><Input name="category" placeholder="Dentistas, restaurantes..." required /></div><div><Label>Cidade</Label><Input name="city" required /></div><div><Label>Estado</Label><Input name="state" placeholder="SP" required /></div><div><Label>Raio em km</Label><Input name="radius" type="number" defaultValue="10" required /></div><div><Label>Máximo de resultados</Label><Input name="max_results" type="number" defaultValue="20" required /></div><div><Label>Filtro</Label><Input name="filter" defaultValue="todos" /></div><Button className="md:col-span-2">Salvar campanha</Button></form></Card></AppShell>; }
