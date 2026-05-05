import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import db from '@/lib/db';
import { makeSessionCookie, SessionUser } from '@/lib/session';

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
  if (!user) return NextResponse.json({ error: 'Invalid credentials' });
  const match = await bcrypt.compare(password, user.password);
  if (!match) return NextResponse.json({ error: 'Invalid credentials' });
  const sessionUser: SessionUser = { id: user.id, name: user.name, email: user.email, role: user.role };
  const res = NextResponse.json({ success: true, user: sessionUser });
  res.headers.set('Set-Cookie', makeSessionCookie(sessionUser));
  return res;
}
