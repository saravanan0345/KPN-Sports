import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, Headphones, Layers, Pause, Play, Truck } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import stadium from "@/assets/stadium-night.jpg.asset.json";
import video from "@/assets/stadium-night-loop.mp4.asset.json";
import bat from "@/assets/cricket-bat.png.asset.json";
import triple from "@/assets/collection-triple.jpg.asset.json";
import double from "@/assets/collection-double.jpg.asset.json";
import player from "@/assets/collection-player.jpg.asset.json";
import { SectionHeading, Reveal, BallPass } from "@/components/site/Reveal";
import { ProductCard } from "@/components/site/ProductCard";
import { CricketBall, WhatsAppIcon } from "@/components/site/icons";
import { cleanHeroSubheading, useStorefront } from "@/lib/storefront";
import { whatsappUrl } from "@/lib/order";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => pageHead("Premium Cricket Bats", "Explore Triple Blade, Double Blade and Player Edition cricket bats. All India delivery and easy WhatsApp ordering."),
  component: HomePage,
});

const categoryPictures: Record<string, string> = {
  "triple-blade": triple.url,
  "double-blade": double.url,
  "player-edition": player.url,
};

function HomePage() {
  const { settings, categories, products } = useStorefront();
  const featured = products.filter((p) => p.is_featured).slice(0, 6);
  const [playing, setPlaying] = useState(false);
  const [mounted, setMounted] = useState(false);
  const videoEl = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setMounted(true);
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  useEffect(() => {
    if (playing) void videoEl.current?.play().catch(() => setPlaying(false));
    else videoEl.current?.pause();
  }, [playing]);

  const lines = settings.hero_heading === "UNLEASH THE POWER OF YOUR BAT" ? ["UNLEASH THE", "POWER", "OF YOUR BAT"] : [settings.hero_heading];
  return (
    <>
      <section className="relative isolate min-h-[680px] overflow-hidden border-b border-border lg:min-h-[735px]">
        <img src={stadium.url} alt="" fetchPriority="high" width={1792} height={1008} className="absolute inset-0 -z-30 size-full object-cover" />
        {mounted ? <video ref={videoEl} src={video.url} poster={stadium.url} muted loop playsInline className="absolute inset-0 -z-20 size-full object-cover" aria-hidden="true" /> : null}
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-background/95 via-background/55 to-background/15" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-background via-transparent to-background/10" />
        <div aria-hidden="true" className="motion-only absolute -right-20 top-0 size-[600px] rounded-full bg-primary/10 blur-3xl" style={{ animation: "flood-pulse 6s ease-in-out 3" }} />
        {Array.from({length: 12}).map((_, i) => <span key={i} aria-hidden="true" className="motion-only pointer-events-none absolute bottom-0 size-1 rounded-full bg-gold/60" style={{ left: `${15 + i * 7}%`, animation: `float-up ${4 + (i % 4)}s ${i * 0.3}s ease-out 3` }} />)}
        <div aria-hidden="true" className="motion-only pointer-events-none absolute inset-x-0 top-1/2 h-px bg-linear-to-r from-transparent via-primary to-transparent" style={{ animation: "streak 1.8s 2.5s ease-out 1" }} />
        <div aria-hidden="true" className="motion-only pointer-events-none absolute left-0 top-1/2 z-10" style={{ animation: "ball-fly 2.4s 2.8s cubic-bezier(.3,.05,.8,.4) both" }}><CricketBall spin className="size-10 sm:size-14" /></div>
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center px-5 py-16 sm:px-6 lg:grid-cols-[1.25fr_1fr] lg:py-20">
          <div className="relative z-10">
            <motion.p initial={{opacity:0, y:15}} animate={{opacity:1, y:0}} transition={{delay:2.1, duration:0.6}} className="mb-6 flex items-center gap-3 font-display text-sm font-bold uppercase tracking-[0.28em] text-gold"><span className="h-px w-8 bg-primary" /> Power your game. Own the crease.</motion.p>
            <h1 className="display-title text-[clamp(3.7rem,7.8vw,7.8rem)]">
              {lines.map((line,i) => <motion.span key={line} initial={{opacity:0, y:35}} animate={{opacity:1, y:0}} transition={{delay:2.2+i*0.14, duration:0.7, ease:[.22,1,.36,1]}} className={`block ${i === 1 ? "text-fire" : ""}`}>{line}</motion.span>)}
            </h1>
            <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:2.7,duration:.7}}>
              <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">{cleanHeroSubheading(settings.hero_subheading)}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/collections" className="btn-fire">Explore Collection <ArrowRight className="size-4" /></Link>
                <Link to="/collections" className="btn-ghost">Shop Now</Link>
              </div>
              <div className="mt-8 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground"><Truck className="size-4 text-primary" /> All over India delivery available</div>
            </motion.div>
          </div>
          <motion.div initial={{opacity:0, rotate:18, y:70}} animate={{opacity:1, rotate:12, y:0}} transition={{delay:2.3,duration:1.25,ease:[.22,1,.36,1]}} className="pointer-events-none absolute right-[-6%] top-16 hidden h-[565px] w-[36%] lg:block">
            <div className="absolute inset-10 rounded-full bg-primary/20 blur-3xl" />
            <img src={bat.url} alt="Illustrative cricket bat" width={900} height={1400} className="relative size-full object-contain drop-shadow-2xl" />
          </motion.div>
        </div>
        <div className="absolute bottom-6 left-0 right-0 flex items-center justify-between px-5 sm:px-8">
          <a href="#collections" className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground hover:text-primary"><ArrowDown className="size-4" /> Scroll to discover</a>
          <button type="button" onClick={() => setPlaying(p=>!p)} className="flex items-center gap-2 rounded-md glass px-3 py-2 text-xs text-foreground/80 hover:text-primary" aria-label={playing ? "Pause stadium video" : "Play stadium video"}>{playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}{playing ? "Pause video" : "Play video"}</button>
        </div>
      </section>

      <section id="collections" className="relative overflow-hidden px-4 py-20 sm:px-6 lg:py-24">
        <BallPass />
        <div className="mx-auto max-w-7xl">
          <SectionHeading eyebrow="Find your perfect bat" title={<>Three Collections. <span className="text-fire">One Passion.</span></>} text="Explore our cricket bat collections and find the one for your game." />
          <div className="grid gap-6 md:grid-cols-3">
            {categories.map((c,i) => <Reveal key={c.id} delay={i*.12}><Link to="/collections/$slug" params={{slug:c.slug}} className="group relative block aspect-[4/4.5] overflow-hidden rounded-xl border border-border transition-all duration-300 hover:-translate-y-2 hover:border-primary/60 hover:shadow-(--shadow-glow)">
              <img src={categoryPictures[c.slug] ?? triple.url} alt={`${c.name} collection – illustrative cricket imagery`} loading="lazy" width={1152} height={1440} className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-linear-to-t from-background via-background/20 to-transparent" />
              <span className="absolute left-5 top-5 glass rounded-full px-3 py-1 font-display text-xs font-semibold uppercase tracking-widest">Collection 0{i+1}</span>
              <div className="absolute bottom-0 left-0 right-0 p-6"><p className={`mb-1 font-display text-xs font-semibold uppercase tracking-[0.3em] ${c.slug==="player-edition" ? "text-gold" : "text-primary"}`}>{c.slug==="player-edition" ? "Exclusive collection" : "Choose your blade"}</p><h3 className="display-title text-4xl lg:text-5xl">{c.name}</h3><div className="mt-5 flex items-center justify-between border-t border-foreground/20 pt-4"><span className="font-display text-sm font-semibold uppercase tracking-[0.15em]">Explore collection</span><ArrowRight className="size-5 text-primary transition-transform group-hover:translate-x-1" /></div></div>
            </Link></Reveal>)}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-surface px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <SectionHeading eyebrow="From our collections" title={<>Featured <span className="text-fire">Bats</span></>} text="A first look at what's coming to KPN SPORTS." />
          {featured.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{featured.map((p,i)=><Reveal key={p.id} delay={i*.1}><ProductCard product={p} categoryName={categories.find(c=>c.id===p.category_id)?.name ?? ""} /></Reveal>)}</div> : <p className="text-center text-muted-foreground">Featured bats will be added soon.</p>}
          <p className="mt-5 text-center text-xs text-muted-foreground">Sample entries are clearly marked. Real photos, prices and details will be added by KPN SPORTS.</p>
          <div className="mt-8 text-center"><Link to="/collections" className="btn-ghost">View all bats <ArrowRight className="size-4" /></Link></div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <SectionHeading eyebrow="Made for your cricket journey" title={<>Why Choose <span className="text-fire">KPN Sports?</span></>} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[
            {icon:Layers,title:"Multiple Bat Collections",text:"Triple Blade, Double Blade and Player Edition. Find your favourite collection."},
            {icon:WhatsAppIcon,title:"Easy WhatsApp Ordering",text:"Review your order and connect directly with us on WhatsApp."},
            {icon:Truck,title:"All India Delivery",text:"Get your bat delivered to your complete address, anywhere in India."},
            {icon:Headphones,title:"Direct Customer Support",text:"Questions about your bat? Call or message our team directly."},
          ].map((x,i)=><Reveal key={x.title} delay={i*.1} className="rounded-xl border border-border bg-card p-6"><div className="mb-5 flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary"><x.icon className="size-6" /></div><h3 className="mb-3 font-display text-xl font-bold uppercase">{x.title}</h3><p className="text-sm leading-relaxed text-muted-foreground">{x.text}</p></Reveal>)}</div>
        </div>
      </section>

      <section id="how-to-order" className="relative overflow-hidden border-y border-border bg-surface px-4 py-20 sm:px-6">
        <BallPass />
        <div className="mx-auto max-w-7xl">
          <SectionHeading eyebrow="Five simple steps" title={<>Your Next Bat. <span className="text-fire">Just A Few Clicks Away.</span></>} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">{["Explore Cricket Bats","Select Your Favourite Bat","Add to Cart or Buy Now","Enter Delivery Details","Complete Your Order Through WhatsApp"].map((t,i)=><Reveal key={t} delay={i*.1} className="relative border-l border-border pl-5"><span className="font-display text-5xl font-bold text-primary/50">0{i+1}</span><h3 className="mt-4 font-display text-xl font-bold uppercase leading-tight">{t}</h3></Reveal>)}</div>
        </div>
      </section>

      <section className="relative overflow-hidden px-4 py-20 text-center sm:px-6 sm:py-28">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--primary),transparent_70%)] opacity-15" />
        <Reveal className="relative"><p className="mb-6 font-display text-sm font-bold uppercase tracking-[0.35em] text-primary">Step up to the crease</p><h2 className="display-title text-6xl sm:text-8xl">Your Game. Your Bat.<br /><span className="text-fire">Your Power.</span></h2><Link to="/collections" className="btn-fire mt-8">Find your bat <ArrowRight className="size-4" /></Link></Reveal>
      </section>

      <section className="border-t border-border bg-card px-4 py-14 sm:px-6">
        <Reveal className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left"><div><p className="mb-2 font-display text-sm font-semibold uppercase tracking-[0.25em] text-primary">Let's talk cricket</p><h2 className="display-title text-4xl sm:text-5xl">We're Here For Your Game.</h2><p className="mt-3 text-muted-foreground"><a href={`tel:+91${settings.contact_primary}`} className="hover:text-primary">{settings.contact_primary}</a> / <a href={`tel:+91${settings.contact_secondary}`} className="hover:text-primary">{settings.contact_secondary}</a></p></div><a href={whatsappUrl(settings.whatsapp_number,"Hi KPN SPORTS! I would like to know more about your cricket bats.")} target="_blank" rel="noopener noreferrer" className="btn-fire"><WhatsAppIcon /> Chat on WhatsApp</a></Reveal>
      </section>
    </>
  );
}
