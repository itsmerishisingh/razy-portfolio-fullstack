"use client";
import Link from "next/link"; import { usePathname } from "next/navigation"; import { profile } from "@/lib/data/profile";
const legal=[["Privacy","/privacy"],["Terms","/terms"],["Cookies","/cookies"],["Disclaimer","/disclaimer"],["Copyright","/copyright"],["Acceptable Use","/acceptable-use"],["Data Deletion","/data-deletion"],["Open Source","/open-source-licenses"],["Third-Party Licenses","/third-party-licenses"],["Software License","/software-license"],["Accessibility","/accessibility"]];
export default function Footer(){ const pathname=usePathname()||""; if(pathname==="/app"||pathname.startsWith("/app/")) return null; return (
<footer className="site-footer"><div className="wrap py-10 grid gap-8 md:grid-cols-3">
  <div><p className="display text-xl font-semibold">RAZY<span className="accent">.</span></p>
  <p className="muted text-sm mt-2">{profile.name} — {profile.role}.<br/>{profile.location} · {profile.availability}</p>
  <p className="text-sm mt-3"><a className="link" href={`mailto:${profile.email}`}>{profile.email}</a></p></div>
  <nav aria-label="Explore"><p className="eyebrow">Explore</p><ul className="mt-3 space-y-2 text-sm">
    {[["Portfolio","/portfolio"],["Experience","/experience"],["Education","/education"],["Achievements","/achievements"],["Certifications","/certifications"],["Login","/login"],["Admin","/admin"]].map(([l,h])=><li key={h}><Link className="navlink" href={h}>{l}</Link></li>)}
  </ul></nav>
  <nav aria-label="Legal"><p className="eyebrow">Legal</p><ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
    {legal.map(([l,h])=><li key={h}><Link className="navlink" href={h}>{l}</Link></li>)}
  </ul></nav>
  <p className="muted text-xs md:col-span-3">© 2026 {profile.name} / RAZY / RISHII STUDIOS. EVIL MIND PRODUCTION — MINDS CREATE WORLDS.</p>
</div></footer>); }
