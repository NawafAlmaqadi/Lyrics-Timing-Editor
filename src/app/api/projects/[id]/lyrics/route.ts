import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { GUEST_ID, ensureGuestUser } from '@/lib/guest';

async function owns(pid: string) {
  return !!(await prisma.project.findFirst({ where: { id: pid, userId: GUEST_ID } }));
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  await ensureGuestUser();
  if (!(await owns(params.id))) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(
    await prisma.lyric.findMany({ where: { projectId: params.id }, orderBy: { orderIndex: 'asc' } })
  );
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  await ensureGuestUser();
  if (!(await owns(params.id))) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const { lyrics } = await req.json();
  if (!Array.isArray(lyrics)) return NextResponse.json({ error: 'lyrics must be array' }, { status: 400 });
  const result = await prisma.$transaction([
    prisma.lyric.deleteMany({ where: { projectId: params.id } }),
    prisma.lyric.createMany({
      data: lyrics.map((l: any) => ({
        projectId: params.id,
        startTime: l.startTime,
        endTime: l.endTime ?? null,
        text: l.text,
        orderIndex: l.orderIndex,
      })),
    }),
    prisma.project.update({ where: { id: params.id }, data: { updatedAt: new Date() } }),
  ]);
  return NextResponse.json({ saved: (result[1] as any).count });
}
