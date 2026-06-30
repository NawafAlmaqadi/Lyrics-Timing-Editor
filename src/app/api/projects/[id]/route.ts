import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { extractVideoId } from '@/lib/utils';
import { GUEST_ID, ensureGuestUser } from '@/lib/guest';

function parseMeta(notes: string | null): Record<string, unknown> {
  try { return JSON.parse(notes ?? '{}'); } catch { return {}; }
}

async function getProject(id: string) {
  return prisma.project.findFirst({
    where: { id, userId: GUEST_ID },
    include: { lyrics: { orderBy: { orderIndex: 'asc' } } },
  });
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  await ensureGuestUser();
  const p = await getProject(params.id);
  if (!p) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(p);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  await ensureGuestUser();
  const p = await getProject(params.id);
  if (!p) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const body = await req.json();

  // Merge isPublished into the notes JSON field (no migration needed)
  let notesUpdate: string | undefined;
  if (body.isPublished !== undefined) {
    const meta = parseMeta(p.notes);
    meta.isPublished = body.isPublished;
    notesUpdate = JSON.stringify(meta);
  }

  const updated = await prisma.project.update({
    where: { id: params.id },
    data: {
      ...(body.title !== undefined ? { title: body.title } : {}),
      ...(body.isFavorite !== undefined ? { isFavorite: body.isFavorite } : {}),
      ...(body.youtubeUrl ? { youtubeUrl: body.youtubeUrl, videoId: extractVideoId(body.youtubeUrl) ?? p.videoId } : {}),
      ...(notesUpdate !== undefined ? { notes: notesUpdate } : {}),
    },
    include: { lyrics: { orderBy: { orderIndex: 'asc' } } },
  });

  // Return isPublished derived from notes
  const meta = parseMeta(updated.notes);
  return NextResponse.json({ ...updated, isPublished: meta.isPublished ?? false });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await ensureGuestUser();
  const p = await getProject(params.id);
  if (!p) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  await prisma.project.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
