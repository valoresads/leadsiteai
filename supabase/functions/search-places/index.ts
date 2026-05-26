import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  try {
    const auth = req.headers.get("Authorization") || "";
    const { data: { user } } = await supabase.auth.getUser(auth.replace("Bearer ", ""));
    if (!user) return new Response("Unauthorized", { status: 401 });

    const body = await req.json();
    const query = `${body.category} em ${body.city} ${body.state}`;
    const url = new URL("https://maps.googleapis.com/maps/api/place/textsearch/json");
    url.searchParams.set("query", query);
    url.searchParams.set("key", Deno.env.get("GOOGLE_PLACES_API_KEY")!);
    url.searchParams.set("language", "pt-BR");

    const response = await fetch(url);
    const payload = await response.json();
    const places = (payload.results || []).slice(0, Number(body.max_results || 20));

    const leads = [];
    for (const place of places) {
      const detailsUrl = new URL("https://maps.googleapis.com/maps/api/place/details/json");
      detailsUrl.searchParams.set("place_id", place.place_id);
      detailsUrl.searchParams.set("fields", "formatted_phone_number,international_phone_number,website,url");
      detailsUrl.searchParams.set("key", Deno.env.get("GOOGLE_PLACES_API_KEY")!);
      detailsUrl.searchParams.set("language", "pt-BR");
      const details = await fetch(detailsUrl).then((r) => r.json()).catch(() => ({ result: {} }));
      const phone = details.result?.international_phone_number || details.result?.formatted_phone_number || null;
      const website = details.result?.website || null;
      const baseScore = website ? 35 : 70;
      leads.push({
        user_id: user.id,
        campaign_id: body.campaign_id || null,
        place_id: place.place_id,
        business_name: place.name,
        category: body.category,
        formatted_address: place.formatted_address,
        phone,
        website,
        google_maps_url: details.result?.url || `https://www.google.com/maps/place/?q=place_id:${place.place_id}`,
        rating: place.rating || null,
        user_rating_count: place.user_ratings_total || null,
        business_status: place.business_status || null,
        has_website: Boolean(website),
        has_phone: Boolean(phone),
        opportunity_score: Math.min(95, Math.round(baseScore + (place.rating ? Number(place.rating) * 4 : 0) + (place.user_ratings_total > 50 ? 8 : 0))),
      });
    }

    if (leads.length) await supabase.from("leads").upsert(leads, { onConflict: "user_id,place_id" });
    await supabase.from("execution_logs").insert({ user_id: user.id, function_name: "search-places", status: "success", input: body, output: { count: leads.length } });

    return Response.json({ leads });
  } catch (error) {
    await supabase.from("execution_logs").insert({ function_name: "search-places", status: "error", error_message: String(error) });
    return Response.json({ error: String(error) }, { status: 500 });
  }
});
