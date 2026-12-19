import { useEffect, useState } from "react";
import logo from "@/assets/kpn-sports-logo.png.asset.json";

/** First-visit intro: logo, a rolling cricket ball, then a fade into the page. */
export function LoadingScreen() {
  const [state, setState] = useState<"show" | "fade" | "gone">("show");

  useEffect(() => {
    if (sessionStorage.getItem("kpn-intro-seen")) {
      setState("gone");
      return;
    }
    sessionStorage.setItem("kpn-intro-seen", "1");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fade = setTimeout(() => setState("fade"), reduced ? 300 : 1700);
    const gone = setTimeout(() => setState("gone"), reduced ? 500 : 2300);
    return () => {
      clearTimeout(fade);
      clearTimeout(gone);
    };
  }, []);

  if (state === "gone") return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 bg-background transition-opacity duration-500 ${state === "fade" ? "pointer-events-none opacity-0" : "opacity-100"}`}
    >
      <img src={logo.url} alt="KPN SPORTS" width={180} height={188} className="w-40 sm:w-44" />
      <div className="relative h-8 w-64 overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-primary to-transparent" />
        <div className="absolute inset-x-0 top-0" style={{ animation: "ball-roll 1.5s cubic-bezier(.4,0,.6,1) forwards" }}>
          <span className="seam-ball relative block size-7 overflow-hidden">
            <span className="absolute inset-y-0 left-1/2 w-[18%] -translate-x-1/2 border-x border-dashed border-foreground/70" />
          </span>
        </div>
      </div>
      <p className="font-display text-lg font-semibold uppercase tracking-[0.4em] text-muted-foreground">
        Preparing your game...
      </p>
    </div>
  );
}
