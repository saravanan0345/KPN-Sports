import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED_EXT = new Set(["jpg", "jpeg", "png", "webp", "gif", "avif"]);

function getSupabasePublicEnv() {
  const url = process.env["SUPABASE_URL"] || import.meta.env["VITE_SUPABASE_URL"];
  const key =
    process.env["SUPABASE_PUBLISHABLE_KEY"] || import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  return { url, key };
}

async function verifyAdminToken(request: Request): Promise<boolean> {
  const authHeader = request.headers.get("authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) return false;
  const token = authHeader.slice(7).trim();
  if (!token) return false;

  const { url, key } = getSupabasePublicEnv();
  if (!url || !key) return false;

  const supabase = createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });

  const { data: userData, error: userErr } = await supabase.auth.getUser(token);
  if (userErr || !userData.user) {
    console.warn("[admin-upload] getUser failed:", userErr?.message);
    return false;
  }

  const { data: isAdmin, error: roleErr } = await supabase.rpc("has_role", {
    _user_id: userData.user.id,
    _role: "admin",
  });
  if (roleErr) {
    console.warn("[admin-upload] has_role failed:", roleErr.message);
    return false;
  }
  return isAdmin === true;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export const Route = createFileRoute("/api/admin/product-image")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const ok = await verifyAdminToken(request);
        if (!ok) return json({ error: "Admin sign-in required." }, 401);

        let form: FormData;
        try {
          form = await request.formData();
        } catch {
          return json({ error: "Invalid upload request." }, 400);
        }

        const file = form.get("file");
        if (!(file instanceof File)) {
          return json({ error: "No image file provided." }, 400);
        }
        if (!file.type.startsWith("image/")) {
          return json({ error: `${file.name} is not an image.` }, 400);
        }
        if (file.size > MAX_BYTES) {
          return json({ error: `${file.name} is larger than 8 MB.` }, 400);
        }

        const rawExt = (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
        const ext = ALLOWED_EXT.has(rawExt) ? rawExt : "jpg";
        const filename = `${crypto.randomUUID()}.${ext}`;

        if (process.env["SUPABASE_URL"] && process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { error } = await supabaseAdmin.storage
            .from("product-images")
            .upload(filename, file, { contentType: file.type, cacheControl: "31536000" });
          if (error) return json({ error: error.message }, 500);
          return json({ path: filename });
        }

        if (process.env["VERCEL"]) {
          return json({ fallback: "inline" }, 422);
        }

        try {
          const { mkdir, writeFile } = await import("node:fs/promises");
          const { resolve } = await import("node:path");
          const dir = resolve(process.cwd(), "public", "uploads");
          await mkdir(dir, { recursive: true });
          const bytes = new Uint8Array(await file.arrayBuffer());
          await writeFile(resolve(dir, filename), bytes);
          return json({ path: `uploads/${filename}` });
        } catch (err) {
          console.error("[admin-upload]", err);
          return json({ fallback: "inline" }, 422);
        }
      },
      DELETE: async ({ request }) => {
        const ok = await verifyAdminToken(request);
        if (!ok) return json({ error: "Admin sign-in required." }, 401);

        const body = (await request.json().catch(() => null)) as { paths?: unknown } | null;
        if (!body || !Array.isArray(body.paths)) {
          return json({ error: "Invalid request." }, 400);
        }

        const { unlink } = await import("node:fs/promises");
        const { resolve, basename } = await import("node:path");
        for (const p of body.paths) {
          if (typeof p === "string" && /^uploads\/[A-Za-z0-9-]+\.[a-z0-9]{2,5}$/.test(p)) {
            await unlink(resolve(process.cwd(), "public", "uploads", basename(p))).catch(() => {});
          }
        }
        return json({ ok: true });
      },
    },
  },
});
