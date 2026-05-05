import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { getSession } from '@/lib/session';

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ event_id: string }> }) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: 'Not logged in' }, { status: 401 });
  const { event_id } = await params;
  const booking = db.prepare('SELECT * FROM bookings WHERE user_id = ? AND event_id = ?').get(user.id, event_id) as any;
  if (!booking) return NextResponse.json({ error: 'Booking not found' });
  db.prepare('DELETE FROM bookings WHERE id = ?').run(booking.id);
  db.prepare('UPDATE events SET booked_seats = booked_seats - ? WHERE id = ?').run(booking.seats, event_id);
  return NextResponse.json({ success: true });
}
