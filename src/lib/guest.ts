import { prisma } from './prisma';

export const GUEST_ID = 'guest-user-local';

export async function ensureGuestUser() {
  await withDatabaseRetry(() =>
    prisma.user.upsert({
      where: { id: GUEST_ID },
      update: {},
      create: { id: GUEST_ID, name: 'Guest', email: 'guest@local.app' },
    })
  );
}

async function withDatabaseRetry<T>(operation: () => Promise<T>): Promise<T> {
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      if (attempt === maxAttempts || !isTransientConnectionError(error)) {
        throw error;
      }

      await new Promise((resolve) => setTimeout(resolve, 1500 * attempt));
    }
  }

  throw new Error('Database operation failed after retries');
}

function isTransientConnectionError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return (
    error.message.includes("Can't reach database server") ||
    error.message.includes('Timed out fetching a new connection') ||
    error.message.includes('P1001')
  );
}
