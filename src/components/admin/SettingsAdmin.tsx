import { useQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { isValidIndianMobile, normalizeMobile } from "@/lib/order";
import type { AdminSettings } from "@/lib/admin";
import { cleanHeroSubheading } from "@/lib/storefront";
import { adminQueries, btnPrimary, field, LoadState, PageTitle, Panel, useRefreshStore } from "./shared";

function StoreForm({ settings }: { settings: AdminSettings }) {
  const refresh = useRefreshStore();
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const primary = get("contact_primary");
    const secondary = get("contact_secondary");
    const whatsapp = get("whatsapp");
    if (!isValidIndianMobile(primary)) { toast.error("Enter a valid first contact number."); return; }
    if (secondary && !isValidIndianMobile(secondary)) { toast.error("Enter a valid second contact number."); return; }
    if (!isValidIndianMobile(whatsapp)) { toast.error("Enter a valid WhatsApp number."); return; }
    const shippingRaw = get("shipping");
    const shipping = shippingRaw === "" ? null : Number(shippingRaw);
    if (shipping !== null && (!Number.isInteger(shipping) || shipping < 0)) {
      { toast.error("Shipping charge must be a whole number of rupees, or empty."); return; }
    }
    if (!get("hero_heading")) { toast.error("The homepage heading cannot be empty."); return; }
    setBusy(true);
    const { error } = await supabase
      .from("store_settings")
      .update({
        contact_primary: normalizeMobile(primary),
        contact_secondary: secondary ? normalizeMobile(secondary) : "",
        whatsapp_number: `91${normalizeMobile(whatsapp)}`,
        shipping_charge: shipping,
        announcement: get("announcement"),
        hero_heading: get("hero_heading"),
        hero_subheading: get("hero_subheading"),
      })
      .eq("id", 1);
    setBusy(false);
    if (error) { toast.error("Could not save the settings."); return; }
    toast.success("Settings saved");
    await refresh();
  };
  return (
    <Panel>
      <h2 className="mb-5 font-display text-2xl font-bold uppercase">Store</h2>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Contact number 1
          <input name="contact_primary" defaultValue={settings.contact_primary} inputMode="numeric" className={field} />
        </label>
        <label className="block text-sm font-medium">
          Contact number 2
          <input name="contact_secondary" defaultValue={settings.contact_secondary} inputMode="numeric" className={field} />
        </label>
        <label className="block text-sm font-medium">
          WhatsApp number for orders
          <input name="whatsapp" defaultValue={normalizeMobile(settings.whatsapp_number)} inputMode="numeric" className={field} />
        </label>
        <label className="block text-sm font-medium">
          Delivery / Shipping charge (₹)
          <input name="shipping" defaultValue={settings.shipping_charge ?? ""} inputMode="numeric" placeholder="0 = ₹0 (Free), empty = WhatsApp confirm" className={field} />
        </label>
        <label className="block text-sm font-medium sm:col-span-2">
          Store announcement
          <input name="announcement" defaultValue={settings.announcement} maxLength={140} className={field} />
        </label>
        <label className="block text-sm font-medium sm:col-span-2">
          Homepage heading
          <input name="hero_heading" defaultValue={settings.hero_heading} maxLength={80} className={field} />
        </label>
        <label className="block text-sm font-medium sm:col-span-2">
          Homepage subheading
          <input name="hero_subheading" defaultValue={cleanHeroSubheading(settings.hero_subheading)} maxLength={160} className={field} />
        </label>

        <div className="sm:col-span-2">
          <button type="submit" disabled={busy} className={btnPrimary}>
            {busy ? "Saving..." : "Save settings"}
          </button>
        </div>
      </form>
    </Panel>
  );
}

function PasswordForm() {
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    const f = new FormData(formEl);
    const current = String(f.get("current") ?? "");
    const next = String(f.get("next") ?? "");
    if (next.length < 10) { toast.error("Use at least 10 characters for the new password."); return; }
    if (next !== String(f.get("confirm") ?? "")) { toast.error("The new passwords do not match."); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: next, current_password: current });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    formEl.reset();
    toast.success("Password changed");
  };
  return (
    <Panel>
      <h2 className="mb-2 font-display text-2xl font-bold uppercase">Admin password</h2>
      <p className="mb-5 rounded-md border border-gold/40 bg-gold/10 p-3 text-sm text-gold">
        The starting password (12345678) is temporary. Change it here before you share the store with customers.
      </p>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-3">
        <label className="block text-sm font-medium">
          Current password
          <input name="current" type="password" autoComplete="current-password" className={field} />
        </label>
        <label className="block text-sm font-medium">
          New password
          <input name="next" type="password" autoComplete="new-password" className={field} />
        </label>
        <label className="block text-sm font-medium">
          Repeat new password
          <input name="confirm" type="password" autoComplete="new-password" className={field} />
        </label>
        <div className="sm:col-span-3">
          <button type="submit" disabled={busy} className={btnPrimary}>
            {busy ? "Changing..." : "Change password"}
          </button>
        </div>
      </form>
    </Panel>
  );
}

export function SettingsAdmin() {
  const settings = useQuery(adminQueries.settings);
  return (
    <>
      <PageTitle title="Settings" text="Contact numbers, shipping, announcement and homepage text." />
      <LoadState pending={settings.isPending} error={settings.error} />
      <div className="space-y-6">
        {settings.data ? <StoreForm settings={settings.data} /> : null}
        <PasswordForm />
      </div>
    </>
  );
}
