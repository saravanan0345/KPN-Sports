import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { AdminCategory, AdminOrder, AdminProduct, AdminSettings } from "@/lib/admin";

export const field =
  "mt-1.5 h-11 w-full rounded-md border border-input bg-surface px-3 text-sm outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20";
export const area = field.replace("h-11", "min-h-28 py-2.5");
export const btnPrimary =
  "inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85 disabled:opacity-50";
export const btnQuiet =
  "inline-flex h-10 items-center justify-center gap-2 rounded-md border border-input px-4 text-sm font-medium transition-colors hover:border-primary hover:text-primary disabled:opacity-50";
export const btnDanger =
  "inline-flex h-10 items-center justify-center gap-2 rounded-md border border-destructive/50 px-4 text-sm font-medium text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground disabled:opacity-50";

export function PageTitle({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="display-title text-4xl sm:text-5xl">{title}</h1>
        {text ? <p className="mt-2 text-sm text-muted-foreground">{text}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-border bg-card p-5 sm:p-6 ${className}`}>{children}</div>;
}

async function unwrap<T>(p: PromiseLike<{ data: T | null; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await p;
  if (error) throw new Error(error.message);
  if (data === null) throw new Error("No data returned");
  return data;
}

export const adminQueries = {
  products: {
    queryKey: ["admin", "products"],
    queryFn: (): Promise<AdminProduct[]> =>
      unwrap(supabase.from("products").select("*").order("created_at", { ascending: false }).order("id")),
  },
  categories: {
    queryKey: ["admin", "categories"],
    queryFn: (): Promise<AdminCategory[]> => unwrap(supabase.from("categories").select("*").order("sort_order")),
  },
  settings: {
    queryKey: ["admin", "settings"],
    queryFn: (): Promise<AdminSettings> => unwrap(supabase.from("store_settings").select("*").eq("id", 1).single()),
  },
  orders: {
    queryKey: ["admin", "orders"],
    queryFn: (): Promise<AdminOrder[]> =>
      unwrap(
        supabase
          .from("orders")
          .select("*, order_items(*)")
          .order("created_at", { ascending: false })
          .order("id")
          .limit(200),
      ),
  },
  orderCount: {
    queryKey: ["admin", "orders", "count"],
    queryFn: async (): Promise<number> => {
      const { count, error } = await supabase.from("orders").select("id", { count: "exact", head: true });
      if (error) throw new Error(error.message);
      return count ?? 0;
    },
  },
};

/** After a change, refresh both the dashboard lists and what the public store shows. */
export function useRefreshStore() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin"] }),
      queryClient.invalidateQueries({ queryKey: ["storefront"] }),
    ]);
    await router.invalidate();
  };
}

export function LoadState({ pending, error }: { pending: boolean; error: unknown }) {
  if (pending) return <p className="text-sm text-muted-foreground">Loading...</p>;
  if (error) {
    return (
      <p role="alert" className="text-sm text-destructive">
        Could not load this. Please refresh the page.
      </p>
    );
  }
  return null;
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}
