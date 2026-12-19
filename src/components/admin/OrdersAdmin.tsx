import { useQuery } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { ORDER_STATUSES, type AdminOrder, type OrderStatus } from "@/lib/admin";
import { formatINR, shippingLabel } from "@/lib/order";
import { adminQueries, btnDanger, field, formatDateTime, LoadState, PageTitle, Panel, useRefreshStore } from "./shared";

const label = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function OrderCard({ order }: { order: AdminOrder }) {
  const refresh = useRefreshStore();
  const setStatus = async (status: OrderStatus) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", order.id);
    if (error) { toast.error("Could not update the order."); return; }
    toast.success(`Order ${order.order_number} marked ${label(status)}`);
    await refresh();
  };
  const remove = async () => {
    if (!window.confirm(`Delete order ${order.order_number}? This cannot be undone.`)) return;
    const { error } = await supabase.from("orders").delete().eq("id", order.id);
    if (error) { toast.error("Could not delete the order."); return; }
    toast.success("Order deleted");
    await refresh();
  };
  return (
    <Panel>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-display text-2xl font-bold">{order.order_number}</p>
          <p className="text-xs text-muted-foreground">{formatDateTime(order.created_at)}</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            aria-label={`Status of order ${order.order_number}`}
            value={order.status}
            onChange={(e) => void setStatus(e.target.value as OrderStatus)}
            className={`${field} mt-0 w-40`}
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {label(s)}
              </option>
            ))}
          </select>
          <button type="button" onClick={remove} className={`${btnDanger} h-11 px-3`} aria-label={`Delete order ${order.order_number}`}>
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>
      <div className="mt-5 grid gap-5 text-sm md:grid-cols-3">
        <div>
          <p className="mb-1 text-xs uppercase tracking-widest text-muted-foreground">Customer</p>
          <p className="font-semibold">{order.customer_name}</p>
          {order.mobile ? (
            <a href={`tel:+91${order.mobile}`} className="block text-primary hover:underline">
              {order.mobile}
            </a>
          ) : (
            <p className="text-xs text-muted-foreground">No phone provided</p>
          )}
          {order.house_no === "-" && order.landmark ? (
            <p className="text-xs text-muted-foreground">{order.landmark}</p>
          ) : null}
        </div>
        <div>
          <p className="mb-1 text-xs uppercase tracking-widest text-muted-foreground">Delivery address</p>
          {order.house_no === "-" && order.city === "-" ? (
            <p className="whitespace-pre-line">{order.street}</p>
          ) : (
            <p>
              {order.house_no}, {order.street}
              <br />
              {order.locality}
              <br />
              {order.city}, {order.state} - {order.pin_code}
              {order.landmark ? (
                <>
                  <br />
                  Landmark: {order.landmark}
                </>
              ) : null}
            </p>
          )}
        </div>
        <div>
          <p className="mb-1 text-xs uppercase tracking-widest text-muted-foreground">Products</p>
          <ul className="space-y-1">
            {order.order_items.map((i) => (
              <li key={i.id}>
                {i.quantity} × {i.product_name} <span className="text-muted-foreground">({i.category_name}, {formatINR(i.unit_price)})</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-muted-foreground">Delivery Charge: {shippingLabel(order.shipping_charge)}</p>
          <p className="font-semibold">Total: {formatINR(order.total)}</p>
        </div>
      </div>
    </Panel>
  );
}

export function OrdersAdmin() {
  const orders = useQuery(adminQueries.orders);
  const count = useQuery(adminQueries.orderCount);
  return (
    <>
      <PageTitle
        title="Orders"
        text="Recorded when a customer prepares the WhatsApp message. An order stays Pending until you confirm it with the customer."
      />
      <LoadState pending={orders.isPending} error={orders.error} />
      {orders.data?.length === 0 ? <p className="text-sm text-muted-foreground">No orders yet.</p> : null}
      <div className="space-y-4">{(orders.data ?? []).map((o) => <OrderCard key={o.id} order={o} />)}</div>
      {count.data !== undefined && orders.data && count.data > orders.data.length ? (
        <p className="mt-5 text-sm text-muted-foreground">Showing the newest {orders.data.length} of {count.data} orders.</p>
      ) : null}
    </>
  );
}
