'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Navbar from '@/components/Navbar';

type TableName = 'users' | 'events' | 'bookings';

export default function DbViewerPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<TableName>('users');
  const [data, setData] = useState<Record<TableName, any[]>>({ users: [], events: [], bookings: [] });
  const [fetching, setFetching] = useState(false);

  const loadTable = async (t: TableName) => {
    setFetching(true);
    const res = await fetch(`/api/db/${t}`);
    if (res.status === 403) { router.push('/login'); return; }
    const rows = await res.json();
    setData(prev => ({ ...prev, [t]: rows }));
    setFetching(false);
  };

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) { router.push('/login'); return; }
    if (!loading && user) { loadTable('users'); loadTable('events'); loadTable('bookings'); }
  }, [loading, user]);

  if (loading) return null;

  const rows = data[tab];
  const cols = rows.length > 0 ? Object.keys(rows[0]) : [];

  return (
    <>
      <Navbar user={user} onLogout={logout} />
      <div style={{ background: 'white', borderBottom: '1px solid #e5e7eb', padding: '32px 40px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: '-0.5px' }}>🗄 DB Viewer</h1>
        <p style={{ color: '#6b7280', marginTop: 4 }}>Live view of all database tables</p>
      </div>

      <div style={{ maxWidth: 1160, margin: '0 auto', padding: '48px 24px' }}>
        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 28, background: 'white', padding: 6, borderRadius: 12, width: 'fit-content', boxShadow: '0 4px 24px rgba(124,58,237,0.08)', border: '1px solid #e5e7eb' }}>
          {(['users', 'events', 'bookings'] as TableName[]).map(t => (
            <button key={t} onClick={() => { setTab(t); loadTable(t); }} style={{
              padding: '9px 22px', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem',
              fontFamily: 'Inter,sans-serif', border: 'none',
              background: tab === t ? '#7c3aed' : 'transparent',
              color: tab === t ? 'white' : '#6b7280',
              boxShadow: tab === t ? '0 2px 8px rgba(124,58,237,0.3)' : 'none',
            }}>
              {t.charAt(0).toUpperCase() + t.slice(1)} ({data[t].length})
            </button>
          ))}
        </div>

        {fetching ? (
          <div style={{ textAlign: 'center', padding: '60px 24px', color: '#6b7280' }}>Loading...</div>
        ) : rows.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 24px', color: '#6b7280' }}>No records in this table.</div>
        ) : (
          <div style={{ background: 'white', borderRadius: 16, boxShadow: '0 4px 24px rgba(124,58,237,0.08)', border: '1px solid #e5e7eb', overflow: 'auto' }}>
            <table>
              <thead><tr>{cols.map(c => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i}>
                    {cols.map(c => (
                      <td key={c} style={{ maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c === 'password' ? '••••••••' : String(row[c] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
