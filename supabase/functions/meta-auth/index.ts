import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

// Reconnects the Facebook Page with the permissions the Facebook comment bot needs (and the Instagram ones it already uses).
//   GET /meta-auth            -> sends the Page owner to Facebook's login and consent screen
//   GET /meta-auth?code=...   -> Facebook sends them back here; the code is exchanged for a long-lived token and a Page token that never
//                                expires, which is saved in ig_settings.fb_page_token (nobody ever sees the token).
// Secret: META_APP_SECRET (Supabase > Edge Functions > Secrets). The app id is public.
// Add this function's URL as a Valid OAuth Redirect URI in the Meta app (Facebook Login settings).

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const GRAPH = "https://graph.facebook.com/v21.0";
const APP_ID = Deno.env.get("META_APP_ID") ?? "1750057199438380";
const APP_SECRET = Deno.env.get("META_APP_SECRET");
const REDIRECT = `${Deno.env.get("SUPABASE_URL")}/functions/v1/meta-auth`;
const SCOPES = [
  "pages_show_list", "pages_read_engagement", "pages_read_user_content", "pages_manage_engagement", "pages_messaging", "pages_manage_metadata",
  "instagram_basic", "instagram_manage_comments", "instagram_manage_messages", "business_management",
].join(",");

const page = (msg: string, status = 200) =>
  new Response(`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><body style="font-family:Arial;padding:40px;line-height:1.5"><h2>${msg}</h2>`, { status, headers: { "Content-Type": "text/html" } });

Deno.serve(async (req) => {
  const url = new URL(req.url);
  if (!APP_SECRET) return page("The Meta app secret has not been added yet (secret name META_APP_SECRET).", 500);
  const err = url.searchParams.get("error_description") ?? url.searchParams.get("error");
  if (err) return page(`Facebook did not finish the sign-in: ${err}`, 400);

  const code = url.searchParams.get("code");
  if (!code) {
    const state = crypto.randomUUID();
    await db.from("ig_run_log").insert({ job: "oauth_state", detail: { state } });
    const q = new URLSearchParams({ client_id: APP_ID, redirect_uri: REDIRECT, state, response_type: "code", scope: SCOPES });
    return Response.redirect(`https://www.facebook.com/v21.0/dialog/oauth?${q}`, 302);
  }

  // Callback: check the state we issued in the last 10 minutes.
  const state = url.searchParams.get("state") ?? "";
  const { data: st } = await db.from("ig_run_log").select("id,detail").eq("job", "oauth_state").gte("ran_at", new Date(Date.now() - 10 * 60000).toISOString());
  const hit = (st ?? []).find((r: any) => r.detail?.state === state);
  if (!hit) return page("This sign-in link expired or was not started here. Open the connect link again.", 400);
  await db.from("ig_run_log").delete().eq("id", hit.id);

  const get = async (path: string, params: Record<string, string>) => {
    const r = await fetch(`${GRAPH}/${path}?${new URLSearchParams(params)}`);
    const b: any = await r.json().catch(() => ({}));
    if (!r.ok || b.error) throw new Error(b.error?.message ?? `HTTP ${r.status}`);
    return b;
  };
  try {
    const short = await get("oauth/access_token", { client_id: APP_ID, client_secret: APP_SECRET, redirect_uri: REDIRECT, code });
    const long = await get("oauth/access_token", { grant_type: "fb_exchange_token", client_id: APP_ID, client_secret: APP_SECRET, fb_exchange_token: short.access_token });
    const { data: s } = await db.from("ig_settings").select("page_id").eq("id", 1).single();
    const pg = await get(String(s?.page_id), { fields: "id,name,access_token", access_token: long.access_token });
    if (!pg.access_token) return page("Connected, but Facebook did not give access to the Sustainable Scholars Page. Log in as an admin of the Page and tick the Page when asked.", 400);
    const dbg = await get("debug_token", { input_token: pg.access_token, access_token: pg.access_token });
    const scopes: string[] = dbg.data?.scopes ?? [];
    await db.from("ig_settings").update({ fb_page_token: pg.access_token, updated_at: new Date().toISOString() }).eq("id", 1);
    const need = ["pages_read_user_content", "pages_manage_engagement", "pages_messaging"].filter((x) => !scopes.includes(x));
    return page(need.length
      ? `Connected, but these permissions were not granted: ${need.join(", ")}. Open the connect link again and approve everything it asks for.`
      : `Facebook is connected for "${pg.name}". The comment bot will start answering comments within 5 minutes. You can close this tab.`);
  } catch (e) {
    return page(`Something went wrong: ${(e instanceof Error ? e.message : String(e)).replace(/access_token=[^&\s]+/g, "")}`, 500);
  }
});
