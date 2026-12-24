import { NextResponse } from 'next/server'; import { openApiSpec } from '@/server/openapi';
export async function GET(){ return NextResponse.json(openApiSpec); }
