'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (data.error) { setError(data.error); return; }
    router.push(data.user.role === 'admin' ? '/admin' : '/');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#f0ebff 0%,#fdf4ff 50%,#f0f7ff 100%)', padding: 24 }}>
      <div style={{ background: 'white', borderRadius: 24, padding: 44, width: '100%', maxWidth: 440, boxShadow: '0 20px 60px rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.08)' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 52, height: 52, background: 'linear-gradient(135deg,#7c3aed,#8b5cf6)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', margin: '0 auto 14px' }}>🎟</div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#1e1b2e', letterSpacing: '-0.5px' }}>Welcome back</h2>
          <p style={{ color: '#6b7280', fontSize: '0.88rem', marginTop: 4 }}>Sign in to your EventBook account</p>
        </div>

        {error && <div className="alert alert-error">⚠ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', marginBottom: 7, fontWeight: 600, fontSize: '0.85rem', color: '#1e1b2e' }}>Email address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@example.com"
              style={{ width: '100%', padding: '11px 16px', border: '1.5px solid #e5e7eb', borderRadius: 10, fontSize: '0.92rem', fontFamily: 'Inter,sans-serif', outline: 'none', color: '#1e1b2e', background: '#fafafa' }} />
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', marginBottom: 7, fontWeight: 600, fontSize: '0.85rem', color: '#1e1b2e' }}>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="••••••••"
              style={{ width: '100%', padding: '11px 16px', border: '1.5px solid #e5e7eb', borderRadius: 10, fontSize: '0.92rem', fontFamily: 'Inter,sans-serif', outline: 'none', color: '#1e1b2e', background: '#fafafa' }} />
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary btn-block btn-lg">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div style={{ textAlign: 'center', margin: '20px 0', fontSize: '0.82rem', color: '#6b7280' }}>
          <span style={{ position: 'relative', background: 'white', padding: '0 12px' }}>or</span>
        </div>

        <p style={{ textAlign: 'center', fontSize: '0.88rem', color: '#6b7280' }}>
          Don&apos;t have an account? <Link href="/signup" style={{ color: '#7c3aed', textDecoration: 'none', fontWeight: 500 }}>Create one free</Link>
        </p>

        <div style={{ marginTop: 20, padding: '14px 16px', background: '#faf9ff', borderRadius: 10, border: '1px solid #ede9fe' }}>
          <p style={{ fontSize: '0.78rem', fontWeight: 600, color: '#7c3aed', marginBottom: 4 }}>🔑 Demo Credentials</p>
          <p style={{ fontSize: '0.78rem', color: '#6b7280' }}>Admin: <strong>admin@events.com</strong> / <strong>admin123</strong></p>
        </div>
      </div>
    </div>
  );
}
