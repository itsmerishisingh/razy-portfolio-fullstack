import Link from "next/link"; import ThemeToggle from "./theme-toggle";
const links=[["About","/about"],["Projects","/projects"],["Services","/services"],["Skills","/skills"],["Blog","/blog"],["FAQ","/faq"],["Contact","/contact"]];
export default function Header(){ return (
<header className="site-header"><div className="wrap flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
  <Link href="/" className="display text-2xl font-semibold tracking-tight" aria-label="RAZY home">RAZY<span className="accent">.</span></Link>
  <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm ml-auto">
    {links.map(([label,href])=><Link key={href} href={href} className="navlink">{label}</Link>)}
    <Link href="/resume" className="btn-accent-sm">Resume</Link><ThemeToggle/>
  </nav></div></header>); }
