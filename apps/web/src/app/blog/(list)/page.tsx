import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next"; import Link from "next/link";
import { listBlog } from "@/server/repositories/blog"; import { EmptyState } from "@/components/states";
export const metadata:Metadata=pageMetadata({title:"Blog",description:"Articles by Rishi Singh (RAZY) on website development, design and building products from Ranchi, India.",path:"/blog"}); export const dynamic="force-dynamic";
export default async function Blog(){ const {items}=await listBlog();
return <main className="wrap py-12 max-w-3xl"><p className="eyebrow">Blog</p>
<h1 className="display text-4xl md:text-5xl font-semibold mt-2">Notes & articles</h1>
<div className="mt-10">{items.length===0?
<EmptyState title="First articles are being written"><p>No posts published yet — this page will list real articles when they are ready, not filler.</p></EmptyState>:
<div>{items.map(p=><article key={p.slug} className="ruled-b py-6">
<p className="eyebrow">{p.publishedAt?new Date(p.publishedAt).toLocaleDateString("en-IN"):""}</p>
<h2 className="display text-2xl font-semibold mt-2"><Link className="navlink" href={`/blog/${p.slug}`}>{p.title}</Link></h2>
<p className="muted mt-2 leading-7">{p.excerpt}</p></article>)}</div>}</div></main>; }
