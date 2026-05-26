import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const leadId = url.searchParams.get("leadId");

  if (!leadId) {
    return NextResponse.json({ error: "leadId is required" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  const { data, error } = await supabase.functions.invoke("generate-site", {
    body: { lead_id: leadId },
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const slug = data?.site?.slug;
  if (!slug) {
    return NextResponse.json({ error: "Site was not generated" }, { status: 500 });
  }

  return NextResponse.redirect(new URL(`/preview/${slug}`, request.url));
}
