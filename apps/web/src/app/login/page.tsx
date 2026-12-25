import type { Metadata } from "next"; import LoginForm from "@/components/login-form";
export const metadata:Metadata={title:"Login",robots:{index:false,follow:false}};
export default function Login(){ return <main className="wrap py-12 max-w-md"><p className="eyebrow">Admin</p>
<h1 className="display text-4xl font-semibold mt-2">Login</h1><div className="mt-8"><LoginForm/></div></main>; }
