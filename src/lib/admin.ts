import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

/** The admin signs in with a username; sign-in itself needs an email, so the username maps to one. */
export const ADMIN_EMAIL_DOMAIN = "kpnsports.local";
export function usernameToEmail(username: string): string {
  const u = username.trim().toLowerCase();
  return u.includes("@") ? u : `${u.replace(/[^a-z0-9._-]/g, "")}@${ADMIN_EMAIL_DOMAIN}`;
}

export type OrderStatus = Database["public"]["Enums"]["order_status"];
export const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export type AdminProduct = Database["public"]["Tables"]["products"]["Row"];
export type AdminCategory = Database["public"]["Tables"]["categories"]["Row"];
export type AdminSettings = Database["public"]["Tables"]["store_settings"]["Row"];
export type AdminOrder = Database["public"]["Tables"]["orders"]["Row"] & {
  order_items: Database["public"]["Tables"]["order_items"]["Row"][];
};

export async function isCurrentUserAdmin(): Promise<boolean> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return false;
  const { data, error } = await supabase.rpc("has_role", {
    _user_id: userData.user.id,
    _role: "admin",
  });
  return !error && data === true;
}

const BUCKET = "product-images";
const MAX_BYTES = 8 * 1024 * 1024;

async function compressImageToDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  try {
    const maxDim = 900;
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not process image.");
    ctx.drawImage(bitmap, 0, 0, width, height);
    return canvas.toDataURL("image/jpeg", 0.8);
  } finally {
    bitmap.close();
  }
}

/** Uploads one photo and returns its stored path. Verified server-side as admin. */
export async function uploadProductImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error(`${file.name} is not an image`);
  if (file.size > MAX_BYTES) throw new Error(`${file.name} is larger than 8 MB`);
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) throw new Error("Please sign in again before uploading images.");
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/admin/product-image", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const payload = (await res.json().catch(() => null)) as {
    path?: string;
    error?: string;
    fallback?: string;
  } | null;
  if (res.status === 422 && payload?.fallback === "inline") {
    return compressImageToDataUrl(file);
  }
  if (!res.ok || !payload?.path) {
    throw new Error(payload?.error || "Could not upload image");
  }
  return payload.path;
}

export async function removeProductImages(paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  const localPaths = paths.filter((p) => p.startsWith("uploads/"));
  const remotePaths = paths.filter(
    (p) => !p.startsWith("uploads/") && !p.startsWith("data:") && !p.startsWith("http"),
  );
  if (localPaths.length > 0) {
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;
    if (token) {
      await fetch("/api/admin/product-image", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ paths: localPaths }),
      }).catch(() => {});
    }
  }
  if (remotePaths.length > 0) {
    await supabase.storage.from(BUCKET).remove(remotePaths);
  }
}
