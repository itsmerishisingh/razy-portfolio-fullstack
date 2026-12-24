export interface ApiEnvelope<T> { ok:boolean; data:T|null; error:string|null; }
export async function apiFetch<T>(path:string, init?:RequestInit):Promise<ApiEnvelope<T>>{
  const res = await fetch(path,{...init,headers:{'Content-Type':'application/json',...(init?.headers||{})}});
  return res.json() as Promise<ApiEnvelope<T>>;
}
