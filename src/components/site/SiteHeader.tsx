import { Link } from "@tanstack/react-router";
import { Menu, Pause, Play, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import logo from "@/assets/kpn-sports-logo.png.asset.json";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/lib/cart";
import { useStorefront } from "@/lib/storefront";

function Announcement({ text }: { text: string }) {
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  if (!text) return null;
  const repeated = Array.from({ length: 8 });
  return (
    <div className="relative flex h-9 items-center overflow-hidden bg-fire text-primary-foreground">
      <div
        className="flex w-max shrink-0 whitespace-nowrap font-display text-sm font-bold uppercase tracking-[0.2em]"
        style={{
          animation: "marquee 36s linear infinite",
          animationPlayState: playing ? "running" : "paused",
        }}
      >
        {repeated.map((_, i) => (
          <span key={i} className="px-8" aria-hidden={i > 0}>
            {text}
          </span>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setPlaying((p) => !p)}
        aria-label={playing ? "Pause announcement" : "Play announcement"}
        className="absolute right-0 top-0 flex h-9 w-9 items-center justify-center bg-primary-foreground/15 backdrop-blur-sm hover:bg-primary-foreground/25"
      >
        {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
      </button>
    </div>
  );
}

const navLink =
  "font-display text-base font-semibold uppercase tracking-[0.14em] text-foreground/80 transition-colors hover:text-primary data-[status=active]:text-primary";

export function SiteHeader() {
  const { settings, categories } = useStorefront();
  const { count, ready } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50">
      <Announcement text={settings.announcement} />
      <div className="glass border-x-0 border-t-0">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-3" aria-label="KPN SPORTS home">
            <img src={logo.url} alt="" width={52} height={54} className="h-12 w-auto" />
            <span className="display-title hidden text-2xl sm:block">
              KPN <span className="text-fire">Sports</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
            <Link to="/collections" activeOptions={{ exact: true }} className={navLink}>
              All Bats
            </Link>
            {categories.map((c) => (
              <Link key={c.id} to="/collections/$slug" params={{ slug: c.slug }} className={navLink}>
                {c.name}
              </Link>
            ))}
            <Link to="/contact" className={navLink}>
              Contact
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/cart"
              aria-label={`Cart, ${ready ? count : 0} items`}
              className="relative flex size-11 items-center justify-center rounded-md transition-colors hover:bg-accent hover:text-primary"
            >
              <ShoppingBag className="size-5" />
              {ready && count > 0 ? (
                <span
                  data-testid="cart-count"
                  className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground"
                >
                  {count}
                </span>
              ) : null}
            </Link>
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger
                className="flex size-11 items-center justify-center rounded-md hover:bg-accent lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="size-5" />
              </SheetTrigger>
              <SheetContent side="right" className="w-72 border-border bg-background p-6">
                <SheetTitle className="display-title text-2xl">Menu</SheetTitle>
                <nav className="mt-6 flex flex-col gap-5" aria-label="Mobile">
                  <Link to="/" onClick={() => setOpen(false)} className={navLink}>
                    Home
                  </Link>
                  <Link to="/collections" onClick={() => setOpen(false)} className={navLink}>
                    All Bats
                  </Link>
                  {categories.map((c) => (
                    <Link
                      key={c.id}
                      to="/collections/$slug"
                      params={{ slug: c.slug }}
                      onClick={() => setOpen(false)}
                      className={navLink}
                    >
                      {c.name}
                    </Link>
                  ))}
                  <Link to="/cart" onClick={() => setOpen(false)} className={navLink}>
                    Cart
                  </Link>
                  <Link to="/contact" onClick={() => setOpen(false)} className={navLink}>
                    Contact
                  </Link>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
