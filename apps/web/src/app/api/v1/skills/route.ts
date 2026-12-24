import { ok } from '@/server/http/responses'; import { skillGroups } from '@/lib/data/skills';
export async function GET(){ return ok({items:skillGroups}); }
