'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/Navbar';
import { ToastContainer, useToast } from '@/components/Toast';

interface Event { id: number; title: string; date: string; location: string; total_seats: number; booked_seats: number; }
interface Booking { id: number; seats: number; booked_at: string; user_name: string; email: string; event_title: string; date: string; }

export default function AdminPage() {
  const { user, loading, logout } = useAuth();
  const { toasts, toast } = useToast();
  const router = useRouter();
  const [tab, setTab] = useState<'events' | 'bookings'>('events');
  const [events, setEvents] = useState<Event[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [form, setForm] = useState({ title: '', location: '', date: '', total_seats: '', description: '' });
  const [addErr, setAddErr] = useState('');
  const [addOk, setAddOk] = useState('');
  const [adding, setAdding] = useState(false);

  const loadEvents = () => fetch('/api/events').then(r => r.json()).then(setEvents);
  const loadBookings = () => fetch('/api/admin/bookings').then(r => r.json()).then(setBookings);

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) { router.push('/login'); return; }
    if (!loading && user) { loadEvents(); loadBookings(); }
  }, [loading, user]);

  const addEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddErr(''); setAddOk(''); setAdding(true);
    const res = await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setAdding(false);
    if (data.error) { setAddErr(data.error); return; }
    setAddOk('Event added successfully!');
    setForm({ title: '', location: '', date: '', total_seats: '', description: '' });
    loadEvents(); loadBookings();
    setTimeout(() => setAddOk(''), 3000);
  };

  const deleteEvent = async (id: number) => {
    if (!confirm('Delete this event and all its bookings?')) return;
    const res = await fetch(`/api/events/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) { toast('Event deleted', 'error'); loadEvents(); loadBookings(); }
    else toast(data.error, 'error');
  };

  if (loading) return null;

  const sTotal = events.length;
  const sBookings = bookings.length;
  const sSeats = bookings.reduce((s, b) => s + b.seats, 0);
  const sAvail = events.reduce((s, e) => s + (e.total_seats - e.booked_seats), 0);

  return (
    <>
      <Navbar user={user} onLogout={logout} />
      <div style={{ background: 'white', borderBottom: '1px solid #e5e7eb', padding: '32px 40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: '-0.5px' }}>Admin Panel</h1>
          <span className="badge badge-purple">Admin</span>
        </div>
        <p style={{ color: '#6b7280', marginTop: 4 }}>Manage events and view all bookings</p>
      </div>

      <div style={{ maxWidth: 1160, margin: '0 auto', padding: '48px 24px' }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 20, marginBottom: 36 }}>
          {[['📅', sTotal, 'Total Events'], ['🎫', sBookings, 'Total Bookings'], ['💺', sSeats, 'Seats Booked'], ['👥', sAvail, 'Seats Available']].map(([icon, val, lbl]) => (
            <div key={lbl as string} style={{ background: 'white', borderRadius: 16, padding: 24, boxShadow: '0 4px 24px rgba(124,58,237,0.08)', border: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: '1.6rem' }}>{icon}</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#7c3aed', lineHeight: 1 }}>{val}</div>
              <div style={{ fontSize: '0.82rem', color: '#6b7280', fontWeight: 500 }}>{lbl}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 28, background: 'white', padding: 6, borderRadius: 12, width: 'fit-content', boxShadow: '0 4px 24px rgba(124,58,237,0.08)', border: '1px solid #e5e7eb' }}>
          {(['events', 'bookings'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: '9px 22px', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem',
              fontFamily: 'Inter,sans-serif', border: 'none',
              background: tab === t ? '#7c3aed' : 'transparent',
              color: tab === t ? 'white' : '#6b7280',
              boxShadow: tab === t ? '0 2px 8px rgba(124,58,237,0.3)' : 'none',
            }}>
              {t === 'events' ? 'Manage Events' : 'All Bookings'}
            </button>
          ))}
        </div>

        {tab === 'events' && (
          <>
            {/* Add Event Form */}
            <div style={{ background: 'white', borderRadius: 16, padding: 32, boxShadow: '0 4px 24px rgba(124,58,237,0.08)', border: '1px solid #e5e7eb', marginBottom: 32 }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 22 }}>➕ Add New Event</h2>
              {addErr && <div className="alert alert-error">⚠ {addErr}</div>}
              {addOk && <div className="alert alert-success">✓ {addOk}</div>}
              <form onSubmit={addEvent}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                  {[
                    { label: 'Event Title *', key: 'title', type: 'text', ph: 'e.g. Tech Summit 2026' },
                    { label: 'Location *', key: 'location', type: 'text', ph: 'e.g. City Convention Center' },
                    { label: 'Date & Time *', key: 'date', type: 'datetime-local', ph: '' },
                    { label: 'Total Seats *', key: 'total_seats', type: 'number', ph: 'e.g. 200' },
                  ].map(({ label, key, type, ph }) => (
                    <div key={key}>
                      <label style={{ display: 'block', marginBottom: 7, fontWeight: 600, fontSize: '0.85rem', color: '#1e1b2e' }}>{label}</label>
                      <input type={type} value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} required={key !== 'description'} placeholder={ph}
                        style={{ width: '100%', padding: '11px 16px', border: '1.5px solid #e5e7eb', borderRadius: 10, fontSize: '0.92rem', fontFamily: 'Inter,sans-serif', outline: 'none', color: '#1e1b2e', background: '#fafafa' }} />
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 18 }}>
                  <label style={{ display: 'block', marginBottom: 7, fontWeight: 600, fontSize: '0.85rem', color: '#1e1b2e' }}>Description</label>
                  <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Tell people what this event is about..."
                    style={{ width: '100%', padding: '11px 16px', border: '1.5px solid #e5e7eb', borderRadius: 10, fontSize: '0.92rem', fontFamily: 'Inter,sans-serif', outline: 'none', color: '#1e1b2e', background: '#fafafa', minHeight: 90, resize: 'vertical' }} />
                </div>
                <button type="submit" disabled={adding} className="btn btn-primary" style={{ marginTop: 18 }}>
                  {adding ? 'Adding...' : 'Add Event'}
                </button>
              </form>
            </div>

            {/* Events Table */}
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 18 }}>All Events</h2>
            {events.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 24px', color: '#6b7280' }}>
                <div style={{ fontSize: '3rem', marginBottom: 12 }}>📅</div>
                <h3 style={{ fontWeight: 700, color: '#1e1b2e' }}>No events yet</h3>
              </div>
            ) : (
              <div style={{ background: 'white', borderRadius: 16, boxShadow: '0 4px 24px rgba(124,58,237,0.08)', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                <table>
                  <thead><tr><th>Event</th><th>Date</th><th>Location</th><th>Seats</th><th>Fill Rate</th><th>Action</th></tr></thead>
                  <tbody>
                    {events.map(e => {
                      const pct = Math.round(e.booked_seats / e.total_seats * 100);
                      return (
                        <tr key={e.id}>
                          <td><strong>{e.title}</strong></td>
                          <td>{new Date(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                          <td>{e.location}</td>
                          <td><span className="badge badge-purple">{e.booked_seats}/{e.total_seats}</span></td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div className="seats-bar" style={{ width: 80 }}><div className={`seats-bar-fill ${pct >= 80 ? 'danger' : ''}`} style={{ width: `${pct}%` }} /></div>
                              <span style={{ fontSize: '0.78rem', color: '#6b7280' }}>{pct}%</span>
                            </div>
                          </td>
                          <td><button className="btn btn-danger btn-sm" onClick={() => deleteEvent(e.id)}>Delete</button></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {tab === 'bookings' && (
          <>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 18 }}>All Bookings</h2>
            {bookings.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 24px', color: '#6b7280' }}>
                <div style={{ fontSize: '3rem', marginBottom: 12 }}>🎫</div>
                <h3 style={{ fontWeight: 700, color: '#1e1b2e' }}>No bookings yet</h3>
              </div>
            ) : (
              <div style={{ background: 'white', borderRadius: 16, boxShadow: '0 4px 24px rgba(124,58,237,0.08)', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                <table>
                  <thead><tr><th>User</th><th>Email</th><th>Event</th><th>Event Date</th><th>Seats</th><th>Booked On</th></tr></thead>
                  <tbody>
                    {bookings.map(b => (
                      <tr key={b.id}>
                        <td><strong>{b.user_name}</strong></td>
                        <td style={{ color: '#6b7280', fontSize: '0.82rem' }}>{b.email}</td>
                        <td>{b.event_title}</td>
                        <td>{new Date(b.date).toLocaleDateString()}</td>
                        <td><span className="badge badge-green">{b.seats} seat{b.seats > 1 ? 's' : ''}</span></td>
                        <td style={{ color: '#6b7280', fontSize: '0.82rem' }}>{new Date(b.booked_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      <ToastContainer toasts={toasts} />
    </>
  );
}
