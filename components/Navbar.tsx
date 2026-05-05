'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { User } from '@/hooks/useAuth';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
}

export default function Navbar({ user, onLogout }: NavbarProps) {
  const pathname = usePathname();

  return (
    <nav style={{
      background: 'rgba(255,255,255,0.92)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid #e5e7eb',
      padding: '0 40px',
      height: 64,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 50,
    }}>
      <Link href="/" style={{ fontSize: '1.35rem', fontWeight: 800, color: '#7c3aed', letterSpacing: '-0.5px', display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
        <div style={{ width: 32, height: 32, background: '#7c3aed', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem' }}>🎟</div>
        EventBook
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {user ? (
          <>
            <NavLink href="/" active={pathname === '/'}>Events</NavLink>
            {user.role === 'admin' ? (
              <>
                <NavLink href="/admin" active={pathname === '/admin'}>Admin</NavLink>
                <NavLink href="/db-viewer" active={pathname === '/db-viewer'}>🗄 DB Viewer</NavLink>
              </>
            ) : (
              <NavLink href="/dashboard" active={pathname === '/dashboard'}>My Bookings</NavLink>
            )}
            <button onClick={onLogout} style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#6b7280', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 500, padding: '7px 14px', borderRadius: 8 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #f59e0b)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '0.85rem' }}>
                {user.name.charAt(0).toUpperCase()}
              </div>
            </button>
            <button onClick={onLogout} style={{ background: '#7c3aed', color: 'white', padding: '7px 18px', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', marginLeft: 6 }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink href="/" active={pathname === '/'}>Events</NavLink>
            <NavLink href="/login" active={pathname === '/login'}>Login</NavLink>
            <Link href="/signup" style={{ background: '#7c3aed', color: 'white', padding: '7px 18px', borderRadius: 8, textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem', marginLeft: 6 }}>Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link href={href} style={{ color: active ? '#7c3aed' : '#6b7280', textDecoration: 'none', fontSize: '0.9rem', fontWeight: active ? 600 : 500, padding: '7px 14px', borderRadius: 8 }}>
      {children}
    </Link>
  );
}
