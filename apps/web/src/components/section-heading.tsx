export default function SectionHeading({index,eyebrow,title,children}:{index?:string;eyebrow:string;title:string;children?:React.ReactNode}){
  return <div className="mb-8 reveal"><p className="eyebrow heading-eyebrow">{index?`${index} — `:""}{eyebrow}</p>
  <h2 className="display text-3xl md:text-4xl font-semibold mt-2">{title}</h2>{children?<div className="muted mt-3 max-w-2xl">{children}</div>:null}</div>;
}
