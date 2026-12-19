import { useQuery } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { AdminCategory } from "@/lib/admin";
import { slugify } from "@/lib/storefront";
import { adminQueries, area, btnDanger, btnPrimary, btnQuiet, field, LoadState, PageTitle, Panel, useRefreshStore } from "./shared";

function CategoryForm({ category, productCount }: { category: AdminCategory; productCount: number }) {
  const refresh = useRefreshStore();
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim();
    if (!name) { toast.error("The category needs a name."); return; }
    setBusy(true);
    const { error } = await supabase
      .from("categories")
      .update({ name, tagline: String(f.get("tagline") ?? "").trim(), description: String(f.get("description") ?? "").trim() })
      .eq("id", category.id);
    setBusy(false);
    if (error) { toast.error("Could not save the category."); return; }
    toast.success("Category saved");
    await refresh();
  };
  const remove = async () => {
    if (productCount > 0) { toast.error("Move or delete all products in this section first."); return; }
    if (!window.confirm(`Delete section "${category.name}"?`)) return;
    setBusy(true);
    const { error } = await supabase.from("categories").delete().eq("id", category.id);
    setBusy(false);
    if (error) { toast.error("Could not delete the section."); return; }
    toast.success("Section deleted");
    await refresh();
  };
  return (
    <Panel>
      <form onSubmit={submit} className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            {productCount} {productCount === 1 ? "product" : "products"} · /collections/{category.slug}
          </p>
          {productCount === 0 ? (
            <button type="button" disabled={busy} onClick={() => void remove()} className={`${btnDanger} h-8 px-2.5 text-xs`} aria-label={`Delete ${category.name}`}>
              <Trash2 className="size-3.5" />
            </button>
          ) : null}
        </div>
        <label className="block text-sm font-medium">
          Name
          <input name="name" defaultValue={category.name} maxLength={60} className={field} />
        </label>
        <label className="block text-sm font-medium">
          Tagline
          <input name="tagline" defaultValue={category.tagline} maxLength={120} className={field} />
        </label>
        <label className="block text-sm font-medium">
          Description
          <textarea name="description" defaultValue={category.description} maxLength={600} className={area} />
        </label>
        <button type="submit" disabled={busy} className={btnPrimary}>
          {busy ? "Saving..." : "Save section"}
        </button>
      </form>
    </Panel>
  );
}

function AddCategoryForm({ nextOrder, onDone }: { nextOrder: number; onDone: () => void }) {
  const refresh = useRefreshStore();
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim();
    if (!name) { toast.error("Enter a section name."); return; }
    const slug = `${slugify(name)}-${crypto.randomUUID().slice(0, 4)}`;
    setBusy(true);
    const { error } = await supabase.from("categories").insert({
      name,
      slug,
      tagline: String(f.get("tagline") ?? "").trim() || `Premium ${name} Cricket Bats`,
      description: String(f.get("description") ?? "").trim(),
      sort_order: nextOrder,
    });
    setBusy(false);
    if (error) { toast.error("Could not create the section."); return; }
    toast.success("Section created");
    await refresh();
    onDone();
  };
  return (
    <Panel className="mb-6 border-primary/40">
      <h2 className="mb-4 font-display text-2xl font-bold uppercase">Add new section</h2>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Section name
          <input name="name" maxLength={60} placeholder="e.g. Kashmir Willow" className={field} />
        </label>
        <label className="block text-sm font-medium">
          Tagline
          <input name="tagline" maxLength={120} placeholder="Short collection tagline" className={field} />
        </label>
        <label className="block text-sm font-medium sm:col-span-2">
          Description
          <textarea name="description" maxLength={600} className={area} />
        </label>
        <div className="flex gap-3 sm:col-span-2">
          <button type="submit" disabled={busy} className={btnPrimary}>
            {busy ? "Creating..." : "Create section"}
          </button>
          <button type="button" onClick={onDone} className={btnQuiet}>
            Cancel
          </button>
        </div>
      </form>
    </Panel>
  );
}

export function CategoriesAdmin() {
  const categories = useQuery(adminQueries.categories);
  const products = useQuery(adminQueries.products);
  const [adding, setAdding] = useState(false);
  const list = categories.data ?? [];
  return (
    <>
      <PageTitle
        title="Sections & Categories"
        text="Manage your store sections and add new ones for your products."
        action={
          !adding ? (
            <button type="button" onClick={() => setAdding(true)} className={btnPrimary}>
              <Plus className="size-4" /> Add section
            </button>
          ) : undefined
        }
      />
      {adding ? <AddCategoryForm nextOrder={list.length + 1} onDone={() => setAdding(false)} /> : null}
      <LoadState pending={categories.isPending} error={categories.error} />
      <div className="grid gap-5 xl:grid-cols-3">
        {list.map((c) => (
          <CategoryForm key={c.id} category={c} productCount={(products.data ?? []).filter((p) => p.category_id === c.id).length} />
        ))}
      </div>
    </>
  );
}
