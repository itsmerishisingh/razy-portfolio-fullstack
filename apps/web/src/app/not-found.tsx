import Link from "next/link";
export default function NotFound(){ return <main className="wrap py-20 text-center">
<p className="eyebrow">404</p><h1 className="display text-5xl font-semibold mt-3">Page not found</h1>
<p className="muted mt-4">The page you are looking for does not exist or has moved.</p>
<p className="mt-8"><Link href="/" className="btn-accent">Go home</Link></p></main>; }
