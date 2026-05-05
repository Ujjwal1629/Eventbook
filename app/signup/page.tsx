'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (data.error) { setError(data.error); return; }
    router.push('/');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#f0ebff 0%,#fdf4ff 50%,#f0f7ff 100%)', padding: 24 }}>
      <div style={{ background: 'white', borderRadius: 24, padding: 44, width: '100%', maxWidth: 440, boxShadow: '0 20px 60px rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.08)' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 52, height: 52, background: 'linear-gradient(135deg,#7c3aed,#8b5cf6)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', margin: '0 auto 14px' }}>🎟</div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#1e1b2e', letterSpacing: '-0.5px' }}>Create your account</h2>
          <p style={{ color: '#6b7280', fontSize: '0.88rem', marginTop: 4 }}>Join EventBook for free</p>
        </div>

        {error && <div className="alert alert-error">⚠ {error}</div>}

        <form onSubmit={handleSubmit}>
          {[
            { label: 'Full Name', val: name, set: setName, type: 'text', ph: 'Your name' },
            { label: 'Email address', val: email, set: setEmail, type: 'email', ph: 'you@example.com' },
            { label: 'Password', val: password, set: setPassword, type: 'password', ph: '••••••••' },
          ].map(({ label, val, set, type, ph }) => (
            <div key={label} style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', marginBottom: 7, fontWeight: 600, fontSize: '0.85rem', color: '#1e1b2e' }}>{label}</label>
              <input type={type} value={val} onChange={e => set(e.target.value)} required placeholder={ph}
                style={{ width: '100%', padding: '11px 16px', border: '1.5px solid #e5e7eb', borderRadius: 10, fontSize: '0.92rem', fontFamily: 'Inter,sans-serif', outline: 'none', color: '#1e1b2e', background: '#fafafa' }} />
            </div>
          ))}
          <button type="submit" disabled={loading} className="btn btn-primary btn-block btn-lg">
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: '0.88rem', color: '#6b7280', marginTop: 20 }}>
          Already have an account? <Link href="/login" style={{ color: '#7c3aed', textDecoration: 'none', fontWeight: 500 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
