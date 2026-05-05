'use client';
import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/Navbar';
import { ToastContainer, useToast } from '@/components/Toast';
import { categoryColors, getCategory, formatDate } from '@/lib/utils';

interface Event {
  id: number; title: string; description: string;
  date: string; location: string; total_seats: number; booked_seats: number;
}

const CATEGORIES = ['All', 'Music', 'Tech', 'Sports', 'Arts', 'Food', 'Education'];
const CAT_EMOJI: Record<string, string> = { Music: '🎵', Tech: '💻', Sports: '🏆', Arts: '🎭', Food: '🍽', Education: '🎓' };

export default function Home() {
  const { user, loading, logout } = useAuth();
  const { toasts, toast } = useToast();
  const [events, setEvents] = useState<Event[]>([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [bookModal, setBookModal] = useState<{ event: Event } | null>(null);
  const [seatCount, setSeatCount] = useState(1);
  const [booking, setBooking] = useState(false);
  const [bookErr, setBookErr] = useState('');
  const [attendeeName, setAttendeeName] = useState('');
  const [attendeeMobile, setAttendeeMobile] = useState('');
  const [attendeeCity, setAttendeeCity] = useState('');

  const loadEvents = () => {
    fetch('/api/events').then(r => r.json()).then(setEvents);
  };

  useEffect(() => { loadEvents(); }, []);

  const filtered = useMemo(() => {
    let list = events;
    if (activeCategory !== 'All') list = list.filter(e => getCategory(e.title) === activeCategory);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(e => e.title.toLowerCase().includes(q) || e.location.toLowerCase().includes(q) || (e.description || '').toLowerCase().includes(q));
    }
    return list;
  }, [events, search, activeCategory]);

  const stats = useMemo(() => ({
    total: events.length,
    available: events.reduce((s, e) => s + (e.total_seats - e.booked_seats), 0),
    booked: events.reduce((s, e) => s + e.booked_seats, 0),
  }), [events]);

  const openBook = (e: Event) => {
    if (!user) { window.location.href = '/login'; return; }
    setBookModal({ event: e });
    setSeatCount(1);
    setBookErr('');
    setAttendeeName('');
    setAttendeeMobile('');
    setAttendeeCity('');
  };

  const confirmBook = async () => {
    if (!bookModal) return;
    if (!attendeeName.trim()) { setBookErr('Please enter your name'); return; }
    if (!attendeeMobile.trim() || !/^\d{10}$/.test(attendeeMobile.trim())) { setBookErr('Please enter a valid 10-digit mobile number'); return; }
    if (!attendeeCity.trim()) { setBookErr('Please enter your city'); return; }
    setBooking(true);
    const res = await fetch('/api/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_id: bookModal.event.id, seats: seatCount }),
    });
    const data = await res.json();
    setBooking(false);
    if (data.error) { setBookErr(data.error); return; }
    setBookModal(null);
    toast('Booking confirmed! 🎉', 'success');
    loadEvents();
  };

  if (loading) return null;

  return (
    <>
      <Navbar user={user} onLogout={logout} />

      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg,#7c3aed 0%,#5b21b6 50%,#4c1d95 100%)', padding: '72px 40px 80px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'relative', maxWidth: 640, margin: '0 auto' }}>
          <div style={{ display: 'inline-block', background: 'rgba(255,255,255,0.15)', color: 'white', fontSize: '0.78rem', fontWeight: 600, letterSpacing: '1.5px', textTransform: 'uppercase', padding: '5px 14px', borderRadius: 20, marginBottom: 20, border: '1px solid rgba(255,255,255,0.2)' }}>
            ✦ Discover What&apos;s On
          </div>
          <h1 style={{ fontSize: '3rem', fontWeight: 800, color: 'white', lineHeight: 1.1, letterSpacing: '-1px', marginBottom: 16 }}>
            Book Your Next<br />Unforgettable Event
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '1.1rem', marginBottom: 32, lineHeight: 1.6 }}>
            From concerts to conferences — find events you&apos;ll love and secure your seats in seconds.
          </p>
          <div style={{ display: 'flex', maxWidth: 480, margin: '0 auto', background: 'white', borderRadius: 12, padding: 6, boxShadow: '0 12px 48px rgba(124,58,237,0.15)' }}>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search events, venues..."
              style={{ flex: 1, border: 'none', outline: 'none', padding: '10px 16px', fontSize: '0.95rem', fontFamily: 'Inter,sans-serif', background: 'transparent', color: '#1e1b2e' }}
            />
            <button style={{ background: '#7c3aed', color: 'white', border: 'none', borderRadius: 8, padding: '10px 22px', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter,sans-serif' }}>
              Search
            </button>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 40, marginTop: 44 }}>
            {([['Events', stats.total], ['Seats Available', stats.available.toLocaleString()], ['Bookings Made', stats.booked.toLocaleString()]] as [string, string | number][]).map(([lbl, val]) => (
              <div key={lbl} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white' }}>{val}</div>
                <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.65)', fontWeight: 500, marginTop: 2 }}>{lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Events Section */}
      <div style={{ maxWidth: 1160, margin: '0 auto', padding: '48px 24px' }}>
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#1e1b2e', letterSpacing: '-0.5px' }}>Upcoming Events</div>
          <div style={{ color: '#6b7280', fontSize: '0.95rem', marginTop: 4 }}>Grab your seats before they&apos;re gone</div>
        </div>

        {/* Category pills */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 28 }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: '6px 16px', borderRadius: 20, fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer',
                border: `1.5px solid ${activeCategory === cat ? '#7c3aed' : '#e5e7eb'}`,
                background: activeCategory === cat ? '#7c3aed' : 'white',
                color: activeCategory === cat ? 'white' : '#6b7280',
                fontFamily: 'Inter,sans-serif', transition: 'all 0.15s',
              }}
            >
              {cat !== 'All' ? `${CAT_EMOJI[cat]} ` : ''}{cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 24px', color: '#6b7280' }}>
            <div style={{ fontSize: '3.5rem', marginBottom: 16 }}>🔍</div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#1e1b2e', marginBottom: 6 }}>No events found</h3>
            <p>Try a different search or category</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))', gap: 28 }}>
            {filtered.map(e => <EventCard key={e.id} event={e} user={user} onBook={() => openBook(e)} />)}
          </div>
        )}
      </div>

      {/* Book Modal */}
      {bookModal && (
        <div onClick={() => setBookModal(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(30,27,46,0.6)', backdropFilter: 'blur(4px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div onClick={ev => ev.stopPropagation()} style={{ background: 'white', borderRadius: 20, width: '100%', maxWidth: 480, boxShadow: '0 24px 80px rgba(0,0,0,0.18)', overflow: 'hidden' }}>
            {/* Modal header */}
            <div style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', padding: '24px 28px', color: 'white' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 600, opacity: 0.75, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 6 }}>Booking</div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, lineHeight: 1.3 }}>{bookModal.event.title}</h3>
              <div style={{ fontSize: '0.82rem', opacity: 0.8, marginTop: 6 }}>📍 {bookModal.event.location}</div>
            </div>

            <div style={{ padding: '28px' }}>
              {bookErr && <div className="alert alert-error" style={{ marginBottom: 16 }}>⚠ {bookErr}</div>}

              {/* Attendee details */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#1e1b2e', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Your Details</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <input
                    value={attendeeName}
                    onChange={e => setAttendeeName(e.target.value)}
                    placeholder="Full name"
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1.5px solid #e5e7eb', fontSize: '0.9rem', fontFamily: 'Inter,sans-serif', color: '#1e1b2e', outline: 'none', boxSizing: 'border-box' }}
                    onFocus={e => e.target.style.borderColor = '#7c3aed'}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                  />
                  <input
                    value={attendeeMobile}
                    onChange={e => setAttendeeMobile(e.target.value.replace(/\D/, ''))}
                    placeholder="Mobile number (10 digits)"
                    maxLength={10}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1.5px solid #e5e7eb', fontSize: '0.9rem', fontFamily: 'Inter,sans-serif', color: '#1e1b2e', outline: 'none', boxSizing: 'border-box' }}
                    onFocus={e => e.target.style.borderColor = '#7c3aed'}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                  />
                  <input
                    value={attendeeCity}
                    onChange={e => setAttendeeCity(e.target.value)}
                    placeholder="Your city"
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1.5px solid #e5e7eb', fontSize: '0.9rem', fontFamily: 'Inter,sans-serif', color: '#1e1b2e', outline: 'none', boxSizing: 'border-box' }}
                    onFocus={e => e.target.style.borderColor = '#7c3aed'}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                  />
                </div>
              </div>

              {/* Seat selector */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#1e1b2e', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Number of Seats</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <button onClick={() => setSeatCount(s => Math.max(1, s - 1))} style={{ width: 40, height: 40, borderRadius: 10, border: '2px solid #e5e7eb', background: 'white', fontSize: '1.2rem', cursor: 'pointer', fontWeight: 700, color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter,sans-serif' }}>−</button>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#1e1b2e', minWidth: 32 }}>{seatCount}</div>
                    <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>seats</div>
                  </div>
                  <button onClick={() => setSeatCount(s => Math.min(bookModal.event.total_seats - bookModal.event.booked_seats, s + 1))} style={{ width: 40, height: 40, borderRadius: 10, border: '2px solid #e5e7eb', background: 'white', fontSize: '1.2rem', cursor: 'pointer', fontWeight: 700, color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter,sans-serif' }}>+</button>
                  <div style={{ flex: 1, paddingLeft: 8, fontSize: '0.8rem', color: '#6b7280' }}>{bookModal.event.total_seats - bookModal.event.booked_seats} seats available</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12 }}>
                <button disabled={booking} onClick={confirmBook} className="btn btn-primary" style={{ flex: 1 }}>
                  {booking ? 'Booking...' : 'Confirm Booking'}
                </button>
                <button onClick={() => setBookModal(null)} className="btn btn-ghost">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ToastContainer toasts={toasts} />
    </>
  );
}

function EventCard({ event: e, user, onBook }: { event: Event; user: any; onBook: () => void }) {
  const available = e.total_seats - e.booked_seats;
  const pct = Math.round((e.booked_seats / e.total_seats) * 100);
  const soldOut = available <= 0;
  const almostFull = pct >= 80 && !soldOut;
  const cat = getCategory(e.title);
  const style = categoryColors[cat] || categoryColors.Other;

  return (
    <div
      style={{ background: 'white', borderRadius: 16, boxShadow: '0 4px 24px rgba(124,58,237,0.08)', overflow: 'hidden', display: 'flex', flexDirection: 'column', border: '1px solid #e5e7eb', cursor: 'pointer' }}
      onMouseEnter={el => { (el.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)'; (el.currentTarget as HTMLDivElement).style.boxShadow = '0 12px 48px rgba(124,58,237,0.15)'; }}
      onMouseLeave={el => { (el.currentTarget as HTMLDivElement).style.transform = ''; (el.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 24px rgba(124,58,237,0.08)'; }}
      onClick={() => window.location.href = `/event/${e.id}`}
    >
      <div style={{ width: '100%', height: 180, position: 'relative', overflow: 'hidden' }}>
        <div style={{ width: '100%', height: '100%', background: style.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3.5rem' }}>{style.emoji}</div>
        <div style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)', color: 'white', fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.8px', textTransform: 'uppercase', padding: '4px 10px', borderRadius: 6 }}>{cat}</div>
        {soldOut && <div style={{ position: 'absolute', top: 12, right: 12, background: '#ef4444', color: 'white', fontSize: '0.7rem', fontWeight: 700, padding: '4px 10px', borderRadius: 6 }}>SOLD OUT</div>}
        {almostFull && <div style={{ position: 'absolute', top: 12, right: 12, background: '#f59e0b', color: 'white', fontSize: '0.7rem', fontWeight: 700, padding: '4px 10px', borderRadius: 6 }}>ALMOST FULL</div>}
      </div>
      <div style={{ padding: 22, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#1e1b2e', marginBottom: 10, lineHeight: 1.35 }}>{e.title}</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.82rem', color: '#6b7280' }}>📅 {formatDate(e.date)}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.82rem', color: '#6b7280' }}>📍 {e.location}</div>
          {e.description && <div style={{ fontSize: '0.8rem', color: '#9ca3af' }}>ℹ {e.description.substring(0, 80)}{e.description.length > 80 ? '…' : ''}</div>}
        </div>
        <div style={{ marginBottom: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 6 }}>
            <span style={{ color: '#7c3aed', fontWeight: 600 }}>{available} seats left</span>
            <span style={{ color: '#6b7280' }}>{e.total_seats} total</span>
          </div>
          <div className="seats-bar"><div className={`seats-bar-fill ${pct >= 80 ? 'danger' : ''}`} style={{ width: `${pct}%` }} /></div>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }} onClick={ev => ev.stopPropagation()}>
          <Link href={`/event/${e.id}`} className="btn btn-ghost btn-sm">Details</Link>
          {soldOut
            ? <button className="btn btn-ghost btn-sm" disabled style={{ flex: 1, cursor: 'not-allowed' }}>Sold Out</button>
            : user
              ? <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={onBook}>Book Now →</button>
              : <Link href="/login" className="btn btn-outline btn-sm" style={{ flex: 1 }}>Login to Book</Link>
          }
        </div>
      </div>
    </div>
  );
}
