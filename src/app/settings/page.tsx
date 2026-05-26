import { AppShell } from "@/components/app/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveSettings } from "@/app/actions";
import { createClient } from "@/lib/supabase/server";

const DEFAULT_LEAD_ENRICHMENT_PROMPT = "Analise o lead como uma oportunidade comercial para criação de site. Identifique maturidade digital, presença social, problemas de conversão, oportunidades de WhatsApp e argumentos para abordagem consultiva.";
const DEFAULT_SITE_IDEA_PROMPT = "Crie ideias de landing page moderna para o lead, com posicionamento, hero section, seções, CTAs, prova social, diferenciais, paleta e argumentos de conversão.";
const DEFAULT_LOVABLE_PROMPT_TEMPLATE = "Crie uma landing page premium, moderna, energética e altamente visual para {{lead_name}}, inspirada na ousadia estrutural e impacto visual de {{design_reference_url}}, sem copiar marca, textos ou assets. Use layout com hero forte, tipografia grande, cards orgânicos, CTAs para WhatsApp, seções de serviços, diferenciais, prova social e FAQ. O objetivo é transformar visitantes em conversas comerciais.";

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("agency_settings").select("*").maybeSingle();

  return (
    <AppShell>
      <div className="mb-6">
        <p className="text-xs font-medium uppercase text-zinc-500">Configurações</p>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">Agência e integrações</h1>
      </div>
      <Card>
        <form action={saveSettings} className="grid gap-8">
          <section>
            <h2 className="mb-4 text-lg font-semibold text-zinc-900">Agência</h2>
            <div className="grid gap-5 md:grid-cols-2">
              <div><Label>Nome da agência</Label><Input name="agency_name" defaultValue={data?.agency_name || ""} /></div>
              <div><Label>Logo URL</Label><Input name="logo_url" defaultValue={data?.logo_url || ""} /></div>
              <div><Label>WhatsApp comercial</Label><Input name="commercial_whatsapp" defaultValue={data?.commercial_whatsapp || ""} /></div>
              <div><Label>Domínio base</Label><Input name="base_domain" defaultValue={data?.base_domain || ""} /></div>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-lg font-semibold text-zinc-900">IA</h2>
            <div className="grid gap-5 md:grid-cols-2">
              <div><Label>Provedor de IA</Label><Input name="ai_provider" defaultValue={data?.ai_provider || "gemini"} /></div>
              <div><Label>Modelo</Label><Input name="ai_model" defaultValue={data?.ai_model || data?.ai_model_preference || "gemini-1.5-flash"} /></div>
              <div><Label>Temperatura</Label><Input name="ai_temperature" type="number" step="0.1" min="0" max="2" defaultValue={data?.ai_temperature ?? 0.7} /></div>
              <div><Label>Tom da marca</Label><Input name="brand_tone" defaultValue={data?.brand_tone || "moderno, direto, premium e consultivo"} /></div>
              <input type="hidden" name="ai_model_preference" value={data?.ai_model_preference || data?.ai_provider || "gemini"} />
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-lg font-semibold text-zinc-900">Prompts</h2>
            <div className="grid gap-5">
              <div><Label>Prompt de enriquecimento do lead</Label><Textarea name="lead_enrichment_prompt" defaultValue={data?.lead_enrichment_prompt || DEFAULT_LEAD_ENRICHMENT_PROMPT} /></div>
              <div><Label>Prompt de ideias para site</Label><Textarea name="site_idea_prompt" defaultValue={data?.site_idea_prompt || DEFAULT_SITE_IDEA_PROMPT} /></div>
              <div><Label>Template do prompt Lovable</Label><Textarea name="lovable_prompt_template" className="min-h-40" defaultValue={data?.lovable_prompt_template || DEFAULT_LOVABLE_PROMPT_TEMPLATE} /></div>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-lg font-semibold text-zinc-900">Lovable</h2>
            <div className="grid gap-5 md:grid-cols-2">
              <div><Label>Webhook URL</Label><Input name="lovable_webhook_url" defaultValue={data?.lovable_webhook_url || ""} placeholder="https://..." /></div>
              <div><Label>Secret/token do webhook</Label><Input name="lovable_webhook_secret" type="password" defaultValue={data?.lovable_webhook_secret || ""} /></div>
              <div className="md:col-span-2"><Label>Referência visual</Label><Input name="design_reference_url" defaultValue={data?.design_reference_url || "https://www.spylt.com/"} /></div>
            </div>
          </section>

          <Button>Salvar configurações</Button>
        </form>
      </Card>
    </AppShell>
  );
}
