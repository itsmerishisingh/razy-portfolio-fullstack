"use client"; import { ErrorState } from "@/components/states";
export default function ErrorPage({error,reset}:{error:Error;reset:()=>void}){
  return <main className="wrap py-16"><ErrorState message={error.message||"Unexpected error."}/>
  <p className="text-center mt-6"><button className="btn-accent" onClick={reset}>Try again</button></p></main>;
}
