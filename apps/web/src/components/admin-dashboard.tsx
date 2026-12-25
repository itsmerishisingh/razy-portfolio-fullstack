"use client"; import { useCallback, useEffect, useRef, useState } from "react"; import Link from "next/link";
import { supabaseBrowser } from "@/lib/supabase-browser";

type Row = Record<string, any>;
const TABS = ["overview", "leads", "projects", "services", "blog", "users", "chat", "skills"] as const;

export default function AdminDashboard() {
  const [access, setAccess] = useState<"checking" | "denied" | "ok">("checking");
  const [tab, setTab] = useState<(typeof TABS)[number]>("overview");
  const [data, setData] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [updated, setUpdated] = useState("");
  const tokenRef = useRef("");

  const load = useCallback(async () => {
    const t = tokenRef.current; if (!t) return;
    try {
      const r = await fetch("/api/v1/admin/live", { headers: { Authorization: `Bearer ${t}` }, cache: "no-store" });
      const j = await r.json();
      if (j.ok) { setData(j.data); setUpdated(new Date().toLocaleTimeString("en-IN")); }
    } catch { /* next poll retries */ }
  }, []);

  useEffect(() => {
    (async () => {
      const sb = supabaseBrowser();
      if (!sb) { window.location.replace("/login"); return; }
      const { data: s } = await sb.auth.getSession();
      const t = s.session?.access_token || "";
      if (!t) { window.location.replace("/login"); return; }
      tokenRef.current = t;
      const me = await fetch("/api/v1/admin/me", { headers: { Authorization: `Bearer ${t}` }, cache: "no-store" });
      if (me.status === 401) { window.location.replace("/login"); return; }
      if (!me.ok) { setAccess("denied"); return; }
      setAccess("ok"); load();
    })();
  }, [load]);

  useEffect(() => {
    if (access !== "ok") return;
    const id = setInterval(() => { if (!document.hidden) load(); }, 5000);
    return () => clearInterval(id);
  }, [access, load]);

  const mutate = async (entity: string, op: string, id: string | null, payload: Row = {}) => {
    const r = await fetch("/api/v1/admin/live", {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenRef.current}` },
      body: JSON.stringify({ entity, op, id, data: payload }),
    });
    const j = await r.json();
    setMsg(j.ok ? "Saved. Live update ho gaya." : (j.error || "Failed"));
    if (j.ok) load();
    return j.ok;
  };

  if (access === "checking") return <div className="card p-6"><p className="muted text-sm">Checking access…</p></div>;
  if (access === "denied") return <div className="card p-6"><p className="display text-xl font-semibold">Access denied</p>
    <p className="muted text-sm mt-2">This account does not have admin access. <Link className="link" href="/">Go home</Link></p></div>;
  if (!data) return <div className="card p-6"><p className="muted text-sm">Loading live data…</p></div>;

  const c = data.counts;
  return <div className="space-y-6">
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <span aria-label="Live" style={{ width: 10, height: 10, borderRadius: 999, background: "#16a34a", display: "inline-block" }} />
      <strong>Live</strong><span className="muted">har 5 second me khud update · last {updated}</span>
      {msg ? <span role="status" className="muted">{msg}</span> : null}
    </div>
    <nav aria-label="Admin sections" className="flex flex-wrap gap-2">
      {TABS.map((t) => <button key={t} onClick={() => setTab(t)} className={tab === t ? "btn-accent-sm" : "btn-outline-sm"} style={{ textTransform: "capitalize" }}>
        {t}{t === "leads" && c.newLeads ? ` (${c.newLeads} new)` : ""}</button>)}
    </nav>

    {tab === "overview" && <section className="grid grid-cols-2 sm:grid-cols-4 gap-4" aria-label="Stats">
      {[["Projects", c.projects], ["Services", c.services], ["Leads", c.leads], ["New leads", c.newLeads], ["Users", c.users], ["Chat messages", c.chat], ["Blog posts", c.blog], ["Skills", c.skills]]
        .map(([l, v]) => <div key={l as string} className="card p-5"><p className="eyebrow">{l}</p><p className="display text-3xl mt-1">{v as number}</p></div>)}
    </section>}

    {tab === "leads" && <section aria-label="Leads"><h2 className="display text-2xl font-semibold mb-4">Leads / contact messages</h2>
      {data.leads.length === 0 ? <p className="muted text-sm">No leads yet. Naya lead aate hi yahan khud dikhega.</p> :
        <div className="space-y-3">{data.leads.map((m: Row) => <article key={m.id} className="card p-4">
          <p className="font-semibold">{m.name} <span className="muted font-normal">· {m.email}</span></p>
          <p className="text-sm mt-1">{m.subject}</p><p className="muted text-sm mt-1">{m.message}</p>
          <div className="flex flex-wrap gap-2 mt-3 items-center">
            <select aria-label="Lead status" className="input w-auto" value={m.status} onChange={(e) => mutate("leads", "update", m.id, { status: e.target.value })}>
              {["new", "read", "replied", "archived"].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button className="btn-outline-sm" onClick={() => { if (confirm("Lead delete karein?")) mutate("leads", "delete", m.id); }}>Delete</button>
            <span className="muted text-xs">{new Date(m.created_at).toLocaleString("en-IN")}</span>
          </div></article>)}</div>}
    </section>}

    {tab === "projects" && <Crud title="Projects" entity="projects" rows={data.projects} mutate={mutate}
      fields={[["slug", "Slug"], ["title", "Title"], ["category", "Category"], ["live_url", "Live URL"], ["status", "Status (published/draft/archived)"], ["description", "Description"]]}
      line={(r: Row) => `${r.title} · ${r.category || ""} · ${r.status}`} />}
    {tab === "services" && <Crud title="Services & prices" entity="services" rows={data.services} mutate={mutate}
      fields={[["slug", "Slug"], ["title", "Name"], ["price_label", "Price label (₹5,999)"], ["description", "Description"]]}
      line={(r: Row) => `${r.title} · ${r.price_label || ""}${r.is_active ? "" : " · hidden"}`} />}
    {tab === "blog" && <Crud title="Blog" entity="blog" rows={data.blog} mutate={mutate}
      fields={[["slug", "Slug"], ["title", "Title"], ["excerpt", "Excerpt"], ["status", "Status (draft/published)"], ["content", "Content"]]}
      line={(r: Row) => `${r.title} · ${r.status}`} />}
    {tab === "skills" && <Crud title="Skills" entity="skills" rows={data.skills} mutate={mutate}
      fields={[["category", "Category"], ["name", "Skill"]]}
      line={(r: Row) => `${r.category} · ${r.name}`} />}

    {tab === "users" && <section aria-label="Users"><h2 className="display text-2xl font-semibold mb-4">RAZY Connect users</h2>
      <div className="space-y-3">{data.users.map((u: Row) => <article key={u.id} className="card p-4 flex flex-wrap gap-3 items-center">
        <div className="flex-1 min-w-52"><p className="font-semibold">{u.name} {u.username ? <span className="muted font-normal">@{u.username}</span> : null}</p>
          <p className="muted text-sm">{u.email} · {u.role || "no profile"}{u.is_admin ? " · ADMIN" : ""}</p></div>
        <button className="btn-outline-sm" onClick={() => mutate("users", "update", u.id, { is_admin: !u.is_admin })}>{u.is_admin ? "Remove admin" : "Make admin"}</button>
        <button className="btn-outline-sm" onClick={() => { if (confirm("User delete karein? Uske chats bhi jayenge.")) mutate("users", "delete", u.id); }}>Delete</button>
      </article>)}</div></section>}

    {tab === "chat" && <section aria-label="Chat"><h2 className="display text-2xl font-semibold mb-4">Chat messages (latest)</h2>
      {data.chat.length === 0 ? <p className="muted text-sm">No chat messages yet.</p> :
        <div className="space-y-2">{data.chat.map((m: Row) => <article key={m.id} className="card p-3 flex flex-wrap gap-3 items-center">
          <p className="flex-1 min-w-52 text-sm"><strong>@{m.sender}</strong> · {m.body} <span className="muted">· {new Date(m.created_at).toLocaleString("en-IN")}</span></p>
          <button className="btn-outline-sm" onClick={() => { if (confirm("Message delete karein?")) mutate("chat", "delete", m.id); }}>Delete</button>
        </article>)}</div>}</section>}
  </div>;
}

function Crud({ title, entity, rows, fields, line, mutate }: {
  title: string; entity: string; rows: Row[]; fields: [string, string][];
  line: (r: Row) => string; mutate: (e: string, op: string, id: string | null, d?: Row) => Promise<boolean>;
}) {
  const [editId, setEditId] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const startEdit = (r: Row) => {
    setEditId(r.id);
    const f = formRef.current; if (!f) return;
    for (const [name] of fields) { const el = f.elements.namedItem(name) as HTMLInputElement | null; if (el) el.value = r[name] ?? ""; }
    f.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget); const payload: Row = {};
    for (const [name] of fields) payload[name] = String(fd.get(name) || "");
    const ok = await mutate(entity, editId ? "update" : "create", editId, payload);
    if (ok) { e.currentTarget.reset(); setEditId(null); }
  };
  return <section aria-label={title}><h2 className="display text-2xl font-semibold mb-4">{title}</h2>
    <form ref={formRef} onSubmit={submit} className="card p-5 grid sm:grid-cols-2 gap-4 mb-5">
      {fields.map(([name, label]) => <label key={name} className="field">{label}
        {name === "description" || name === "content" || name === "excerpt"
          ? <textarea name={name} rows={3} className="input" />
          : <input name={name} className="input" required={name === "slug" || name === "title" || name === "name" || name === "category"} />}
      </label>)}
      <div className="flex gap-2 items-end">
        <button className="btn-accent">{editId ? "Save changes" : `Add ${title.slice(0, -1).toLowerCase()}`}</button>
        {editId ? <button type="button" className="btn-outline" onClick={() => { setEditId(null); formRef.current?.reset(); }}>Cancel</button> : null}
      </div>
    </form>
    <div className="space-y-2">{rows.map((r) => <article key={r.id} className="card p-3 flex flex-wrap gap-3 items-center">
      <p className="flex-1 min-w-52 text-sm">{line(r)}</p>
      <button className="btn-outline-sm" onClick={() => startEdit(r)}>Edit</button>
      <button className="btn-outline-sm" onClick={() => { if (confirm("Delete karein?")) mutate(entity, "delete", r.id); }}>Delete</button>
    </article>)}</div>
  </section>;
}
