import { useQuery } from "@tanstack/react-query";
import { ImagePlus, Pencil, Plus, RefreshCw, Star, Trash2, X } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { removeProductImages, uploadProductImage, type AdminCategory, type AdminProduct } from "@/lib/admin";
import { formatINR } from "@/lib/order";
import { calcDiscountPercent, formatProductDescription, MIN_SPIN_FRAMES, parseProductMeta, productImageUrl, slugify } from "@/lib/storefront";
import { adminQueries, area, btnDanger, btnPrimary, btnQuiet, field, LoadState, PageTitle, Panel, useRefreshStore } from "./shared";

function ImageManager({
  title,
  hint,
  images,
  onChange,
  onRemoved,
}: {
  title: string;
  hint: string;
  images: string[];
  onChange: (next: string[]) => void;
  onRemoved: (path: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const addInput = useRef<HTMLInputElement>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const replaceIndex = useRef<number | null>(null);

  const upload = async (files: FileList | null, replaceAt: number | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    try {
      const paths: string[] = [];
      for (const file of Array.from(files)) paths.push(await uploadProductImage(file));
      if (replaceAt !== null) {
        const old = images[replaceAt];
        const first = paths[0];
        if (old && first) {
          onRemoved(old);
          onChange(images.map((p, i) => (i === replaceAt ? first : p)));
        }
      } else {
        onChange([...images, ...paths]);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <p className="text-sm font-medium">{title}</p>
      <p className="mb-3 text-xs text-muted-foreground">{hint}</p>
      <div className="flex flex-wrap gap-3">
        {images.map((path, i) => (
          <div key={path} className="relative size-24 overflow-hidden rounded-md border border-border">
            <img src={productImageUrl(path)} alt={`${title} ${i + 1}`} className="size-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-background/80">
              <button
                type="button"
                aria-label={`Replace ${title.toLowerCase()} ${i + 1}`}
                className="p-1.5 hover:text-primary"
                onClick={() => {
                  replaceIndex.current = i;
                  replaceInput.current?.click();
                }}
              >
                <RefreshCw className="size-3.5" />
              </button>
              <button
                type="button"
                aria-label={`Remove ${title.toLowerCase()} ${i + 1}`}
                className="p-1.5 hover:text-destructive"
                onClick={() => {
                  onRemoved(path);
                  onChange(images.filter((p) => p !== path));
                }}
              >
                <X className="size-3.5" />
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          disabled={busy}
          onClick={() => addInput.current?.click()}
          className="flex size-24 flex-col items-center justify-center gap-1 rounded-md border border-dashed border-input text-xs text-muted-foreground hover:border-primary hover:text-primary disabled:opacity-50"
        >
          <ImagePlus className="size-5" />
          {busy ? "Uploading..." : "Add photos"}
        </button>
      </div>
      <input
        ref={addInput}
        type="file"
        accept="image/*"
        multiple
        hidden
        aria-label={`Upload ${title.toLowerCase()}`}
        onChange={(e) => {
          void upload(e.target.files, null);
          e.target.value = "";
        }}
      />
      <input
        ref={replaceInput}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          void upload(e.target.files, replaceIndex.current);
          e.target.value = "";
        }}
      />
    </div>
  );
}

function ProductForm({
  product,
  categories,
  onDone,
}: {
  product: AdminProduct | null;
  categories: AdminCategory[];
  onDone: () => void;
}) {
  const refresh = useRefreshStore();
  const initialMeta = parseProductMeta(product?.description ?? "");
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [spin, setSpin] = useState<string[]>(product?.spin_images ?? []);
  const [removed, setRemoved] = useState<string[]>([]);
  const [mrpInput, setMrpInput] = useState<string>(initialMeta.mrpInr !== null ? String(initialMeta.mrpInr) : "");
  const [offerInput, setOfferInput] = useState<string>(product?.price_inr !== null && product?.price_inr !== undefined ? String(product.price_inr) : "");
  const [stockInput, setStockInput] = useState<string>(initialMeta.stockQty !== null ? String(initialMeta.stockQty) : "");
  const [inStock, setInStock] = useState<boolean>(product?.in_stock ?? true);
  const [busy, setBusy] = useState(false);

  const mrpNum = mrpInput.trim() === "" ? null : Number(mrpInput.trim());
  const offerNum = offerInput.trim() === "" ? null : Number(offerInput.trim());
  const previewDiscount =
    mrpNum !== null && offerNum !== null && Number.isInteger(mrpNum) && Number.isInteger(offerNum)
      ? calcDiscountPercent(mrpNum, offerNum)
      : null;

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim();
    const categoryId = String(f.get("category_id") ?? "");
    const priceRaw = offerInput.trim();
    const price = priceRaw === "" ? null : Number(priceRaw);
    const mrpRaw = mrpInput.trim();
    const mrp = mrpRaw === "" ? null : Number(mrpRaw);
    const stockRaw = stockInput.trim();
    const stockQty = stockRaw === "" ? null : Number(stockRaw);

    if (!name) { toast.error("The product needs a name."); return; }
    if (!categoryId) { toast.error("Choose a section / category."); return; }
    if (images.length === 0) { toast.error("Please add at least one product photo."); return; }
    if (price !== null && (!Number.isInteger(price) || price < 0)) {
      toast.error("Offer price must be a whole number of rupees, or empty.");
      return;
    }
    if (mrp !== null && (!Number.isInteger(mrp) || mrp <= 0)) {
      toast.error("MRP price must be a positive whole number of rupees, or empty.");
      return;
    }
    if (mrp !== null && price !== null && price > mrp) {
      toast.error("Offer price cannot be higher than MRP price.");
      return;
    }
    if (stockQty !== null && (!Number.isInteger(stockQty) || stockQty < 0)) {
      toast.error("Stock quantity must be 0 or a positive whole number.");
      return;
    }

    const encodedDescription = formatProductDescription({
      description: String(f.get("description") ?? ""),
      mrpInr: mrp,
      stockQty,
      specs: String(f.get("specs") ?? ""),
    });

    const values = {
      name,
      category_id: categoryId,
      description: encodedDescription,
      price_inr: price,
      in_stock: stockQty !== null ? stockQty > 0 : inStock,
      is_featured: f.get("is_featured") === "on",
      is_placeholder: f.get("is_placeholder") === "on",
      images,
      spin_images: spin,
    };
    setBusy(true);
    const { error } = product
      ? await supabase.from("products").update(values).eq("id", product.id)
      : await supabase
          .from("products")
          .insert({ ...values, slug: `${slugify(name)}-${crypto.randomUUID().slice(0, 6)}` });
    setBusy(false);
    if (error) { toast.error("Could not save the product."); return; }
    await removeProductImages(removed);
    toast.success(product ? "Product saved" : "Product added");
    await refresh();
    onDone();
  };

  return (
    <Panel className="mb-6 border-primary/40">
      <h2 className="mb-5 font-display text-2xl font-bold uppercase">{product ? "Edit product" : "Add new product"}</h2>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Product name
          <input name="name" defaultValue={product?.name ?? ""} maxLength={100} className={field} />
        </label>
        <label className="block text-sm font-medium">
          Section / Category
          <select name="category_id" defaultValue={product?.category_id ?? ""} className={field}>
            <option value="">Choose a section</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          MRP Price (₹)
          <input
            name="mrp"
            value={mrpInput}
            onChange={(e) => setMrpInput(e.target.value)}
            inputMode="numeric"
            placeholder="e.g. 200 (strikethrough)"
            className={field}
          />
        </label>
        <label className="block text-sm font-medium">
          <span className="flex items-center justify-between gap-2">
            <span>Offer Price (₹)</span>
            {previewDiscount !== null ? (
              <span className="rounded-full bg-gold px-2.5 py-0.5 font-display text-xs font-bold uppercase text-primary-foreground">
                {previewDiscount}% OFF
              </span>
            ) : null}
          </span>
          <input
            name="price"
            value={offerInput}
            onChange={(e) => setOfferInput(e.target.value)}
            inputMode="numeric"
            placeholder="e.g. 100 (empty = Price coming soon)"
            className={field}
          />
        </label>
        <label className="block text-sm font-medium">
          Stock quantity
          <input
            name="stock_qty"
            value={stockInput}
            onChange={(e) => {
              const v = e.target.value;
              setStockInput(v);
              const n = Number(v.trim());
              if (v.trim() !== "" && Number.isInteger(n) && n >= 0) {
                setInStock(n > 0);
              }
            }}
            inputMode="numeric"
            placeholder="e.g. 10 (0 = Out of stock)"
            className={field}
          />
        </label>
        <label className="block text-sm font-medium">
          Specs / Short highlight (optional)
          <input
            name="specs"
            defaultValue={initialMeta.specs}
            maxLength={100}
            placeholder="e.g. English Willow · Short Handle · 1180g"
            className={field}
          />
        </label>
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3 pb-2 text-sm sm:col-span-2">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="in_stock"
              checked={inStock}
              onChange={(e) => setInStock(e.target.checked)}
              className="size-4 accent-(--primary)"
            />{" "}
            In stock
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="is_featured" defaultChecked={product?.is_featured ?? false} className="size-4 accent-(--primary)" /> Featured
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="is_placeholder" defaultChecked={product?.is_placeholder ?? false} className="size-4 accent-(--primary)" /> Sample product
          </label>
        </div>
        <label className="block text-sm font-medium sm:col-span-2">
          Description
          <textarea name="description" defaultValue={initialMeta.description} maxLength={2000} className={area} />
        </label>
        <div className="sm:col-span-2">
          <ImageManager
            title="Product photos *"
            hint="Required: add at least 1 photo. Adding 2 or 3+ photos lets customers slide left and right on the product page."
            images={images}
            onChange={setImages}
            onRemoved={(p) => setRemoved((r) => [...r, p])}
          />
        </div>
        <div className="sm:col-span-2">
          <ImageManager
            title="360° photo"
            hint={`Optional. Upload ${MIN_SPIN_FRAMES} or more photos taken around the bat, in order, to switch on the drag-to-rotate view. With fewer, only the normal photo viewer is shown.`}
            images={spin}
            onChange={setSpin}
            onRemoved={(p) => setRemoved((r) => [...r, p])}
          />
        </div>
        <div className="flex gap-3 sm:col-span-2">
          <button type="submit" disabled={busy} className={btnPrimary}>
            {busy ? "Saving..." : product ? "Save product" : "Add product"}
          </button>
          <button type="button" onClick={onDone} className={btnQuiet}>
            Cancel
          </button>
        </div>
      </form>
    </Panel>
  );
}

export function ProductsAdmin() {
  const products = useQuery(adminQueries.products);
  const categories = useQuery(adminQueries.categories);
  const refresh = useRefreshStore();
  const [editing, setEditing] = useState<AdminProduct | "new" | null>(null);

  const remove = async (p: AdminProduct) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    const { error } = await supabase.from("products").delete().eq("id", p.id);
    if (error) { toast.error("Could not delete the product."); return; }
    await removeProductImages([...p.images, ...p.spin_images]);
    toast.success("Product deleted");
    await refresh();
  };
  const toggleFeatured = async (p: AdminProduct) => {
    const { error } = await supabase.from("products").update({ is_featured: !p.is_featured }).eq("id", p.id);
    if (error) { toast.error("Could not update the product."); return; }
    await refresh();
  };

  return (
    <>
      <PageTitle
        title="Products"
        text="Add your real bats here and delete the samples when you're ready."
        action={
          editing === null ? (
            <button type="button" onClick={() => setEditing("new")} className={btnPrimary}>
              <Plus className="size-4" /> Add product
            </button>
          ) : undefined
        }
      />
      {editing !== null && categories.data ? (
        <ProductForm
          key={editing === "new" ? "new" : editing.id}
          product={editing === "new" ? null : editing}
          categories={categories.data}
          onDone={() => setEditing(null)}
        />
      ) : null}
      <LoadState pending={products.isPending} error={products.error} />
      {products.data?.length === 0 ? <p className="text-sm text-muted-foreground">No products yet.</p> : null}
      <div className="space-y-3">
        {(products.data ?? []).map((p) => {
          const meta = parseProductMeta(p.description);
          const pct = calcDiscountPercent(meta.mrpInr, p.price_inr);
          const stockText = !p.in_stock
            ? "Out of stock"
            : meta.stockQty !== null
              ? `In stock (${meta.stockQty})`
              : "In stock";
          return (
          <div key={p.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-xl border border-border bg-card p-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
            <div className="size-16 shrink-0 overflow-hidden rounded-md bg-surface">
              {p.images[0] ? <img src={productImageUrl(p.images[0])} alt="" className="size-full object-cover" /> : null}
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold">{p.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {categories.data?.find((c) => c.id === p.category_id)?.name} ·{" "}
                {p.price_inr !== null ? formatINR(p.price_inr) : "No price yet"}
                {meta.mrpInr !== null && p.price_inr !== null && meta.mrpInr > p.price_inr ? (
                  <>
                    {" "}
                    <span className="line-through">{formatINR(meta.mrpInr)}</span>
                  </>
                ) : null}
                {pct !== null ? ` (${pct}% OFF)` : ""} · {stockText}
                {p.is_placeholder ? " · Sample" : ""}
              </p>
            </div>
            <div className="col-span-2 flex gap-2 sm:col-span-1">
              <button
                type="button"
                onClick={() => void toggleFeatured(p)}
                aria-pressed={p.is_featured}
                aria-label={`${p.is_featured ? "Remove" : "Mark"} ${p.name} ${p.is_featured ? "from" : "as"} featured`}
                className={`${btnQuiet} px-3 ${p.is_featured ? "border-gold text-gold" : ""}`}
              >
                <Star className={`size-4 ${p.is_featured ? "fill-current" : ""}`} />
              </button>
              <button type="button" onClick={() => setEditing(p)} className={`${btnQuiet} px-3`} aria-label={`Edit ${p.name}`}>
                <Pencil className="size-4" />
              </button>
              <button type="button" onClick={() => void remove(p)} className={`${btnDanger} px-3`} aria-label={`Delete ${p.name}`}>
                <Trash2 className="size-4" />
              </button>
            </div>
          </div>
          );
        })}
      </div>
    </>
  );
}
