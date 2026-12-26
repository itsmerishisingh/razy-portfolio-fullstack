"use client";
import Link from "next/link"; import { usePathname } from "next/navigation"; import { useEffect, useState } from "react"; import ThemeToggle from "./theme-toggle";
const links=[["About","/about"],["Projects","/projects"],["Services","/services"],["Skills","/skills"],["Blog","/blog"],["FAQ","/faq"],["Connect","/app"],["Contact","/contact"]];
export default function Header(){ const pathname=usePathname()||"";
  const [scrolled,setScrolled]=useState(false);
  useEffect(()=>{ const onScroll=()=>setScrolled(window.scrollY>8); onScroll();
    window.addEventListener("scroll",onScroll,{passive:true});
    return ()=>window.removeEventListener("scroll",onScroll); },[]);
  if(pathname==="/app"||pathname.startsWith("/app/")) return null; return (
<header className={`site-header${scrolled?" scrolled":""}`}><div className="wrap flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
  <Link href="/" className="display text-2xl font-semibold tracking-tight order-1" aria-label="RAZY home">RAZY<span className="accent">.</span></Link>
  <div className="order-2 ml-auto flex items-center gap-3 lg:order-3 lg:ml-0">
    <Link href="/app/login" className="btn-accent-sm" aria-label="Login to RAZY Connect" data-analytics="login_click">Login</Link>
    <Link href="/resume" className="btn-outline-sm hidden sm:inline-block">Resume</Link><ThemeToggle/>
  </div>
  <nav aria-label="Main navigation" className="order-3 flex w-full flex-wrap items-center gap-x-5 gap-y-2 text-sm lg:order-2 lg:ml-auto lg:w-auto">
    {links.map(([label,href])=>{ const active=pathname===href||pathname.startsWith(`${href}/`);
      return <Link key={href} href={href} aria-current={active?"page":undefined} className={`navlink${active?" active":""}`}>{label}</Link>; })}
  </nav></div></header>); }
