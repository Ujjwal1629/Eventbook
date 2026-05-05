import { cookies } from 'next/headers';

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

const SESSION_COOKIE = 'eb_session';

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(Buffer.from(raw, 'base64').toString('utf8')) as SessionUser;
  } catch {
    return null;
  }
}

export function makeSessionCookie(user: SessionUser): string {
  const encoded = Buffer.from(JSON.stringify(user)).toString('base64');
  return `${SESSION_COOKIE}=${encoded}; Path=/; HttpOnly; SameSite=Lax`;
}

export function clearSessionCookie(): string {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}
