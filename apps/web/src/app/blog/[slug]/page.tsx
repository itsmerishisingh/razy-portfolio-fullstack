import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next"; import Link from "next/link"; import { notFound } from "next/navigation";
import { findBlog } from "@/server/repositories/blog";
export const dynamic="force-dynamic";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
  const {slug}=await params; const {item}=await findBlog(slug);
  return item?pageMetadata({title:item.title,description:item.excerpt,path:`/blog/${item.slug}`,type:"article"}):{title:"Article not found",robots:{index:false,follow:false}};
}
export default async function BlogPost({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params; const {item}=await findBlog(slug); if(!item) notFound();
  return <main className="wrap py-12 max-w-3xl"><p className="eyebrow">Blog{item.publishedAt?` · ${new Date(item.publishedAt).toLocaleDateString("en-IN")}`:""}</p>
  <h1 className="display text-4xl font-semibold mt-2">{item.title}</h1>
  <div className="mt-8 space-y-5 leading-8">{item.body.split(/\n\n+/).map((para,i)=><p key={i}>{para}</p>)}</div>
  <p className="mt-10"><Link className="link" href="/blog">← All articles</Link></p></main>; }
