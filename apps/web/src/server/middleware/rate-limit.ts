/** In-memory sliding-window rate limiter. Limitation: per-instance only — on serverless/multi-instance deployments each instance counts separately. Use a shared store (e.g. Upstash/Redis) for strict global limits. */
const hits = new Map<string, number[]>();
export function rateLimit(key:string, limit:number, windowMs:number, now=Date.now()){
  const arr = (hits.get(key)||[]).filter(t=>now-t<windowMs);
  if (arr.length>=limit){ hits.set(key,arr); return { allowed:false, remaining:0, retryAfterMs: windowMs-(now-arr[0]) }; }
  arr.push(now); hits.set(key,arr);
  return { allowed:true, remaining:limit-arr.length, retryAfterMs:0 };
}
export function clientIp(req:Request){ return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown"; }
export function __resetRateLimit(){ hits.clear(); }
