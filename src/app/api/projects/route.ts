import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { extractVideoId } from '@/lib/utils';
import { GUEST_ID, ensureGuestUser } from '@/lib/guest';

function parseMeta(notes: string | null): { isPublished: boolean } {
  try { return { isPublished: false, ...JSON.parse(notes ?? '{}') }; }
  catch { return { isPublished: false }; }
}

export async function GET(req: NextRequest) {
  await ensureGuestUser();
  const { searchParams } = new URL(req.url);
  const search = searchParams.get('search') ?? '';
  const favOnly = searchParams.get('favorites') === '1';

  const projects = await prisma.project.findMany({
    where: {
      userId: GUEST_ID,
      ...(favOnly ? { isFavorite: true } : {}),
      ...(search ? { title: { contains: search, mode: 'insensitive' } } : {}),
    },
    select: {
      id: true, title: true, youtubeUrl: true, videoId: true,
      language: true, author: true, isFavorite: true, notes: true,
      userId: true, createdAt: true, updatedAt: true,
      _count: { select: { lyrics: true } },
    },
    orderBy: { updatedAt: 'desc' },
  });

  // Derive isPublished from the notes JSON, don't expose raw notes
  const result = projects.map(({ notes, ...p }) => ({
    ...p,
    isPublished: parseMeta(notes).isPublished,
  }));

  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  await ensureGuestUser();
  const { title, youtubeUrl, language, author } = await req.json();
  if (!title || !youtubeUrl)
    return NextResponse.json({ error: 'title and youtubeUrl required' }, { status: 400 });

  const videoId = extractVideoId(youtubeUrl);
  if (!videoId)
    return NextResponse.json({ error: 'Invalid YouTube URL' }, { status: 400 });

  const project = await prisma.project.create({
    data: { title, youtubeUrl, videoId, language: language ?? null, author: author ?? null, userId: GUEST_ID },
    include: { lyrics: true },
  });
  return NextResponse.json(project, { status: 201 });
}
