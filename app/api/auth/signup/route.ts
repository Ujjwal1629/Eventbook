import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import db from '@/lib/db';
import { makeSessionCookie, SessionUser } from '@/lib/session';

export async function POST(req: NextRequest) {
  const { name, email, password } = await req.json();
  if (!name || !email || !password) {
    return NextResponse.json({ error: 'All fields required' });
  }
  const hashed = await bcrypt.hash(password, 10);
  try {
    const stmt = db.prepare('INSERT INTO users (name, email, password) VALUES (?, ?, ?)');
    const result = stmt.run(name, email, hashed);
    const user = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get(result.lastInsertRowid) as SessionUser;
    const res = NextResponse.json({ success: true, user });
    res.headers.set('Set-Cookie', makeSessionCookie(user));
    return res;
  } catch {
    return NextResponse.json({ error: 'Email already in use' });
  }
}
