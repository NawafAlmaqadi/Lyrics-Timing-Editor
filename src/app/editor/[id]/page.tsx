import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { ensureGuestUser, GUEST_ID } from '@/lib/guest';
import { LyricsEditor } from '@/components/LyricsEditor';

async function fetchProject(id: string) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await prisma.project.findFirst({
        where: { id, userId: GUEST_ID },
        include: { lyrics: { orderBy: { orderIndex: 'asc' } } },
      });
    } catch (e: any) {
      if (attempt === 2) throw e;
      await new Promise(r => setTimeout(r, 800 * (attempt + 1)));
    }
  }
}

export default async function EditorPage({ params }: { params: { id: string } }) {
  await ensureGuestUser();
  const raw = await fetchProject(params.id);
  if (!raw) notFound();

  // Derive isPublished from notes JSON (no DB migration needed)
  let isPublished = false;
  try { isPublished = JSON.parse(raw.notes ?? '{}').isPublished ?? false; } catch {}

  const project = {
    ...raw,
    isPublished,
    lyrics: raw.lyrics.map((l) => ({ ...l, endTime: l.endTime ?? null })),
    createdAt: raw.createdAt.toISOString(),
    updatedAt: raw.updatedAt.toISOString(),
  };

  return <LyricsEditor project={project as any} />;
}

export async function generateMetadata({ params }: { params: { id: string } }) {
  try {
    const p = await prisma.project.findFirst({ where: { id: params.id } });
    return { title: p ? `${p.title} — Lyrics Editor` : 'Lyrics Editor' };
  } catch {
    return { title: 'Lyrics Editor' };
  }
}
