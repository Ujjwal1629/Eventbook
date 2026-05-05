import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { getSession } from '@/lib/session';

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: 'Not logged in' }, { status: 401 });
  const bookings = db.prepare(`
    SELECT b.id, b.seats, b.booked_at, e.title, e.date, e.location, e.id as event_id
    FROM bookings b JOIN events e ON b.event_id = e.id
    WHERE b.user_id = ?
    ORDER BY b.booked_at DESC
  `).all(user.id);
  return NextResponse.json(bookings);
}
