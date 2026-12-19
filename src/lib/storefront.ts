import { queryOptions } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { getStorefront } from "./store.functions";

export type Category = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  sort_order: number;
};

export type Product = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string;
  price_inr: number | null;
  in_stock: boolean;
  is_featured: boolean;
  is_placeholder: boolean;
  images: string[];
  spin_images: string[];
};

export type StoreSettings = {
  contact_primary: string;
  contact_secondary: string;
  whatsapp_number: string;
  shipping_charge: number | null;
  announcement: string;
  hero_heading: string;
  hero_subheading: string;
};

export type Storefront = { settings: StoreSettings; categories: Category[]; products: Product[] };

/** A 360° view needs at least this many photos taken around the bat. */
export const MIN_SPIN_FRAMES = 8;

export const storefrontQuery = queryOptions({
  queryKey: ["storefront"],
  queryFn: () => getStorefront(),
  staleTime: 30_000,
});

const rootApi = getRouteApi("__root__");
export function useStorefront(): Storefront {
  return rootApi.useLoaderData();
}

/** Product photos live in private storage and are served through the app. */
export function productImageUrl(path: string): string {
  if (path.startsWith("data:") || path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  return `/api/public/product-image/${path.split("/").map(encodeURIComponent).join("/")}`;
}

export function canOrder(p: Product): boolean {
  return p.in_stock && p.price_inr !== null;
}

const META_RE = /\n?<!--kpn:(\{[^\n]*\})-->\s*$/;

export type ProductMeta = {
  description: string;
  mrpInr: number | null;
  stockQty: number | null;
  specs: string;
};

/** Extracts optional MRP, stock count, and specs stored with a product description. */
export function parseProductMeta(rawDescription: string): ProductMeta {
  const match = META_RE.exec(rawDescription);
  if (!match?.[1]) {
    return { description: rawDescription, mrpInr: null, stockQty: null, specs: "" };
  }
  const cleanDescription = rawDescription.slice(0, match.index).trimEnd();
  try {
    const parsed = JSON.parse(match[1]) as { mrp?: unknown; stock?: unknown; specs?: unknown };
    const mrpInr =
      typeof parsed.mrp === "number" && Number.isInteger(parsed.mrp) && parsed.mrp > 0
        ? parsed.mrp
        : null;
    const stockQty =
      typeof parsed.stock === "number" && Number.isInteger(parsed.stock) && parsed.stock >= 0
        ? parsed.stock
        : null;
    const specs = typeof parsed.specs === "string" ? parsed.specs.trim() : "";
    return { description: cleanDescription, mrpInr, stockQty, specs };
  } catch {
    return { description: cleanDescription, mrpInr: null, stockQty: null, specs: "" };
  }
}

export function formatProductDescription(args: {
  description: string;
  mrpInr: number | null;
  stockQty: number | null;
  specs: string;
}): string {
  const clean = args.description.replace(META_RE, "").trim();
  const payload: { mrp?: number; stock?: number; specs?: string } = {};
  if (args.mrpInr !== null && Number.isInteger(args.mrpInr) && args.mrpInr > 0) {
    payload.mrp = args.mrpInr;
  }
  if (args.stockQty !== null && Number.isInteger(args.stockQty) && args.stockQty >= 0) {
    payload.stock = args.stockQty;
  }
  if (args.specs.trim()) {
    payload.specs = args.specs.trim();
  }
  if (Object.keys(payload).length === 0) return clean;
  const tag = `<!--kpn:${JSON.stringify(payload)}-->`;
  return clean ? `${clean}\n${tag}` : tag;
}

export function calcDiscountPercent(mrpInr: number | null, offerInr: number | null): number | null {
  if (mrpInr === null || offerInr === null || mrpInr <= 0 || offerInr < 0 || offerInr >= mrpInr) {
    return null;
  }
  const pct = Math.round(((mrpInr - offerInr) / mrpInr) * 100);
  return pct > 0 ? pct : null;
}

const STORE_META_RE = /\n?<!--kpn-store:(\{[^\n]*\})-->\s*$/;

/** Strips any legacy metadata suffix from hero_subheading if present. */
export function cleanHeroSubheading(rawHeroSubheading: string): string {
  return rawHeroSubheading.replace(STORE_META_RE, "").trimEnd();
}

export function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "product"
  );
}
