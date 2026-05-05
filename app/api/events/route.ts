import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { getSession } from '@/lib/session';

export async function GET() {
  const events = db.prepare('SELECT * FROM events ORDER BY date ASC').all();
  return NextResponse.json(events);
}

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user || user.role !== 'admin') return NextResponse.json({ error: 'Admin only' }, { status: 403 });
  const { title, description, date, location, total_seats, image } = await req.json();
  if (!title || !date || !location || !total_seats) return NextResponse.json({ error: 'Missing fields' });
  const stmt = db.prepare('INSERT INTO events (title, description, date, location, total_seats, image) VALUES (?, ?, ?, ?, ?, ?)');
  const result = stmt.run(title, description || '', date, location, parseInt(total_seats), image || '');
  const event = db.prepare('SELECT * FROM events WHERE id = ?').get(result.lastInsertRowid);
  return NextResponse.json({ success: true, event });
}
