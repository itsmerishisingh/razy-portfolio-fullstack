import { ok } from '@/server/http/responses'; import { faqs } from '@/lib/data/faq';
export async function GET(){ return ok({items:faqs}); }
