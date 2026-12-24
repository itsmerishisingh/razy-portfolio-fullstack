import { ok } from '@/server/http/responses'; import { listBlog } from '@/server/repositories/blog';
export async function GET(){ const {items,source}=await listBlog(); return ok({items,source}); }
