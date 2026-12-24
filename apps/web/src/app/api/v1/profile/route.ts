import { ok } from '@/server/http/responses'; import { profile } from '@/lib/data/profile'; import { services } from '@/lib/data/services';
export async function GET(){ return ok({profile,services}); }
