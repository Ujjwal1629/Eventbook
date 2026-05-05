'use client';
import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/Navbar';
import { ToastContainer, useToast } from '@/components/Toast';
import { categoryColors, getCategory, formatDateLong, formatTime } from '@/lib/utils';

interface Event { id: number; title: string; description: string; date: string; location: string; total_seats: number; booked_seats: number; }
interface Booking { event_id: number; seats: number; }

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user, loading, logout } = useAuth();
  const { toasts, toast } = useToast();
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(null);
  const [myBooking, setMyBooking] = useState<Booking | null>(null);
  const [seatCount, setSeatCount] = useState(1);
  const [booking, setBooking] = useState(false);
  const [bookErr, setBookErr] = useState('');
  const [attendeeName, setAttendeeName] = useState('');
  const [attendeeMobile, setAttendeeMobile] = useState('');
  const [attendeeCity, setAttendeeCity] = useState('');
  const [cancelModal, setCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const loadEvent = async () => {
    const res = await fetch('/api/events');
    const events: Event[] = await res.json();
    const found = events.find(e => e.id === parseInt(id));
    if (!found) { router.push('/'); return; }
    setEvent(found);
  };

  const loadMyBooking = async () => {
    const res = await fetch('/api/my-bookings');
    if (res.status === 401) return;
    const bookings: Booking[] = await res.json();
    const found = bookings.find(b => b.event_id === parseInt(id));
    setMyBooking(found || null);
  };

  useEffect(() => { loadEvent(); }, [id]);
  useEffect(() => { if (!loading && user) loadMyBooking(); }, [loading, user, id]);

  const bookNow = async () => {
    setBookErr('');
    if (!attendeeName.trim()) { setBookErr('Please enter your name'); return; }
    if (!attendeeMobile.trim() || !/^\d{10}$/.test(attendeeMobile.trim())) { setBookErr('Please enter a valid 10-digit mobile number'); return; }
    if (!attendeeCity.trim()) { setBookErr('Please enter your city'); return; }
    setBooking(true);
    const res = await fetch('/api/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_id: parseInt(id), seats: seatCount }),
    });
    const data = await res.json();
    setBooking(false);
    if (data.error) { setBookErr(data.error); return; }
    toast('Booking confirmed! 🎉', 'success');
    loadEvent(); loadMyBooking();
  };

  const confirmCancel = async () => {
    setCancelling(true);
    const res = await fetch(`/api/book/${id}`, { method: 'DELETE' });
    const data = await res.json();
    setCancelling(false);
    setCancelModal(false);
    if (data.success) { toast('Booking cancelled', 'error'); loadEvent(); setMyBooking(null); }
  };

  const copyLink = () => { navigator.clipboard.writeText(window.location.href); toast('Link copied!', 'success'); };

  if (!event) return <div style={{ textAlign: 'center', padding: '100px 20px', color: '#6b7280', fontFamily: 'Inter,sans-serif' }}>Loading event...</div>;

  const cat = getCategory(event.title);
  const style = categoryColors[cat] || categoryColors.Other;
  const available = event.total_seats - event.booked_seats;
  const pct = Math.round((event.booked_seats / event.total_seats) * 100);
  const soldOut = available <= 0;
  const almostFull = pct >= 80 && !soldOut;
  const dateStr = formatDateLong(event.date);
  const timeStr = formatTime(event.date);

  return (
    <>
      <Navbar user={user} onLogout={logout} />

      {/* Hero */}
      <div style={{ minHeight: 340, display: 'flex', alignItems: 'flex-end', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: style.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10rem' }}>
          <span style={{ opacity: 0.25 }}>{style.emoji}</span>
        </div>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(15,10,40,0.92) 0%, rgba(15,10,40,0.4) 60%, rgba(15,10,40,0.15) 100%)' }} />
        <div style={{ position: 'relative', padding: '40px', width: '100%' }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.75)', fontSize: '0.85rem', fontWeight: 600, textDecoration: 'none', marginBottom: 20 }}>← Back to Events</Link>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'white', letterSpacing: '-0.5px', lineHeight: 1.15, marginBottom: 14, maxWidth: 700 }}>{event.title}</h1>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {[`${style.emoji} ${cat}`, `📅 ${dateStr}`, `📍 ${event.location}`, ...(almostFull ? ['🔥 Almost Full'] : []), ...(soldOut ? ['❌ Sold Out'] : [])].map(tag => (
              <div key={tag} style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(6px)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', fontSize: '0.8rem', fontWeight: 600, padding: '5px 13px', borderRadius: 20 }}>{tag}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 28, maxWidth: 1100, margin: '0 auto', padding: '36px 24px 60px', alignItems: 'start' }}>
        {/* Left */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {[
            { title: '📋 About this Event', content: <p style={{ color: '#4b5563', fontSize: '0.93rem', lineHeight: 1.75 }}>{event.description || 'No description provided for this event.'}</p> },
            {
              title: '📌 Event Details', content: (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  {[['Date', dateStr], ['Time', timeStr], ['Venue', event.location], ['Category', `${style.emoji} ${cat}`], ['Total Capacity', `${event.total_seats} seats`], ['Seats Booked', `${event.booked_seats} seats (${pct}% full)`]].map(([label, value]) => (
                    <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: '#6b7280' }}>{label}</span>
                      <span style={{ fontSize: '0.92rem', fontWeight: 600, color: '#1e1b2e' }}>{value}</span>
                    </div>
                  ))}
                </div>
              )
            },
            {
              title: '💺 Seat Availability', content: (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 6, fontWeight: 600 }}>
                    <span style={{ color: '#7c3aed' }}>{available} seats remaining</span>
                    <span style={{ color: '#6b7280' }}>{event.total_seats} total</span>
                  </div>
                  <div className="seats-bar" style={{ height: 12, borderRadius: 8 }}><div className={`seats-bar-fill ${pct >= 80 ? 'danger' : ''}`} style={{ width: `${pct}%`, borderRadius: 8 }} /></div>
                  <p style={{ marginTop: 12, fontSize: '0.82rem', color: '#6b7280' }}>
                    {soldOut ? '❌ This event is fully booked.' : almostFull ? `🔥 Only ${available} seats left — book soon!` : '✅ Seats are available. Book before they run out.'}
                  </p>
                </>
              )
            }
          ].map(({ title, content }) => (
            <div key={title} style={{ background: 'white', borderRadius: 16, padding: 28, boxShadow: '0 4px 24px rgba(124,58,237,0.08)', border: '1px solid #e5e7eb' }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', gap: 8 }}>{title}</h2>
              {content}
            </div>
          ))}
        </div>

        {/* Right: Booking Sidebar */}
        <div style={{ position: 'sticky', top: 80 }}>
          <div style={{ background: 'white', borderRadius: 16, boxShadow: '0 12px 48px rgba(124,58,237,0.15)', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
            <div style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', padding: 24, color: 'white' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, opacity: 0.75, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 4 }}>Entry</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>Free <span style={{ fontSize: '0.9rem', fontWeight: 400, opacity: 0.7 }}>/ seat</span></div>
            </div>
            <div style={{ padding: 24 }}>
              <div style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 6, fontWeight: 600 }}>
                  <span style={{ color: soldOut ? '#ef4444' : '#7c3aed' }}>{soldOut ? 'Sold Out' : `${available} left`}</span>
                  <span style={{ color: '#6b7280' }}>{pct}% filled</span>
                </div>
                <div className="seats-bar"><div className={`seats-bar-fill ${pct >= 80 ? 'danger' : ''}`} style={{ width: `${pct}%` }} /></div>
              </div>

              {myBooking ? (
                <>
                  <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: 14, textAlign: 'center', color: '#14532d', fontWeight: 700, fontSize: '0.9rem', marginBottom: 16 }}>
                    ✓ You&apos;ve booked this event ({myBooking.seats} seat{myBooking.seats > 1 ? 's' : ''})
                  </div>
                  <button className="btn btn-danger btn-block" onClick={() => setCancelModal(true)}>Cancel Booking</button>
                </>
              ) : soldOut ? (
                <>
                  <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: 14, textAlign: 'center', color: '#991b1b', fontWeight: 700, fontSize: '0.9rem', marginBottom: 16 }}>❌ Sold Out</div>
                  <button className="btn btn-ghost btn-block" disabled>No seats available</button>
                </>
              ) : user ? (
                <>
                  {/* Attendee details */}
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>Your Details</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <input
                        value={attendeeName}
                        onChange={e => setAttendeeName(e.target.value)}
                        placeholder="Full name"
                        style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: '0.85rem', fontFamily: 'Inter,sans-serif', color: '#1e1b2e', outline: 'none', boxSizing: 'border-box' }}
                        onFocus={e => e.target.style.borderColor = '#7c3aed'}
                        onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                      />
                      <input
                        value={attendeeMobile}
                        onChange={e => setAttendeeMobile(e.target.value.replace(/\D/, ''))}
                        placeholder="Mobile number (10 digits)"
                        maxLength={10}
                        style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: '0.85rem', fontFamily: 'Inter,sans-serif', color: '#1e1b2e', outline: 'none', boxSizing: 'border-box' }}
                        onFocus={e => e.target.style.borderColor = '#7c3aed'}
                        onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                      />
                      <input
                        value={attendeeCity}
                        onChange={e => setAttendeeCity(e.target.value)}
                        placeholder="Your city"
                        style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: '0.85rem', fontFamily: 'Inter,sans-serif', color: '#1e1b2e', outline: 'none', boxSizing: 'border-box' }}
                        onFocus={e => e.target.style.borderColor = '#7c3aed'}
                        onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                      />
                    </div>
                  </div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1e1b2e', marginBottom: 10 }}>How many seats?</div>
                  <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #e5e7eb', borderRadius: 10, overflow: 'hidden', marginBottom: 16 }}>
                    <button disabled={seatCount <= 1} onClick={() => setSeatCount(s => Math.max(1, s - 1))} style={{ width: 44, height: 44, border: 'none', background: '#f9f9ff', fontSize: '1.3rem', fontWeight: 700, color: '#7c3aed', cursor: 'pointer', flexShrink: 0 }}>−</button>
                    <div style={{ flex: 1, textAlign: 'center', fontSize: '1.1rem', fontWeight: 800, color: '#1e1b2e', borderLeft: '1.5px solid #e5e7eb', borderRight: '1.5px solid #e5e7eb', height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{seatCount}</div>
                    <button disabled={seatCount >= available} onClick={() => setSeatCount(s => Math.min(available, s + 1))} style={{ width: 44, height: 44, border: 'none', background: '#f9f9ff', fontSize: '1.3rem', fontWeight: 700, color: '#7c3aed', cursor: 'pointer', flexShrink: 0 }}>+</button>
                  </div>
                  {bookErr && <div className="alert alert-error">⚠ {bookErr}</div>}
                  <button className="btn btn-primary btn-block btn-lg" disabled={booking} onClick={bookNow}>
                    {booking ? 'Booking...' : 'Confirm Booking'}
                  </button>
                </>
              ) : (
                <>
                  <p style={{ fontSize: '0.85rem', color: '#6b7280', marginBottom: 14 }}>Sign in to book your seats for this event.</p>
                  <Link href="/login" className="btn btn-primary btn-block btn-lg" style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>Login to Book</Link>
                  <Link href="/signup" className="btn btn-ghost btn-block" style={{ display: 'flex', justifyContent: 'center' }}>Create free account</Link>
                </>
              )}

              <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '16px 0' }} />
              <div style={{ fontSize: '0.78rem', color: '#6b7280', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div>📅 <strong>{dateStr}</strong></div>
                <div>⏰ <strong>{timeStr}</strong></div>
                <div>📍 <strong>{event.location}</strong></div>
              </div>
              <button onClick={copyLink} style={{ marginTop: 16, width: '100%', padding: 9, borderRadius: 8, border: '1.5px solid #e5e7eb', background: 'white', fontSize: '0.8rem', fontWeight: 600, color: '#6b7280', cursor: 'pointer', fontFamily: 'Inter,sans-serif' }}>🔗 Copy Link</button>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Confirmation Modal */}
      {cancelModal && (
        <div onClick={() => setCancelModal(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(30,27,46,0.6)', backdropFilter: 'blur(4px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: 20, padding: 36, width: '100%', maxWidth: 420, boxShadow: '0 24px 80px rgba(0,0,0,0.18)', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: 16 }}>🗑️</div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#1e1b2e', marginBottom: 8 }}>Cancel Booking?</h3>
            <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: 6 }}>You are about to cancel your booking for:</p>
            <p style={{ color: '#7c3aed', fontWeight: 700, fontSize: '0.95rem', marginBottom: 24 }}>{event?.title}</p>
            <p style={{ color: '#9ca3af', fontSize: '0.82rem', marginBottom: 28 }}>This action cannot be undone. Your seats will be released.</p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => setCancelModal(false)} className="btn btn-ghost" style={{ flex: 1 }}>Keep Booking</button>
              <button disabled={cancelling} onClick={confirmCancel} className="btn btn-danger" style={{ flex: 1 }}>
                {cancelling ? 'Cancelling...' : 'Yes, Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer toasts={toasts} />
    </>
  );
}
