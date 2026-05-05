import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { getSession } from '@/lib/session';

export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: 'Not logged in' }, { status: 401 });
  const { event_id, seats } = await req.json();
  const seatsWanted = parseInt(seats) || 1;
  const event = db.prepare('SELECT * FROM events WHERE id = ?').get(event_id) as any;
  if (!event) return NextResponse.json({ error: 'Event not found' });
  const available = event.total_seats - event.booked_seats;
  if (seatsWanted > available) return NextResponse.json({ error: 'Not enough seats available' });
  const existing = db.prepare('SELECT * FROM bookings WHERE user_id = ? AND event_id = ?').get(user.id, event_id);
  if (existing) return NextResponse.json({ error: 'You already booked this event' });
  db.prepare('INSERT INTO bookings (user_id, event_id, seats) VALUES (?, ?, ?)').run(user.id, event_id, seatsWanted);
  db.prepare('UPDATE events SET booked_seats = booked_seats + ? WHERE id = ?').run(seatsWanted, event_id);
  return NextResponse.json({ success: true });
}
