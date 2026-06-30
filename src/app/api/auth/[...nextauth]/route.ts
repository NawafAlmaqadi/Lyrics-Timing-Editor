// Auth is disabled — this file exists only to satisfy Next.js routing.
import { NextResponse } from 'next/server';
export async function GET() { return NextResponse.json({ disabled: true }); }
export async function POST() { return NextResponse.json({ disabled: true }); }
