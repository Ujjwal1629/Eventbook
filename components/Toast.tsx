'use client';
import { useState, useCallback } from 'react';

export interface ToastMsg { id: number; msg: string; type: 'success' | 'error'; }

export function useToast() {
  const [toasts, setToasts] = useState<ToastMsg[]>([]);

  const toast = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  }, []);

  return { toasts, toast };
}

export function ToastContainer({ toasts }: { toasts: ToastMsg[] }) {
  return (
    <div style={{ position: 'fixed', bottom: 28, right: 28, zIndex: 999, display: 'flex', flexDirection: 'column', gap: 10 }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          background: '#1e1b2e', color: 'white', padding: '13px 20px', borderRadius: 12,
          fontSize: '0.88rem', fontWeight: 500, boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
          display: 'flex', alignItems: 'center', gap: 8, maxWidth: 320,
          borderLeft: `4px solid ${t.type === 'success' ? '#10b981' : '#ef4444'}`,
        }}>
          {t.type === 'success' ? '✓' : '✗'} {t.msg}
        </div>
      ))}
    </div>
  );
}
