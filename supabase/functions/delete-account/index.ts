import { createClient } from "@supabase/supabase-js";
import { cors } from "../_shared/http.ts";
Deno.serve(async (req) => {
  let headers: HeadersInit;
  try {
    headers = cors(req);
  } catch {
    return new Response("Forbidden", { status: 403 });
  }
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "POST")
    return new Response("Method not allowed", { status: 405, headers });
  const token = req.headers.get("Authorization");
  if (!token)
    return Response.json(
      { error: "Sign in required" },
      { status: 401, headers },
    );
  const url = Deno.env.get("SUPABASE_URL")!;
  const client = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: token } },
    auth: { persistSession: false },
  });
  const {
    data: { user },
    error,
  } = await client.auth.getUser();
  if (error || !user)
    return Response.json(
      { error: "Invalid session" },
      { status: 401, headers },
    );
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });
  const { error: deleted } = await admin.auth.admin.deleteUser(user.id);
  return Response.json(
    deleted ? { error: "Account deletion failed" } : { deleted: true },
    { status: deleted ? 500 : 200, headers },
  );
});
