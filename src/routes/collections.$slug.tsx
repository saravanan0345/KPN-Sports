import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageShell";
import { ProductGrid } from "@/components/site/ProductCard";
import { storefrontQuery, useStorefront } from "@/lib/storefront";
import { pageHead } from "@/lib/seo";
export const Route=createFileRoute("/collections/$slug")({
 loader:async({context,params})=>{const data=await context.queryClient.ensureQueryData(storefrontQuery);const c=data.categories.find(c=>c.slug===params.slug);if(!c) throw notFound(); return {name:c.name,tagline:c.tagline};},
 head:({loaderData})=>pageHead(loaderData?.name ?? "Collection",loaderData?.tagline ?? "Explore KPN SPORTS cricket bats.",!loaderData),
 errorComponent:()=> <div className="p-16 text-center">This collection could not load. Please refresh and try again.</div>,
 notFoundComponent:()=> <div className="p-16 text-center"><h1 className="display-title text-5xl">Collection not found</h1><Link to="/collections" className="btn-fire mt-6">Explore collections</Link></div>,
 component:CollectionPage,
});
function CollectionPage(){const{slug}=Route.useParams();const{categories,products}=useStorefront();const c=categories.find(c=>c.slug===slug);if(!c)return null;const matches=products.filter(p=>p.category_id===c.id);return <><PageHero eyebrow="KPN SPORTS collection" title={<span className="text-fire">{c.name}</span>} text={c.tagline}/><div className="mx-auto max-w-7xl px-4 py-12 sm:px-6"><nav aria-label="Collections" className="mb-8 flex flex-wrap gap-3"><Link to="/collections" className="btn-ghost">All Bats</Link>{categories.map(x=><Link key={x.id} to="/collections/$slug" params={{slug:x.slug}} className={x.id===c.id?"btn-fire":"btn-ghost"}>{x.name}</Link>)}</nav><p className="mb-8 text-sm text-muted-foreground">{matches.length} {matches.length===1?"bat":"bats"} in this collection</p>{matches.length?<ProductGrid products={matches} categoryNames={new Map(categories.map(c=>[c.id,c.name]))}/>:<p className="text-muted-foreground">Bats in this collection will be added soon.</p>}</div></>}
