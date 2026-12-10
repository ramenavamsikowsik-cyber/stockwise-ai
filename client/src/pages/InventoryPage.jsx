import { useState, useEffect } from 'react';
import api from '../api';

export default function InventoryPage() {
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [filterType, setFilterType] = useState('all');
  const [form, setForm] = useState({ productId: '', type: 'stock-in', quantity: '', reason: '', notes: '' });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [prodRes, movRes] = await Promise.all([api.get('/products'), api.get('/inventory/movements')]);
      setProducts(prodRes.data);
      setMovements(movRes.data);
    } catch (err) {
      setError('Failed to load inventory ledger.');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/inventory/movements', form);
      setForm({ productId: '', type: 'stock-in', quantity: '', reason: '', notes: '' });
      setSuccess('Stock movement recorded and catalog balance updated.');
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Error recording movement');
    }
  };

  const displayedMovements =
    filterType === 'all' ? movements : movements.filter((m) => m.type === filterType);

  const badgeStyle = (type) => {
    if (type === 'stock-in') return { backgroundColor: '#dcfce7', color: '#166534' };
    if (type === 'stock-out') return { backgroundColor: '#fee2e2', color: '#991b1b' };
    return { backgroundColor: '#fef9c3', color: '#854d0e' };
  };

  const cardStyle = {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '20px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
  };

  const labelStyle = {
    display: 'block',
    fontSize: '12px',
    fontWeight: '600',
    color: '#475569',
    marginBottom: '6px',
  };

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ margin: 0, fontSize: '26px', fontWeight: '800', color: '#0f172a' }}>
          Inventory Ledger & Stock Adjustments
        </h1>
        <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '14px' }}>
          Record manual stock-ins, damaged write-offs, and physical audit counts with an immutable audit trail.
        </p>
      </div>

      {error && (
        <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', border: '1px solid #fecaca' }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', border: '1px solid #bbf7d0' }}>
          ✓ {success}
        </div>
      )}

      {/* Record Movement Card */}
      <div style={{ ...cardStyle, marginBottom: '24px' }}>
        <h2 style={{ margin: '0 0 16px', fontSize: '17px', fontWeight: '700', color: '#0f172a' }}>
          + Record Stock Movement
        </h2>

        <form onSubmit={handleSubmit}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '14px',
              marginBottom: '16px',
            }}
          >
            <div>
              <label style={labelStyle}>Product *</label>
              <select required value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}>
                <option value="">Select Product...</option>
                {products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} ({p.sku} — Stock: {p.currentStock} {p.unit})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle}>Movement Type *</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="stock-in">Stock-In (+ Add Units)</option>
                <option value="stock-out">Stock-Out (- Remove Units)</option>
                <option value="adjustment">Audit Adjustment (= Set Exact Count)</option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>
                {form.type === 'adjustment' ? 'New Counted Stock *' : 'Quantity *'}
              </label>
              <input
                type="number"
                min={form.type === 'adjustment' ? '0' : '1'}
                placeholder={form.type === 'adjustment' ? 'e.g. 25' : 'e.g. 10'}
                required
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
            </div>

            <div>
              <label style={labelStyle}>Reason *</label>
              <input
                placeholder="e.g. Opening Stock, Damaged, Shelf Audit"
                required
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
              />
            </div>
          </div>

          <button
            type="submit"
            style={{
              backgroundColor: '#0f766e',
              color: '#ffffff',
              border: 'none',
              padding: '11px 22px',
              borderRadius: '8px',
              fontSize: '14px',
              cursor: 'pointer',
            }}
          >
            Commit Stock Movement
          </button>
        </form>
      </div>

      {/* Audit Ledger Table Card */}
      <div style={cardStyle}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <h3 style={{ margin: 0, fontSize: '17px', fontWeight: '700', color: '#0f172a' }}>
            Movement Audit History ({displayedMovements.length})
          </h3>

          <div style={{ display: 'flex', gap: '6px' }}>
            {[
              { id: 'all', label: 'All' },
              { id: 'stock-in', label: 'Stock-In' },
              { id: 'stock-out', label: 'Stock-Out' },
              { id: 'adjustment', label: 'Adjustments' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterType(tab.id)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: filterType === tab.id ? '1px solid #2563eb' : '1px solid #cbd5e1',
                  backgroundColor: filterType === tab.id ? '#eff6ff' : '#ffffff',
                  color: filterType === tab.id ? '#1d4ed8' : '#475569',
                  fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#475569', fontSize: '12px', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px' }}>Timestamp</th>
                <th style={{ padding: '12px' }}>Product</th>
                <th style={{ padding: '12px' }}>Type</th>
                <th style={{ padding: '12px' }}>Qty</th>
                <th style={{ padding: '12px' }}>Reason</th>
                <th style={{ padding: '12px' }}>Reference</th>
              </tr>
            </thead>
            <tbody>
              {displayedMovements.map((m) => (
                <tr key={m._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', color: '#64748b', fontSize: '13px' }}>
                    {new Date(m.createdAt).toLocaleString('en-IN')}
                  </td>
                  <td style={{ padding: '12px', fontWeight: '600', color: '#0f172a' }}>
                    {m.productId?.name || 'Deleted Product'}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <span
                      style={{
                        ...badgeStyle(m.type),
                        padding: '4px 10px',
                        borderRadius: '999px',
                        fontSize: '11px',
                        fontWeight: '700',
                        textTransform: 'uppercase',
                      }}
                    >
                      {m.type}
                    </span>
                  </td>
                  <td style={{ padding: '12px', fontWeight: '700' }}>
                    {m.type === 'stock-in' ? `+${m.quantity}` : m.type === 'stock-out' ? `-${m.quantity}` : `=${m.quantity}`}
                  </td>
                  <td style={{ padding: '12px', color: '#334155' }}>{m.reason}</td>
                  <td style={{ padding: '12px' }}>
                    {m.reference ? (
                      <span
                        style={{
                          backgroundColor: '#f1f5f9',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontFamily: 'monospace',
                          fontSize: '12px',
                          fontWeight: '600',
                        }}
                      >
                        {m.reference}
                      </span>
                    ) : (
                      <span style={{ color: '#94a3b8' }}>Manual</span>
                    )}
                  </td>
                </tr>
              ))}
              {displayedMovements.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>
                    No inventory movements found for this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}