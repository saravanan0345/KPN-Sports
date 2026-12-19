import { Link } from "@tanstack/react-router";
import { formatINR } from "@/lib/order";
import { calcDiscountPercent, parseProductMeta, productImageUrl, type Product } from "@/lib/storefront";
import { BatPlaceholder } from "./icons";

export function ProductCard({ product, categoryName }: { product: Product; categoryName: string }) {
  const image = product.images[0];
  const meta = parseProductMeta(product.description);
  const discountPct = calcDiscountPercent(meta.mrpInr, product.price_inr);
  const stockLabel = !product.in_stock
    ? "Out of stock"
    : meta.stockQty !== null
      ? `In stock (${meta.stockQty})`
      : "In stock";

  return (
    <Link
      to="/products/$slug"
      params={{ slug: product.slug }}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-(--shadow-card) transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/60 hover:shadow-(--shadow-glow)"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface">
        {image ? (
          <img
            src={productImageUrl(image)}
            alt={product.name}
            loading="lazy"
            className="size-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <BatPlaceholder />
        )}
        {product.is_placeholder ? (
          <span className="absolute left-3 top-3 rounded bg-gold px-2 py-1 font-display text-xs font-bold uppercase tracking-widest text-primary-foreground">
            Sample product
          </span>
        ) : null}
        {discountPct !== null ? (
          <span className="absolute right-3 top-3 rounded-full bg-gold px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-primary-foreground">
            {discountPct}% OFF
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="font-display text-xs font-semibold uppercase tracking-[0.25em] text-primary">
          {categoryName}
        </p>
        <h3 className="font-display text-2xl font-bold uppercase leading-tight">{product.name}</h3>
        {meta.specs ? <p className="line-clamp-1 text-xs text-muted-foreground">{meta.specs}</p> : null}
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
          <div className="flex flex-wrap items-baseline gap-2">
            <p className="font-display text-2xl font-bold">
              {product.price_inr !== null ? (
                formatINR(product.price_inr)
              ) : (
                <span className="text-base font-semibold uppercase tracking-wider text-muted-foreground">
                  Price coming soon
                </span>
              )}
            </p>
            {meta.mrpInr !== null && product.price_inr !== null && meta.mrpInr > product.price_inr ? (
              <span className="text-sm text-muted-foreground line-through">
                {formatINR(meta.mrpInr)}
              </span>
            ) : null}
          </div>
          <span
            className={`shrink-0 text-xs font-semibold uppercase tracking-wider ${product.in_stock ? "text-success" : "text-destructive"}`}
          >
            {stockLabel}
          </span>
        </div>
      </div>
    </Link>
  );
}

export function ProductGrid({
  products,
  categoryNames,
}: {
  products: Product[];
  categoryNames: Map<string, string>;
}) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} categoryName={categoryNames.get(p.category_id) ?? ""} />
      ))}
    </div>
  );
}
