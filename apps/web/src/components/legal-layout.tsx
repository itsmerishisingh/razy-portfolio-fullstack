import { legalPages, legalDate } from "@/lib/data/legal"; import { profile } from "@/lib/data/profile";
export default function LegalLayout({slug}:{slug:string}){
  const page=legalPages[slug];
  return <main className="wrap py-12 max-w-3xl"><p className="eyebrow">Legal</p>
  <h1 className="display text-4xl font-semibold mt-2">{page.title}</h1>
  <p className="muted text-sm mt-3">Last updated: {legalDate} · Contact: <a className="link" href={`mailto:${profile.email}`}>{profile.email}</a></p>
  <div className="mt-8 space-y-5 leading-7">{page.paragraphs.map((p,i)=><p key={i}>{p}</p>)}</div></main>;
}
