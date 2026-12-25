"use client"; import { useState } from "react"; import { trackEvent } from "@/lib/analytics";
export default function ContactForm(){
  const [state,setState]=useState<{kind:"idle"|"sending"|"ok"|"error";msg?:string}>({kind:"idle"});
  async function onSubmit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault(); setState({kind:"sending"});
    const fd=new FormData(e.currentTarget);
    const body=Object.fromEntries(["name","email","subject","message","website"].map(k=>[k,String(fd.get(k)||"")]));
    try{ const res=await fetch("/api/v1/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
      const json=await res.json();
      if(json.ok){ trackEvent("contact_form_submit"); setState({kind:"ok",msg:"Message received. I will reply by email."}); }
      else setState({kind:"error",msg:json.error||"Could not send. Please email officialrishiistudios@gmail.com."});
    }catch{ setState({kind:"error",msg:"Network error. Please email officialrishiistudios@gmail.com."}); }
  }
  return <form onSubmit={onSubmit} className="card p-6 space-y-4" aria-label="Contact form">
    <div className="grid sm:grid-cols-2 gap-4">
      <label className="field">Name<input name="name" required minLength={2} autoComplete="name" className="input"/></label>
      <label className="field">Email<input name="email" type="email" required autoComplete="email" className="input"/></label>
    </div>
    <label className="field">Subject<input name="subject" required minLength={3} className="input"/></label>
    <label className="field">Message<textarea name="message" required minLength={10} rows={6} className="input"/></label>
    <label className="hidden" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
    <button className="btn-accent" disabled={state.kind==="sending"}>{state.kind==="sending"?"Sending…":"Send message"}</button>
    {state.msg?<p role={state.kind==="error"?"alert":"status"} className="text-sm">{state.msg}</p>:null}
  </form>;
}
