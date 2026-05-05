import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { getSession } from '@/lib/session';

export async function GET() {
  const user = await getSession();
  if (!user || user.role !== 'admin') return NextResponse.json({ error: 'Admin only' }, { status: 403 });
  const bookings = db.prepare(`
    SELECT b.id, b.seats, b.booked_at, u.name as user_name, u.email, e.title as event_title, e.date
    FROM bookings b
    JOIN users u ON b.user_id = u.id
    JOIN events e ON b.event_id = e.id
    ORDER BY b.booked_at DESC
  `).all();
  return NextResponse.json(bookings);
}
