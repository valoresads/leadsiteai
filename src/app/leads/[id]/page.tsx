import { notFound } from "next/navigation";
import { Camera, Globe2, MapPin, MessageCircle, Send, Sparkles, UserRound } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { CopyButton } from "@/components/app/copy-button";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/server";
import { waMeUrl } from "@/lib/utils";
import { enrichLead, generateLovablePrompt, saveLeadManualInfo } from "@/app/actions";

type SiteIdeas = {
  positioning?: string;
  hero?: string;
  sections?: string[];
  ctas?: string[];
  socialProof?: string[];
  differentiators?: string[];
  palette?: string;
  whatsappMessage?: string;
};

function list(value: unknown) {
  return Array.isArray(value) ? value.filter((item) => typeof item === "string") as string[] : [];
}

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: lead } = await supabase.from("leads").select("*").eq("id", id).single();

  if (!lead) notFound();

  const { data: enrichment } = await supabase
    .from("lead_enrichments")
    .select("*")
    .eq("lead_id", id)
    .maybeSingle();

  const siteIdeas = (enrichment?.site_ideas_json || {}) as SiteIdeas;
  const instagramUrl = enrichment?.instagram_profile_url || enrichment?.social_links?.instagram || "";
  const responsiblePhone = enrichment?.responsible_phone || lead.phone || "";
  const message = siteIdeas.whatsappMessage || `Olá, tudo bem? Fizemos uma prévia gratuita de um site moderno para a ${lead.business_name}. A ideia é mostrar como a empresa poderia se apresentar melhor no digital e receber mais contatos pelo WhatsApp. Posso te mandar o link?`;
  const lovablePrompt = enrichment?.lovable_prompt || "";

  return (
    <AppShell>
      <div className="mb-6">
        <p className="text-xs font-medium uppercase text-zinc-500">Detalhes do lead</p>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">{lead.business_name}</h1>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_.65fr]">
        <div className="grid gap-5">
          <Card>
            <h2 className="mb-4 text-lg font-semibold text-zinc-900">Resumo do negócio</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <p><b>Categoria:</b> {lead.category || "-"}</p>
              <p><b>Telefone:</b> {lead.phone || "-"}</p>
              <p><b>Site:</b> {lead.website || "-"}</p>
              <p><b>Endereço:</b> {lead.formatted_address || "-"}</p>
              <p><b>Avaliação:</b> {lead.rating || "-"}</p>
              <p><b>Avaliações:</b> {lead.user_rating_count || 0}</p>
              <p><b>Google status:</b> {lead.business_status || "-"}</p>
              <p><b>Tem Instagram:</b> {lead.has_instagram ? "Sim" : "Não informado"}</p>
            </div>
          </Card>

          <Card>
            <h2 className="mb-4 text-lg font-semibold text-zinc-900">Responsável e Instagram</h2>
            <form action={saveLeadManualInfo} className="grid gap-5">
              <input type="hidden" name="lead_id" value={lead.id} />
              <div className="grid gap-5 md:grid-cols-2">
                <div><Label>Nome do responsável</Label><Input name="responsible_name" defaultValue={enrichment?.responsible_name || ""} /></div>
                <div><Label>Cargo/função</Label><Input name="responsible_role" defaultValue={enrichment?.responsible_role || ""} /></div>
                <div><Label>Telefone do responsável</Label><Input name="responsible_phone" defaultValue={enrichment?.responsible_phone || lead.phone || ""} /></div>
                <div><Label>E-mail do responsável</Label><Input name="responsible_email" type="email" defaultValue={enrichment?.responsible_email || ""} /></div>
                <div><Label>Instagram URL</Label><Input name="instagram_profile_url" defaultValue={instagramUrl} /></div>
                <div><Label>Usuário do Instagram</Label><Input name="instagram_username" defaultValue={enrichment?.instagram_username || ""} /></div>
                <div><Label>Seguidores</Label><Input name="instagram_followers" type="number" defaultValue={enrichment?.instagram_followers ?? ""} /></div>
                <div><Label>Posts</Label><Input name="instagram_posts_count" type="number" defaultValue={enrichment?.instagram_posts_count ?? ""} /></div>
                <div className="md:col-span-2"><Label>Link externo do Instagram</Label><Input name="instagram_external_url" defaultValue={enrichment?.instagram_external_url || ""} /></div>
                <div className="md:col-span-2"><Label>Bio do Instagram</Label><Textarea name="instagram_bio" defaultValue={enrichment?.instagram_bio || ""} /></div>
                <div className="md:col-span-2"><Label>Notas manuais</Label><Textarea name="manual_notes" defaultValue={enrichment?.manual_notes || ""} /></div>
              </div>
              <Button>Salvar informações do lead</Button>
            </form>
          </Card>

          <Card>
            <h2 className="mb-4 text-lg font-semibold text-zinc-900">Diagnóstico IA</h2>
            <p className="whitespace-pre-line text-zinc-600">
              {enrichment?.ai_diagnosis || "Ainda não há diagnóstico. Clique em Enriquecer lead para gerar análise com IA."}
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <p><b>Título do site:</b> {enrichment?.title || "-"}</p>
              <p><b>Meta description:</b> {enrichment?.meta_description || "-"}</p>
            </div>
          </Card>

          <Card>
            <h2 className="mb-4 text-lg font-semibold text-zinc-900">Ideias para criação do site</h2>
            <div className="grid gap-5">
              <div><p className="text-sm font-medium text-zinc-900">Posicionamento</p><p className="text-zinc-600">{siteIdeas.positioning || "-"}</p></div>
              <div><p className="text-sm font-medium text-zinc-900">Hero section</p><p className="text-zinc-600">{siteIdeas.hero || "-"}</p></div>
              <div><p className="text-sm font-medium text-zinc-900">Paleta/estilo</p><p className="text-zinc-600">{siteIdeas.palette || "-"}</p></div>
              <div className="grid gap-5 md:grid-cols-2">
                <div><p className="text-sm font-medium text-zinc-900">Seções recomendadas</p><ul className="mt-2 list-disc space-y-1 pl-5 text-zinc-600">{list(siteIdeas.sections).map((item) => <li key={item}>{item}</li>)}</ul></div>
                <div><p className="text-sm font-medium text-zinc-900">CTAs</p><ul className="mt-2 list-disc space-y-1 pl-5 text-zinc-600">{list(siteIdeas.ctas).map((item) => <li key={item}>{item}</li>)}</ul></div>
                <div><p className="text-sm font-medium text-zinc-900">Diferenciais</p><ul className="mt-2 list-disc space-y-1 pl-5 text-zinc-600">{list(siteIdeas.differentiators).map((item) => <li key={item}>{item}</li>)}</ul></div>
                <div><p className="text-sm font-medium text-zinc-900">Prova social sugerida</p><ul className="mt-2 list-disc space-y-1 pl-5 text-zinc-600">{list(siteIdeas.socialProof).map((item) => <li key={item}>{item}</li>)}</ul></div>
              </div>
            </div>
          </Card>

          <Card>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-zinc-900">Prompt Lovable</h2>
                <p className="text-sm text-zinc-500">Status: {enrichment?.lovable_status || "não gerado"}</p>
              </div>
              {lovablePrompt ? <CopyButton value={lovablePrompt} label="Copiar prompt" /> : null}
            </div>
            <form action={generateLovablePrompt} className="mb-4">
              <input type="hidden" name="lead_id" value={lead.id} />
              <Button><Send className="size-4" /> Gerar/enviar para Lovable</Button>
            </form>
            <Textarea readOnly className="min-h-72 font-mono text-xs" value={lovablePrompt || "Gere o prompt Lovable para visualizar o conteúdo aqui."} />
          </Card>
        </div>

        <div className="grid content-start gap-5">
          <Card>
            <div className="mb-6 rounded-xl bg-blue-50 p-6 border border-blue-100">
              <p className="text-sm font-semibold uppercase text-blue-600">Score de Oportunidade</p>
              <p className="text-5xl font-semibold text-blue-700">{lead.opportunity_score}</p>
            </div>
            <div className="grid gap-3">
              <form action={enrichLead}>
                <input type="hidden" name="lead_id" value={lead.id} />
                <Button className="w-full" variant="outline">Enriquecer lead</Button>
              </form>
              <Button asChild>
                <a href={`/api/generate-site?leadId=${lead.id}`}><Sparkles className="size-4" /> Gerar preview interno</a>
              </Button>
              {responsiblePhone ? (
                <Button asChild variant="secondary">
                  <a href={waMeUrl(responsiblePhone, message)} target="_blank"><MessageCircle className="size-4" /> Abrir WhatsApp</a>
                </Button>
              ) : null}
              {instagramUrl ? (
                <Button asChild variant="outline">
                  <a href={instagramUrl} target="_blank"><Camera className="size-4" /> Abrir Instagram</a>
                </Button>
              ) : null}
              {lead.google_maps_url ? (
                <Button asChild variant="outline">
                  <a href={lead.google_maps_url} target="_blank"><MapPin className="size-4" /> Abrir Google Maps</a>
                </Button>
              ) : null}
              {lead.website ? (
                <Button asChild variant="outline">
                  <a href={lead.website} target="_blank"><Globe2 className="size-4" /> Abrir site atual</a>
                </Button>
              ) : null}
            </div>
          </Card>

          <Card>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-zinc-900"><UserRound className="size-5" /> Contato</h2>
            <div className="space-y-2 text-sm text-zinc-600">
              <p><b>Responsável:</b> {enrichment?.responsible_name || "-"}</p>
              <p><b>Cargo:</b> {enrichment?.responsible_role || "-"}</p>
              <p><b>Telefone:</b> {responsiblePhone || "-"}</p>
              <p><b>E-mail:</b> {enrichment?.responsible_email || "-"}</p>
              <p><b>Instagram:</b> {enrichment?.instagram_username || instagramUrl || "-"}</p>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
