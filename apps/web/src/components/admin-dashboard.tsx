"use client"; import { useEffect,useState } from "react"; import Link from "next/link";
import { supabaseBrowser, supabasePublicReady } from "@/lib/supabase-browser";
type Msg={id:string;name:string;email:string;subject:string;message:string;status:string;created_at?:string};
export default function AdminDashboard(){
  const [stats,setStats]=useState<any>(null); const [messages,setMessages]=useState<Msg[]>([]);
  const [msg,setMsg]=useState(""); const [token,setToken]=useState("");
  useEffect(()=>{ (async()=>{ const sb=supabaseBrowser(); if(!sb) return;
    const {data}=await sb.auth.getSession(); const t=data.session?.access_token||""; setToken(t);
    if(!t){ setMsg("You are not signed in."); return; }
    const h={Authorization:`Bearer ${t}`};
    const s=await (await fetch("/api/v1/admin/stats",{headers:h})).json();
    if(s.ok) setStats(s.data); else setMsg(s.error||"Could not load stats.");
    const m=await (await fetch("/api/v1/admin/messages",{headers:h})).json();
    if(m.ok) setMessages(m.data.items||[]);
  })(); },[]);
  if(!supabasePublicReady) return <div className="card p-6"><p className="display text-xl font-semibold">Admin setup needed</p>
    <p className="muted text-sm mt-2 leading-6">Set these environment variables, then redeploy/restart: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, ADMIN_EMAILS. Create your admin user in Supabase Auth. Until then the public site runs on bundled real content and the contact API returns an honest 503.</p></div>;
  async function setStatus(id:string,status:string){
    const res=await fetch("/api/v1/admin/messages",{method:"PATCH",headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},body:JSON.stringify({id,status})});
    const j=await res.json(); if(j.ok) setMessages(ms=>ms.map(m=>m.id===id?{...m,status}:m)); else setMsg(j.error||"Update failed");
  }
  async function createProject(e:React.FormEvent<HTMLFormElement>){ e.preventDefault();
    const fd=new FormData(e.currentTarget);
    const body={slug:String(fd.get("slug")),title:String(fd.get("title")),category:String(fd.get("category")),description:String(fd.get("description")),liveUrl:String(fd.get("liveUrl"))||null,featured:fd.get("featured")==="on"};
    const res=await fetch("/api/v1/admin/projects",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},body:JSON.stringify(body)});
    const j=await res.json(); setMsg(j.ok?"Project created.":(j.error||"Create failed"));
  }
  return <div className="space-y-8">
    {msg?<p role="status" className="text-sm">{msg} {!token?<Link className="link" href="/login">Go to login</Link>:null}</p>:null}
    <section aria-label="Stats" className="grid sm:grid-cols-3 gap-4">
      <div className="card p-5"><p className="eyebrow">Projects</p><p className="display text-3xl mt-1">{stats?stats.projectCount:"—"}</p></div>
      <div className="card p-5"><p className="eyebrow">Messages</p><p className="display text-3xl mt-1">{stats?stats.messageCount:"—"}</p></div>
      <div className="card p-5"><p className="eyebrow">Data source</p><p className="display text-3xl mt-1">{stats?stats.source:"—"}</p></div>
    </section>
    <section aria-label="Messages"><h2 className="display text-2xl font-semibold mb-4">Messages</h2>
      {messages.length===0?<p className="muted text-sm">No messages yet.</p>:
      <div className="overflow-x-auto card"><table className="w-full text-sm"><thead><tr className="text-left ruled-b"><th className="p-3">From</th><th className="p-3">Subject</th><th className="p-3">Status</th><th className="p-3">Update</th></tr></thead>
      <tbody>{messages.map(m=><tr key={m.id} className="ruled-b"><td className="p-3">{m.name}<br/><span className="muted">{m.email}</span></td><td className="p-3">{m.subject}<br/><span className="muted">{m.message}</span></td><td className="p-3">{m.status}</td>
      <td className="p-3"><select aria-label={`Status for ${m.subject}`} value={m.status} onChange={e=>setStatus(m.id,e.target.value)} className="input w-auto">
        {["new","read","replied","archived"].map(s=><option key={s} value={s}>{s}</option>)}</select></td></tr>)}</tbody></table></div>}
    </section>
    <section aria-label="Create project"><h2 className="display text-2xl font-semibold mb-4">Add project</h2>
      <form onSubmit={createProject} className="card p-6 grid sm:grid-cols-2 gap-4">
        <label className="field">Slug<input name="slug" required pattern="[a-z0-9-]+" className="input"/></label>
        <label className="field">Title<input name="title" required className="input"/></label>
        <label className="field">Category<input name="category" required className="input"/></label>
        <label className="field">Live URL (optional)<input name="liveUrl" type="url" className="input"/></label>
        <label className="field sm:col-span-2">Description<textarea name="description" required rows={3} className="input"/></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured"/> Featured</label>
        <button className="btn-accent">Create project</button>
      </form></section>
    <section className="card p-6" aria-label="Settings and activity"><h2 className="display text-xl font-semibold">Settings & activity</h2>
      <p className="muted text-sm mt-2 leading-6">Admin access is controlled by ADMIN_EMAILS and the admin_roles table. Pricing and profile content live in src/lib/data and can be edited in code; projects and messages come from Supabase when configured. Activity log: message status changes and project creation are recorded in the database rows themselves.</p></section>
  </div>;
}
