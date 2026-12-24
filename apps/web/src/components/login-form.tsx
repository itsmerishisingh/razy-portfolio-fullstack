"use client"; import { useState } from "react"; import { supabaseBrowser, supabasePublicReady } from "@/lib/supabase-browser";
export default function LoginForm(){
  const [msg,setMsg]=useState("");
  if(!supabasePublicReady) return <div className="card p-6"><p className="display text-xl font-semibold">Login is not configured yet</p>
    <p className="muted text-sm mt-2">Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (plus SUPABASE_SERVICE_ROLE_KEY and ADMIN_EMAILS on the server) to enable admin login. The public site works without them.</p></div>;
  async function onSubmit(e:React.FormEvent<HTMLFormElement>){ e.preventDefault();
    const fd=new FormData(e.currentTarget); const sb=supabaseBrowser(); if(!sb) return;
    const {error}=await sb.auth.signInWithPassword({email:String(fd.get("email")),password:String(fd.get("password"))});
    if(error) setMsg(error.message); else window.location.href="/admin";
  }
  return <form onSubmit={onSubmit} className="card p-6 space-y-4" aria-label="Admin login">
    <label className="field">Email<input name="email" type="email" required className="input" autoComplete="email"/></label>
    <label className="field">Password<input name="password" type="password" required className="input" autoComplete="current-password"/></label>
    <button className="btn-accent">Sign in</button>{msg?<p role="alert" className="text-sm">{msg}</p>:null}</form>;
}
