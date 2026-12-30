export default async function keepSupabaseAlive(): Promise<Response> {
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error("[keep-supabase-alive] Variabili d'ambiente Supabase mancanti.");
    return new Response("Missing Supabase env vars", { status: 500 });
  }

  const baseUrl = supabaseUrl.replace(/\/$/, "");
  const pingUrl = `${baseUrl}/rest/v1/_keep_alive?select=id&limit=1`;

  try {
    const response = await fetch(pingUrl, {
      method: "GET",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
    });

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      console.error(
        `[keep-supabase-alive] Ping fallito (HTTP ${response.status}): ${body}`
      );
      return new Response(`Supabase ping failed: ${response.status}`, {
        status: response.status,
      });
    }

    console.log("[keep-supabase-alive] Ping riuscito.");
    return new Response("OK", { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[keep-supabase-alive] Errore di rete: ${message}`);
    return new Response(`Network error: ${message}`, { status: 500 });
  }
}
