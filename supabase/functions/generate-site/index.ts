import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

function slugify(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 60);
}

async function callClaude(apiKey: string, prompt: string): Promise<string> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-3-haiku-20240307",
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`Claude API error: ${res.status}`);
  const data = await res.json();
  return data.content?.[0]?.text || "";
}

function generateClaudePrompt(lead: any, enrichment: any, settings: any): string {
  const category = lead.category || "negócio local";
  const city = lead.city || lead.formatted_address?.split(",").pop()?.trim() || "sua cidade";
  const siteIdeas = enrichment?.site_ideas_json || {};
  const brandTone = settings?.brand_tone || "profissional, moderno e consultivo";
  
  return `Você é um copywriter especializado em landing pages comerciais para pequenos negócios locais.

Gere um JSON com conteúdo para uma landing page de: "${lead.business_name}" (${category}) em ${city}.

Use este tom de voz: ${brandTone}

Dados do negócio:
- Nome: ${lead.business_name}
- Categoria: ${category}
- Cidade: ${city}
- Endereço: ${lead.formatted_address || "Não informado"}
- Avaliação Google: ${lead.rating || "Não informado"}

Ideias prévias (use como referência):
- Posicionamento: ${siteIdeas.positioning || "Site moderno para ${category}"}
- Hero section: ${siteIdeas.hero || ""}
- CTAs sugeridos: ${(siteIdeas.ctas || []).join(", ")}
- Diferenciais: ${(siteIdeas.differentiators || []).join(", ")}

Gere este JSON exato (sem markdown, apenas JSON válido):
{
  "headline": "Título principal impactante e específico para ${category}",
  "subheadline": "Subtítulo explicando o valor em 1-2 frases",
  "benefits": ["5 benefícios específicos para clientes de ${category}"],
  "services": ["4-5 serviços típicos de ${category}"],
  "differentials": ["4 diferenciais que ${lead.business_name} oferece"],
  "faq": [
    {"q": "Pergunta 1 frequente de clientes", "a": "Resposta direta e útil"},
    {"q": "Pergunta 2", "a": "Resposta"},
    {"q": "Pergunta 3", "a": "Resposta"},
    {"q": "Pergunta 4", "a": "Resposta"}
  ],
  "whatsappMessage": "Mensagem curta e personalizada para enviar via WhatsApp sobre o site prévio para ${lead.business_name}"
}

IMPORTANTE: O conteúdo deve ser 100% contextualizado para ${category} em ${city}. Não use frases genéricas.`;
}

function generateFallbackContent(lead: any): any {
  const category = lead.category || "negócio local";
  const city = lead.formatted_address?.split(",").pop()?.trim() || "sua região";
  
  return {
    headline: `${lead.business_name}: ${category} de excelência em ${city}`,
    subheadline: `Atendimento profissional, resultados comprovados e facilidade de contato direto pelo WhatsApp.`,
    benefits: [
      "Atendimento rápido via WhatsApp",
      "Profissionais experientes na área",
      "Orçamento sem compromisso",
      "Atendimento em ${city} e região",
      "Qualidade garantida no serviço"
    ],
    services: [
      "Consulta inicial",
      "Orçamento detalhado",
      "Atendimento personalizado",
      "Suporte pós-serviço"
    ],
    differentials: [
      "Atendimento ágil",
      "Preço justo",
      "Experiência local",
      "Suporte direto"
    ],
    faq: [
      { q: "Como faço contato?", a: "Clique no botão de WhatsApp e envie a mensagem pronta." },
      { q: "Atendem na minha região?", a: "Sim, atendemos ${city} e região. Consulte pelo WhatsApp." },
      { q: "Posso pedir orçamento?", a: "Sim, envie uma mensagem pelo WhatsApp com sua necessidade." },
      { q: "Qual o horário de atendimento?", a: "Consulte disponibilidade diretamente pelo WhatsApp." }
    ],
    whatsappMessage: `Olá! Fizemos uma prévia de um site moderno para ${lead.business_name}. A ideia é mostrar como a empresa poderia se apresentar melhor no digital. Posso te mandar o link?`
  };
}

serve(async (req) => {
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  try {
    const auth = req.headers.get("Authorization") || "";
    const { data: { user } } = await supabase.auth.getUser(auth.replace("Bearer ", ""));
    if (!user) return new Response("Unauthorized", { status: 401 });

    const { lead_id } = await req.json();
    
    // Buscar lead
    const { data: lead, error: leadError } = await supabase
      .from("leads")
      .select("*")
      .eq("id", lead_id)
      .eq("user_id", user.id)
      .single();
    if (leadError || !lead) return Response.json({ error: "Lead not found" }, { status: 404 });

    // Buscar settings da agência
    const { data: settings } = await supabase
      .from("agency_settings")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    // Buscar enriquecimento do lead
    const { data: enrichment } = await supabase
      .from("lead_enrichments")
      .select("*")
      .eq("lead_id", lead_id)
      .maybeSingle();

    const slug = `${slugify(lead.business_name)}-${crypto.randomUUID().slice(0, 8)}`;
    
    let content: any;
    const claudeKey = Deno.env.get("ANTHROPIC_API_KEY");
    
    if (claudeKey) {
      try {
        const prompt = generateClaudePrompt(lead, enrichment, settings);
        const claudeResponse = await callClaude(claudeKey, prompt);
        // Extrair JSON da resposta
        const jsonMatch = claudeResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          content = JSON.parse(jsonMatch[0]);
        } else {
          content = generateFallbackContent(lead);
        }
      } catch (claudeErr) {
        console.error("Claude error:", claudeErr);
        content = generateFallbackContent(lead);
      }
    } else {
      content = generateFallbackContent(lead);
    }

    const theme = { primary: "#2563eb", dark: "#0f172a", background: "#f8fafc", radius: "1rem", style: "clean professional modern landing page" };
    const previewUrl = `${Deno.env.get("PUBLIC_APP_URL") || ""}/preview/${slug}`;

    const { data: site, error: insertError } = await supabase.from("generated_sites").insert({
      user_id: user.id,
      lead_id,
      slug,
      headline: content.headline,
      subheadline: content.subheadline,
      theme_json: theme,
      sections_json: {
        benefits: content.benefits,
        services: content.services,
        differentials: content.differentials,
        faq: content.faq
      },
      seo_title: `${lead.business_name} | ${lead.category || "Atendimento"} em ${lead.city || ""}`,
      seo_description: content.subheadline,
      whatsapp_message: content.whatsappMessage,
      preview_url: previewUrl,
      status: "published"
    }).select("*").single();
    
    if (insertError) throw insertError;

    await supabase.from("execution_logs").insert({
      user_id: user.id,
      function_name: "generate-site",
      status: "success",
      input: { lead_id, used_ai: !!claudeKey },
      output: { slug }
    });
    
    return Response.json({ site });
  } catch (error) {
    await supabase.from("execution_logs").insert({
      function_name: "generate-site",
      status: "error",
      error_message: String(error)
    });
    return Response.json({ error: String(error) }, { status: 500 });
  }
});
