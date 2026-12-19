import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Package, ShoppingCart, Tags } from "lucide-react";
import { formatINR } from "@/lib/order";
import { adminQueries, formatDateTime, LoadState, PageTitle, Panel } from "./shared";

export function Overview() {
  const products = useQuery(adminQueries.products);
  const categories = useQuery(adminQueries.categories);
  const orders = useQuery(adminQueries.orders);
  const orderCount = useQuery(adminQueries.orderCount);

  const stats = [
    { label: "Total Products", value: products.data?.length, icon: Package, tab: "products" },
    { label: "Total Categories", value: categories.data?.length, icon: Tags, tab: "categories" },
    { label: "Total Orders", value: orderCount.data, icon: ShoppingCart, tab: "orders" },
  ];

  const activity = [
    ...(orders.data ?? []).slice(0, 8).map((o) => ({
      at: o.created_at,
      text: `Order ${o.order_number} prepared by ${o.customer_name} (${formatINR(o.total)})`,
    })),
    ...(products.data ?? []).map((p) => ({ at: p.updated_at, text: `Product "${p.name}" updated` })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 8);

  return (
    <>
      <PageTitle title="Dashboard" text="A quick look at your store." />
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} to="/admin" search={{ tab: s.tab }} className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/60">
            <s.icon className="mb-4 size-6 text-primary" />
            <p className="font-display text-5xl font-bold" data-testid={`stat-${s.tab}`}>{s.value ?? "–"}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
          </Link>
        ))}
      </div>
      <Panel className="mt-6">
        <h2 className="mb-4 font-display text-2xl font-bold uppercase">Recent Activity</h2>
        <LoadState pending={orders.isPending || products.isPending} error={orders.error ?? products.error} />
        {activity.length === 0 && !orders.isPending ? <p className="text-sm text-muted-foreground">Nothing yet.</p> : null}
        <ul className="divide-y divide-border">
          {activity.map((a, i) => (
            <li key={i} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
              <span>{a.text}</span>
              <span className="text-muted-foreground">{formatDateTime(a.at)}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
