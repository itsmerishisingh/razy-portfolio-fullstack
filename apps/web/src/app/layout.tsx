import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/header";
import Footer from "@/components/footer";
const fraunces = Fraunces({ subsets:["latin"], variable:"--font-fraunces", display:"swap" });
const inter = Inter({ subsets:["latin"], variable:"--font-inter", display:"swap" });
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.razy.dpdns.org";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default:"RAZY — Rishi Singh | Full Stack Developer & Designer", template:"%s | RAZY — Rishi Singh" },
  description:"Rishi Singh (RAZY), Full Stack Developer and Product & Brand Designer from Ranchi, India. Websites from ₹5,999, admin-panel websites ₹12,999, full-stack SaaS ₹25,000+. Remote worldwide.",
  alternates:{ canonical:"/" },
  openGraph:{ title:"RAZY — Rishi Singh", description:"Full Stack Developer | Product & Brand Designer. Websites, apps and branding, remote worldwide.", type:"website", url:siteUrl, images:[{url:"/icon-512.png",width:512,height:512,alt:"RAZY logo"}] },
  icons:{ icon:[{url:"/favicon-32.png",sizes:"32x32",type:"image/png"},{url:"/icon-192.png",sizes:"192x192",type:"image/png"}], apple:"/apple-touch-icon.png" },
  manifest:"/manifest.webmanifest",
};
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}})();`;
export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en" suppressHydrationWarning className={`${fraunces.variable} ${inter.variable}`}>
  <body><script dangerouslySetInnerHTML={{__html:themeScript}}/>
  <a href="#main" className="skip-link">Skip to content</a><Header/>
  <div id="main">{children}</div><Footer/></body></html>;
}
