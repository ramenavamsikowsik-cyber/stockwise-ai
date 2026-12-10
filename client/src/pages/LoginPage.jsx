import { useState } from 'react';
import api from '../api';

export default function LoginPage({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'Admin' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const res = await api.post(endpoint, form);
      localStorage.setItem('stockwise_token', res.data.token);
      localStorage.setItem('stockwise_user', JSON.stringify(res.data.user));
      onLogin(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/demo');
      localStorage.setItem('stockwise_token', res.data.token);
      localStorage.setItem('stockwise_user', JSON.stringify(res.data.user));
      onLogin(res.data.user);
    } catch (err) {
      setError('Demo login failed. Make sure backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
        backgroundColor: '#f1f5f9',
      }}
    >
      {/* Left Brand Showcase Panel */}
      <div
        style={{
          background: 'linear-gradient(145deg, #0f172a 0%, #1e293b 100%)',
          color: '#ffffff',
          padding: '48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px' }}>
            <span
              style={{
                background: 'linear-gradient(135deg, #2563eb, #38bdf8)',
                padding: '8px 12px',
                borderRadius: '10px',
                fontWeight: '800',
                fontSize: '16px',
              }}
            >
              SW
            </span>
            <span style={{ fontSize: '20px', fontWeight: '700' }}>StockWise AI</span>
          </div>

          <h1 style={{ fontSize: '34px', fontWeight: '800', lineHeight: 1.2, marginBottom: '16px' }}>
            Intelligent Inventory & Supply Chain Control.
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '15px', lineHeight: 1.6, marginBottom: '32px' }}>
            Track live stock valuation, automate purchase orders, prevent stockouts, and get AI-powered restock recommendations in one unified workspace.
          </p>

          <div style={{ display: 'grid', gap: '14px' }}>
            {[
              { title: 'Real-Time Stock Ledger', desc: 'Immutable audit trails for every sale, delivery & adjustment' },
              { title: 'Automated Purchase Orders', desc: 'Draft → Ordered → Received workflow with instant stock sync' },
              { title: 'Smart Reorder Intelligence', desc: 'Live low-stock alerts, profit margins & demand forecasting' },
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '10px',
                  padding: '14px 16px',
                }}
              >
                <div style={{ fontWeight: '700', fontSize: '14px', color: '#38bdf8' }}>✓ {item.title}</div>
                <div style={{ fontSize: '13px', color: '#cbd5e1', marginTop: '4px' }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '32px' }}>
          StockWise AI Enterprise ERP • Secured with JWT Role-Based Access
        </div>
      </div>

      {/* Right Login / Register Form Panel */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '32px',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '420px',
            backgroundColor: '#ffffff',
            padding: '36px',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 10px 25px rgba(15, 23, 42, 0.06)',
          }}
        >
          <h2 style={{ margin: '0 0 6px', fontSize: '24px', fontWeight: '800', color: '#0f172a' }}>
            {isRegister ? 'Create Workspace Account' : 'Welcome Back'}
          </h2>
          <p style={{ margin: '0 0 24px', fontSize: '14px', color: '#64748b' }}>
            {isRegister ? 'Set up your Admin or Staff credentials' : 'Sign in to access your StockWise dashboard'}
          </p>

          {error && (
            <div
              style={{
                backgroundColor: '#fee2e2',
                color: '#991b1b',
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '13px',
                marginBottom: '16px',
                border: '1px solid #fecaca',
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '14px' }}>
            {isRegister && (
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '5px', color: '#475569' }}>
                  Full Name
                </label>
                <input
                  placeholder="e.g. Vamsi Kowsik"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '5px', color: '#475569' }}>
                Email Address
              </label>
              <input
                type="email"
                placeholder="you@company.com"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '5px', color: '#475569' }}>
                Password
              </label>
              <input
                type="password"
                placeholder="Minimum 6 characters"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            {isRegister && (
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '5px', color: '#475569' }}>
                  Access Role
                </label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="Admin">Admin (Full Inventory, Pricing & Suppliers)</option>
                  <option value="Staff">Staff (Sales Counter & Stock Counts)</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                backgroundColor: '#2563eb',
                color: '#ffffff',
                border: 'none',
                padding: '12px',
                borderRadius: '8px',
                fontSize: '14px',
                cursor: 'pointer',
                marginTop: '4px',
              }}
            >
              {loading ? 'Please wait...' : isRegister ? 'Create Account & Enter' : 'Sign In to Workspace'}
            </button>
          </form>

          <div style={{ margin: '18px 0', textAlign: 'center', fontSize: '12px', color: '#94a3b8' }}>
            — OR INSTANT PORTFOLIO PREVIEW —
          </div>

          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={loading}
            style={{
              width: '100%',
              backgroundColor: '#0f172a',
              color: '#38bdf8',
              border: '1px solid #1e293b',
              padding: '11px',
              borderRadius: '8px',
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            ⚡ One-Click Demo Admin Login
          </button>

          <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: '#64748b' }}>
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#2563eb',
                fontWeight: '700',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              {isRegister ? 'Sign In' : 'Create Account'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}