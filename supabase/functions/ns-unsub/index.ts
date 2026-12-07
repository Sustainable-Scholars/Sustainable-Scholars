import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

// One-click unsubscribe for the nurture sequence. The link in every email carries the person's private token.
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

Deno.serve(async (req) => {
  const t = new URL(req.url).searchParams.get("t") ?? "";
  const text = (m: string, status = 200) => new Response(m, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  if (!/^[0-9a-f-]{36}$/i.test(t)) return text("This unsubscribe link is not valid.", 400);
  const { data } = await db.from("ns_enrollments").select("id,email").eq("unsub_token", t).maybeSingle();
  if (!data) return text("This unsubscribe link is not valid.", 404);
  await db.from("ns_unsubs").upsert({ email: data.email });
  await db.from("ns_enrollments").update({ status: "unsubscribed", exit_reason: "unsubscribed", updated_at: new Date().toISOString() }).eq("id", data.id);
  return text("You have been unsubscribed from Sustainable Scholars emails about the Success Circle. You will not receive any more of them.");
});
