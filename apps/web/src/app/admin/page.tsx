import type { Metadata } from "next"; import AdminDashboard from "@/components/admin-dashboard";
export const metadata:Metadata={title:"Admin",robots:{index:false,follow:false}};
export default function Admin(){ return <main className="wrap py-12"><p className="eyebrow">Admin</p>
<h1 className="display text-4xl font-semibold mt-2">Dashboard</h1><div className="mt-8"><AdminDashboard/></div></main>; }
