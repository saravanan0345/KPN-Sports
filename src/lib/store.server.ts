import { createClient } from "@supabase/supabase-js";
import type { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { computeTotals, type OrderLine, type orderInputSchema } from "./order";
import type { Storefront } from "./storefront";

function getPublicSupabaseConfig() {
  const url = process.env["SUPABASE_URL"] || import.meta.env["VITE_SUPABASE_URL"];
  const key =
    process.env["SUPABASE_PUBLISHABLE_KEY"] || import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  return { url, key };
}

function publicClient(timeoutMs?: number) {
  const { url, key } = getPublicSupabaseConfig();
  if (!url || !key) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY.");
  }
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      // Opaque sb_ keys are not JWTs: send only apikey.
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        const signal =
          init?.signal ?? (timeoutMs ? AbortSignal.timeout(timeoutMs) : undefined);
        return fetch(input, { ...init, headers: h, ...(signal ? { signal } : {}) });
      },
    },
  });
}

const FALLBACK_STOREFRONT: Storefront = {
  settings: {
    contact_primary: "6381574175",
    contact_secondary: "9361676840",
    whatsapp_number: "916381574175",
    shipping_charge: null,
    announcement: "🏏 ALL OVER INDIA DELIVERY AVAILABLE",
    hero_heading: "UNLEASH THE POWER OF YOUR BAT",
    hero_subheading: "Premium Cricket Bats. Built for Every Powerful Shot.",
  },
  categories: [
    {
      id: "00000000-0000-0000-0000-0000000000a1",
      slug: "triple-blade",
      name: "Triple Blade",
      tagline: "Premium Triple Blade Cricket Bats",
      description: "Our Triple Blade collection of cricket bats.",
      sort_order: 1,
    },
    {
      id: "00000000-0000-0000-0000-0000000000a2",
      slug: "double-blade",
      name: "Double Blade",
      tagline: "Premium Double Blade Cricket Bats",
      description: "Our Double Blade collection of cricket bats.",
      sort_order: 2,
    },
    {
      id: "00000000-0000-0000-0000-0000000000a3",
      slug: "player-edition",
      name: "Player Edition",
      tagline: "Exclusive Player Edition Cricket Bats",
      description: "Our exclusive Player Edition collection of cricket bats.",
      sort_order: 3,
    },
  ],
  products: [
    {
      id: "00000000-0000-0000-0000-000000000101",
      category_id: "00000000-0000-0000-0000-0000000000a1",
      name: "Sample Triple Blade Bat 1",
      slug: "sample-triple-blade-bat-1",
      description:
        "This is a sample product. The real name, photos, price and description will be added soon.",
      price_inr: null,
      in_stock: true,
      is_featured: true,
      is_placeholder: true,
      images: [],
      spin_images: [],
    },
    {
      id: "00000000-0000-0000-0000-000000000102",
      category_id: "00000000-0000-0000-0000-0000000000a1",
      name: "Sample Triple Blade Bat 2",
      slug: "sample-triple-blade-bat-2",
      description:
        "This is a sample product. The real name, photos, price and description will be added soon.",
      price_inr: null,
      in_stock: true,
      is_featured: false,
      is_placeholder: true,
      images: [],
      spin_images: [],
    },
    {
      id: "00000000-0000-0000-0000-000000000103",
      category_id: "00000000-0000-0000-0000-0000000000a2",
      name: "Sample Double Blade Bat 1",
      slug: "sample-double-blade-bat-1",
      description:
        "This is a sample product. The real name, photos, price and description will be added soon.",
      price_inr: null,
      in_stock: true,
      is_featured: true,
      is_placeholder: true,
      images: [],
      spin_images: [],
    },
    {
      id: "00000000-0000-0000-0000-000000000104",
      category_id: "00000000-0000-0000-0000-0000000000a2",
      name: "Sample Double Blade Bat 2",
      slug: "sample-double-blade-bat-2",
      description:
        "This is a sample product. The real name, photos, price and description will be added soon.",
      price_inr: null,
      in_stock: true,
      is_featured: false,
      is_placeholder: true,
      images: [],
      spin_images: [],
    },
    {
      id: "00000000-0000-0000-0000-000000000105",
      category_id: "00000000-0000-0000-0000-0000000000a3",
      name: "Sample Player Edition Bat 1",
      slug: "sample-player-edition-bat-1",
      description:
        "This is a sample product. The real name, photos, price and description will be added soon.",
      price_inr: null,
      in_stock: true,
      is_featured: true,
      is_placeholder: true,
      images: [],
      spin_images: [],
    },
    {
      id: "00000000-0000-0000-0000-000000000106",
      category_id: "00000000-0000-0000-0000-0000000000a3",
      name: "Sample Player Edition Bat 2",
      slug: "sample-player-edition-bat-2",
      description:
        "This is a sample product. The real name, photos, price and description will be added soon.",
      price_inr: null,
      in_stock: true,
      is_featured: false,
      is_placeholder: true,
      images: [],
      spin_images: [],
    },
  ],
};

const PRODUCT_COLUMNS =
  "id, category_id, name, slug, description, price_inr, in_stock, is_featured, is_placeholder, images, spin_images";

