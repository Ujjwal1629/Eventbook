'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/Navbar';
import { ToastContainer, useToast } from '@/components/Toast';
import { categoryColors, getCategory, formatDate } from '@/lib/utils';

interface Booking {
  id: number; seats: number; booked_at: string;
  title: string; date: string; location: string; event_id: number;
}

export default function DashboardPage() {
  const { user, loading, logout } = useAuth();
  const { toasts, toast } = useToast();
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bLoading, setBLoading] = useState(true);
  const [cancelModal, setCancelModal] = useState<{ eventId: number; title: string } | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = async () => {
    const res = await fetch('/api/my-bookings');
    if (res.status === 401) { router.push('/login'); return; }
    setBookings(await res.json());
    setBLoading(false);
  };

  useEffect(() => {
    if (!loading && !user) { router.push('/login'); return; }
    if (!loading && user) loadBookings();
  }, [loading, user]);

  const confirmCancel = async () => {
    if (!cancelModal) return;
    setCancelling(true);
    const res = await fetch(`/api/book/${cancelModal.eventId}`, { method: 'DELETE' });
    const data = await res.json();
    setCancelling(false);
    setCancelModal(null);
    if (data.success) { toast('Booking cancelled', 'error'); loadBookings(); }
    else toast(data.error, 'error');
  };

  if (loading || bLoading) return null;

  const upcoming = bookings.filter(b => new Date(b.date) >= new Date()).length;
  const totalSeats = bookings.reduce((s, b) => s + b.seats, 0);

  return (
    <>
      <Navbar user={user} onLogout={logout} />
      <div style={{ background: 'white', borderBottom: '1px solid #e5e7eb', padding: '32px 40px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: '-0.5px' }}>My Bookings</h1>
        <p style={{ color: '#6b7280', marginTop: 4 }}>All your upcoming events in one place</p>
      </div>

      <div style={{ maxWidth: 1160, margin: '0 auto', padding: '48px 24px' }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 20, marginBottom: 36 }}>
          {[['🎟', bookings.length, 'Events Booked'], ['💺', totalSeats, 'Total Seats'], ['📅', upcoming, 'Upcoming']].map(([icon, val, lbl]) => (
            <div key={lbl as string} style={{ background: 'white', borderRadius: 16, padding: 24, boxShadow: '0 4px 24px rgba(124,58,237,0.08)', border: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: '1.6rem' }}>{icon}</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#7c3aed', lineHeight: 1 }}>{val}</div>
              <div style={{ fontSize: '0.82rem', color: '#6b7280', fontWeight: 500 }}>{lbl}</div>
            </div>
          ))}
        </div>

        {bookings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 24px', color: '#6b7280' }}>
            <div style={{ fontSize: '3.5rem', marginBottom: 16 }}>🎫</div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#1e1b2e', marginBottom: 6 }}>No bookings yet</h3>
            <p style={{ marginBottom: 20 }}>You haven&apos;t booked any events. Discover something exciting!</p>
            <a href="/" className="btn btn-primary">Browse Events</a>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {bookings.map(b => {
              const past = new Date(b.date) < new Date();
              const cat = getCategory(b.title);
              const style = categoryColors[cat] || categoryColors.Other;
              return (
                <div key={b.id} style={{ background: 'white', borderRadius: 16, padding: '22px 26px', boxShadow: '0 4px 24px rgba(124,58,237,0.08)', border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', gap: 20 }}>
                  <div style={{ width: 52, height: 52, borderRadius: 12, background: style.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', flexShrink: 0 }}>{style.emoji}</div>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 4 }}>{b.title}</h4>
                    <div style={{ fontSize: '0.82rem', color: '#6b7280', display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                      <span>📅 {formatDate(b.date)}</span>
                      <span>📍 {b.location}</span>
                      <span>💺 {b.seats} seat{b.seats > 1 ? 's' : ''}</span>
                      <span className={`badge ${past ? 'badge-amber' : 'badge-green'}`}>{past ? 'Past' : 'Upcoming'}</span>
                    </div>
                  </div>
                  {!past && (
                    <button className="btn btn-danger btn-sm" onClick={() => setCancelModal({ eventId: b.event_id, title: b.title })}>Cancel</button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cancel Confirmation Modal */}
      {cancelModal && (
        <div onClick={() => setCancelModal(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(30,27,46,0.6)', backdropFilter: 'blur(4px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: 20, padding: 36, width: '100%', maxWidth: 420, boxShadow: '0 24px 80px rgba(0,0,0,0.18)', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: 16 }}>🗑️</div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#1e1b2e', marginBottom: 8 }}>Cancel Booking?</h3>
            <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: 6 }}>You are about to cancel your booking for:</p>
            <p style={{ color: '#7c3aed', fontWeight: 700, fontSize: '0.95rem', marginBottom: 24 }}>{cancelModal.title}</p>
            <p style={{ color: '#9ca3af', fontSize: '0.82rem', marginBottom: 28 }}>This action cannot be undone. Your seats will be released.</p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => setCancelModal(null)} className="btn btn-ghost" style={{ flex: 1 }}>Keep Booking</button>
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
