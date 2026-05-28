// frontend/src/pages/LoginPage.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form,    setForm]    = useState({ email: '', password: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Logo */}
        <div style={styles.logoRow}>
          <div style={styles.logoBox}>N</div>
          <div>
            <div style={styles.logoTitle}>Neev</div>
            <div style={styles.logoSub}>CONSTRUCTION ERP</div>
          </div>
        </div>

        <h2 style={styles.heading}>Sign in to your account</h2>

        {error && <div style={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              style={styles.input}
              type="email"
              placeholder="rajesh@neev.co.in"
              value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              required
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input
              style={styles.input}
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              required
            />
          </div>

          <button
            type="submit"
            style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }}
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div style={styles.hint}>
          Default password: <strong>neev123</strong>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh', background: '#0b0c10',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'DM Sans', sans-serif",
  },
  card: {
    background: '#13141a', border: '1px solid #1e2030', borderRadius: 14,
    padding: '40px 36px', width: 400, maxWidth: '94vw',
  },
  logoRow: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 },
  logoBox: {
    width: 44, height: 44, borderRadius: 10,
    background: 'linear-gradient(135deg, #d97706, #92400e)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: 20, color: '#fff',
  },
  logoTitle: { fontWeight: 700, fontSize: 18, color: '#fff' },
  logoSub:   { fontSize: 10, color: '#6b7280', letterSpacing: '0.5px' },
  heading:   { fontSize: 18, fontWeight: 700, color: '#e0e0e0', marginBottom: 24 },
  errorBox:  {
    background: '#2e0a0a', border: '1px solid #991b1b', color: '#f87171',
    borderRadius: 8, padding: '10px 14px', marginBottom: 20, fontSize: 13,
  },
  form:  { display: 'flex', flexDirection: 'column', gap: 18 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 12, fontWeight: 600, color: '#9ca3af' },
  input: {
    background: '#111218', border: '1px solid #1e2030', borderRadius: 6,
    padding: '10px 14px', color: '#e0e0e0', fontSize: 14, outline: 'none',
  },
  btn: {
    background: '#d97706', color: '#fff', border: 'none', borderRadius: 8,
    padding: '12px', fontWeight: 700, fontSize: 15, cursor: 'pointer',
    marginTop: 8,
  },
  hint: { fontSize: 12, color: '#4b5563', textAlign: 'center', marginTop: 20 },
};