export async function fetchStorefront(): Promise<Storefront> {
  try {
    const db = publicClient(5000);
    const [settings, categories, products] = await Promise.all([
      db
        .from("store_settings")
        .select(
          "contact_primary, contact_secondary, whatsapp_number, shipping_charge, announcement, hero_heading, hero_subheading",
        )
        .eq("id", 1)
        .single(),
      db
        .from("categories")
        .select("id, slug, name, tagline, description, sort_order")
        .order("sort_order"),
      db.from("products").select(PRODUCT_COLUMNS).order("created_at").order("id"),
    ]);
    if (settings.error) throw new Error(settings.error.message);
    if (categories.error) throw new Error(categories.error.message);
    if (products.error) throw new Error(products.error.message);
    return { settings: settings.data, categories: categories.data, products: products.data };
  } catch (err) {
    console.warn("[storefront] Falling back to default seed data:", err);
    return FALLBACK_STOREFRONT;
  }
}

export type PlacedOrder = {
  orderNumber?: string;
  createdAt: string;
  lines: OrderLine[];
  subtotal: number;
  shipping: number | null;
  total: number;
};

export type PlaceOrderResult = { ok: true; order: PlacedOrder } | { ok: false; error: string };

/**
 * Records an order from the public checkout. Prices, stock and shipping are read
 * from the database here, never taken from the browser.
 */
export async function createOrder(
  input: z.infer<typeof orderInputSchema>,
): Promise<PlaceOrderResult> {
  const db = publicClient();
  const ids = [...new Set(input.items.map((i) => i.productId))];
  const [products, categories, settings] = await Promise.all([
    db.from("products").select("id, name, category_id, price_inr, in_stock").in("id", ids),
    db.from("categories").select("id, name"),
    db.from("store_settings").select("shipping_charge").eq("id", 1).single(),
  ]);
  if (products.error || categories.error || settings.error) {
    console.error(products.error ?? categories.error ?? settings.error);
    return { ok: false, error: "We could not prepare your order. Please try again." };
  }

  const quantities = new Map<string, number>();
  for (const item of input.items) {
    quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  }

  const rows: (OrderLine & { productId: string })[] = [];
  for (const [productId, quantity] of quantities) {
    const product = products.data.find((p) => p.id === productId);
    if (!product) return { ok: false, error: "A bat in your order is no longer available." };
    if (!product.in_stock) return { ok: false, error: `${product.name} is out of stock.` };
    if (product.price_inr === null) {
      return { ok: false, error: `${product.name} does not have a price yet.` };
    }
    rows.push({
      productId,
      name: product.name,
      category: categories.data.find((c) => c.id === product.category_id)?.name ?? "",
      unitPrice: product.price_inr,
      quantity: Math.min(quantity, 20),
    });
  }

  const totals = computeTotals(rows, settings.data.shipping_charge);
  const c = input.customer;
  const lineItems = rows.map(({ productId: _id, ...line }) => line);

  // If backend service-role order storage is not configured (e.g. local zip),
  // still allow WhatsApp order preparation without failing checkout.
  if (!process.env["SUPABASE_URL"] || !process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
    console.warn("[orders] SUPABASE_SERVICE_ROLE_KEY not set; preparing WhatsApp order without DB record.");
    return {
      ok: true,
      order: {
        createdAt: new Date().toISOString(),
        lines: lineItems,
        ...totals,
      },
    };
  }

  // The checkout is public, so the insert runs with the server's own access.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const order = await supabaseAdmin
    .from("orders")
    .insert({
      customer_name: c.fullName || "Guest Customer",
      mobile: c.mobile || "",
      house_no: "-",
      street: c.deliveryAddress,
      locality: "-",
      city: "-",
      state: "-",
      pin_code: "-",
      landmark: c.email || null,
      subtotal: totals.subtotal,
      shipping_charge: totals.shipping,
      total: totals.total,
    })
    .select("id, order_number, created_at")
    .single();
  if (order.error) {
    console.error(order.error);
    return { ok: false, error: "We could not prepare your order. Please try again." };
  }

  const items = await supabaseAdmin.from("order_items").insert(
    rows.map((r) => ({
      order_id: order.data.id,
      product_id: r.productId,
      product_name: r.name,
      category_name: r.category,
      unit_price: r.unitPrice,
      quantity: r.quantity,
    })),
  );
  if (items.error) {
    console.error(items.error);
    await supabaseAdmin.from("orders").delete().eq("id", order.data.id);
    return { ok: false, error: "We could not prepare your order. Please try again." };
  }

  return {
    ok: true,
    order: {
      orderNumber: order.data.order_number,
      createdAt: order.data.created_at,
      lines: lineItems,
      ...totals,
    },
  };
}

const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

export async function downloadProductImage(path: string): Promise<Blob | null> {
  if (path.startsWith("uploads/")) {
    try {
      const { readFile } = await import("node:fs/promises");
      const { resolve, basename } = await import("node:path");
      const filename = basename(path);
      const buf = await readFile(resolve(process.cwd(), "public", "uploads", filename));
      const ext = filename.split(".").pop()?.toLowerCase() ?? "jpg";
      return new Blob([buf], { type: MIME_BY_EXT[ext] ?? "application/octet-stream" });
    } catch {
      return null;
    }
  }
  if (!process.env["SUPABASE_URL"] || !process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
    return null;
  }
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.storage.from("product-images").download(path);
  if (error) return null;
  return data;
}
