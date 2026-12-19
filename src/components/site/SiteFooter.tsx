import { Link } from "@tanstack/react-router";
import { Phone, Truck } from "lucide-react";
import logo from "@/assets/kpn-sports-logo.png.asset.json";
import { useStorefront } from "@/lib/storefront";

const link = "text-sm text-muted-foreground transition-colors hover:text-primary";
const heading = "mb-4 font-display text-lg font-bold uppercase tracking-[0.18em]";

export function SiteFooter() {
  const { settings, categories } = useStorefront();
  const numbers = [settings.contact_primary, settings.contact_secondary].filter(Boolean);
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <img src={logo.url} alt="KPN SPORTS" width={96} height={100} loading="lazy" className="mb-4 h-24 w-auto" />
          <p className="max-w-xs text-sm text-muted-foreground">
            KPN SPORTS is a new cricket bat brand. Power your game. Own the crease.
          </p>
        </div>
        <div>
          <h2 className={heading}>Collections</h2>
          <ul className="space-y-2.5">
            {categories.map((c) => (
              <li key={c.id}>
                <Link to="/collections/$slug" params={{ slug: c.slug }} className={link}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className={heading}>Contact</h2>
          <ul className="space-y-2.5">
            {numbers.map((n) => (
              <li key={n}>
                <a href={`tel:+91${n}`} className={`${link} inline-flex items-center gap-2`}>
                  <Phone className="size-4 text-primary" /> {n}
                </a>
              </li>
            ))}
            <li className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <Truck className="size-4 text-primary" /> All Over India Delivery
            </li>
          </ul>
        </div>
        <div>
          <h2 className={heading}>Policies</h2>
          <ul className="space-y-2.5">
            <li><Link to="/privacy-policy" className={link}>Privacy Policy</Link></li>
            <li><Link to="/shipping-policy" className={link}>Shipping Policy</Link></li>
            <li><Link to="/terms" className={link}>Terms and Conditions</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-5 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} KPN SPORTS. All rights reserved.
      </div>
    </footer>
  );
}
