import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, LayoutDashboard, LogOut, Package, Settings, ShoppingCart, Tags } from "lucide-react";
import { z } from "zod";
import logo from "@/assets/kpn-sports-logo.png.asset.json";
import { supabase } from "@/integrations/supabase/client";
import { isCurrentUserAdmin } from "@/lib/admin";
import { pageHead } from "@/lib/seo";
import { Overview } from "@/components/admin/Overview";
import { ProductsAdmin } from "@/components/admin/ProductsAdmin";
import { CategoriesAdmin } from "@/components/admin/CategoriesAdmin";
import { OrdersAdmin } from "@/components/admin/OrdersAdmin";
import { SettingsAdmin } from "@/components/admin/SettingsAdmin";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "categories", label: "Categories", icon: Tags },
  { id: "orders", label: "Orders", icon: ShoppingCart },
  { id: "settings", label: "Settings", icon: Settings },
] as const;
type TabId = (typeof TABS)[number]["id"];

export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: z.object({ tab: z.string().optional() }),
  head: () => pageHead("Admin", "KPN SPORTS admin dashboard.", true),
  component: AdminPage,
});

function AdminPage() {
  const { tab } = Route.useSearch();
  const active: TabId = TABS.find((t) => t.id === tab)?.id ?? "overview";
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const admin = useQuery({ queryKey: ["admin", "is-admin"], queryFn: isCurrentUserAdmin });

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.removeQueries({ queryKey: ["admin"] });
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  };

  if (admin.isPending) {
    return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading dashboard...</div>;
  }
  if (!admin.data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 px-4 text-center">
        <h1 className="display-title text-4xl">No admin access</h1>
        <p className="text-muted-foreground">This account is not an admin of the store.</p>
        <button type="button" onClick={signOut} className="btn-ghost">
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-border bg-surface lg:min-h-screen lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-3 p-4 lg:p-5">
          <img src={logo.url} alt="" width={44} height={46} className="h-11 w-auto" />
          <div>
            <p className="display-title text-xl">KPN Sports</p>
            <p className="text-xs text-muted-foreground">Admin dashboard</p>
          </div>
        </div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:pb-0">
          {TABS.map((t) => (
            <Link
              key={t.id}
              to="/admin"
              search={{ tab: t.id }}
              aria-current={active === t.id ? "page" : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${active === t.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}
            >
              <t.icon className="size-4" /> {t.label}
            </Link>
          ))}
        </nav>
        <div className="flex gap-1 border-t border-border p-3 lg:mt-6 lg:flex-col">
          <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground">
            <ExternalLink className="size-4" /> View store
          </a>
          <button type="button" onClick={signOut} className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-muted-foreground hover:bg-accent hover:text-destructive">
            <LogOut className="size-4" /> Sign out
          </button>
        </div>
      </aside>
      <div className="min-w-0 p-4 sm:p-8">
        {active === "overview" ? <Overview /> : null}
        {active === "products" ? <ProductsAdmin /> : null}
        {active === "categories" ? <CategoriesAdmin /> : null}
        {active === "orders" ? <OrdersAdmin /> : null}
        {active === "settings" ? <SettingsAdmin /> : null}
      </div>
    </div>
  );
}
