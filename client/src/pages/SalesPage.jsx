import { useState, useEffect } from 'react';
import api from '../api';

export default function SalesPage() {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [qty, setQty] = useState(1);
  const [cart, setCart] = useState([]);
  const [lastReceipt, setLastReceipt] = useState(null);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [prodRes, saleRes] = await Promise.all([api.get('/products'), api.get('/sales')]);
      setProducts(prodRes.data);
      setSales(saleRes.data);
    } catch (err) {
      setError('Failed to load POS catalog.');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const addToCart = () => {
    setError('');
    const prod = products.find((p) => p._id === selectedId);
    const numQty = Number(qty);
    if (!prod || numQty <= 0) return;

    const existing = cart.find((c) => c.productId === prod._id);
    const totalRequested = (existing ? existing.quantity : 0) + numQty;

    if (totalRequested > prod.currentStock) {
      setError(`Only ${prod.currentStock} ${prod.unit} of ${prod.name} available in stock.`);
      return;
    }

    if (existing) {
      setCart(
        cart.map((c) =>
          c.productId === prod._id ? { ...c, quantity: c.quantity + numQty } : c
        )
      );
    } else {
      setCart([
        ...cart,
        {
          productId: prod._id,
          name: prod.name,
          sku: prod.sku,
          unit: prod.unit,
          quantity: numQty,
          unitPrice: prod.sellingPrice,
        },
      ]);
    }
    setSelectedId('');
    setQty(1);
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter((c) => c.productId !== productId));
  };

  const submitSale = async () => {
    setError('');
    try {
      const res = await api.post('/sales', {
        items: cart.map(({ productId, quantity }) => ({ productId, quantity })),
      });
      setLastReceipt({
        id: res.data._id.slice(-6).toUpperCase(),
        date: new Date(res.data.createdAt).toLocaleString('en-IN'),
        items: [...cart],
        total: res.data.total,
      });
      setCart([]);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Error completing sale');
    }
  };

  const cartTotal = cart.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);

  const cardStyle = {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '20px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
  };

  return (
    <div>
      <div style={{ marginBottom: '24px' }} className="no-print">
        <h1 style={{ margin: 0, fontSize: '26px', fontWeight: '800', color: '#0f172a' }}>
          Retail Point of Sale (POS)
        </h1>
        <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '14px' }}>
          Generate customer bills, automatically deduct inventory stock, and log ledger audit entries.
        </p>
      </div>

      {error && (
        <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', border: '1px solid #fecaca' }}>
          {error}
        </div>
      )}

      {/* Checkout Receipt Banner */}
      {lastReceipt && (
        <div
          className="print-receipt"
          style={{
            backgroundColor: '#f0fdf4',
            border: '1px solid #86efac',
            borderRadius: '12px',
            padding: '18px 20px',
            marginBottom: '24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>
            <div style={{ fontWeight: '800', color: '#166534', fontSize: '15px' }}>
              ✓ Sale Completed — Invoice #SALE-{lastReceipt.id}
            </div>
            <div style={{ fontSize: '12px', color: '#166534', marginTop: '2px' }}>
              Date: {lastReceipt.date}
            </div>
            <div style={{ fontSize: '13px', color: '#15803d', marginTop: '6px' }}>
              {lastReceipt.items.map((i) => `${i.name} (×${i.quantity})`).join(', ')} • Total Paid:{' '}
              <strong>₹{lastReceipt.total.toLocaleString('en-IN')}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }} className="no-print">
            <button
              type="button"
              onClick={() => window.print()}
              style={{
                backgroundColor: '#0f172a',
                color: '#ffffff',
                border: 'none',
                padding: '7px 14px',
                borderRadius: '6px',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              Print Invoice
            </button>
            <button
              type="button"
              onClick={() => setLastReceipt(null)}
              style={{
                backgroundColor: '#166534',
                color: '#ffffff',
                border: 'none',
                padding: '7px 14px',
                borderRadius: '6px',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              Dismiss Receipt
            </button>
          </div>
        </div>
      )}

      {/* POS Builder & Live Cart Grid */}
      <div
        className="no-print"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '20px',
          marginBottom: '28px',
        }}
      >
        {/* Left: Item Selector */}
        <div style={cardStyle}>
          <h2 style={{ margin: '0 0 16px', fontSize: '17px', fontWeight: '700', color: '#0f172a' }}>
            1. Add Products to Bill
          </h2>

          <div style={{ display: 'grid', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>
                Select Product
              </label>
              <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
                <option value="">Choose item from catalog...</option>
                {products.map((p) => (
                  <option key={p._id} value={p._id} disabled={p.currentStock === 0}>
                    {p.name} — ₹{p.sellingPrice} ({p.currentStock > 0 ? `${p.currentStock} ${p.unit} left` : 'Out of Stock'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>
                Quantity
              </label>
              <input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} />
            </div>

            <button
              type="button"
              onClick={addToCart}
              style={{
                backgroundColor: '#2563eb',
                color: '#ffffff',
                border: 'none',
                padding: '11px',
                borderRadius: '8px',
                fontSize: '14px',
                cursor: 'pointer',
              }}
            >
              + Add to Current Bill
            </button>
          </div>
        </div>

        {/* Right: Current Cart Summary */}
        <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ margin: '0 0 16px', fontSize: '17px', fontWeight: '700', color: '#0f172a' }}>
              2. Customer Checkout Cart ({cart.length})
            </h2>

            {cart.length === 0 ? (
              <div style={{ padding: '28px 16px', textAlign: 'center', color: '#94a3b8', fontSize: '14px', border: '1px dashed #cbd5e1', borderRadius: '8px' }}>
                Cart is empty. Select a product on the left to start billing.
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '10px', marginBottom: '16px' }}>
                {cart.map((item) => (
                  <div
                    key={item.productId}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '10px 12px',
                      backgroundColor: '#f8fafc',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: '600', fontSize: '14px', color: '#0f172a' }}>{item.name}</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        {item.quantity} {item.unit} × ₹{item.unitPrice}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <strong style={{ color: '#0f172a' }}>
                        ₹{(item.quantity * item.unitPrice).toLocaleString('en-IN')}
                      </strong>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        style={{
                          backgroundColor: '#fee2e2',
                          color: '#dc2626',
                          border: 'none',
                          padding: '4px 8px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          cursor: 'pointer',
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {cart.length > 0 && (
            <div style={{ borderTop: '2px solid #e2e8f0', paddingTop: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '14px', fontWeight: '600', color: '#475569' }}>Grand Total</span>
                <span style={{ fontSize: '24px', fontWeight: '800', color: '#059669' }}>
                  ₹{cartTotal.toLocaleString('en-IN')}
                </span>
              </div>
              <button
                type="button"
                onClick={submitSale}
                style={{
                  width: '100%',
                  backgroundColor: '#16a34a',
                  color: '#ffffff',
                  border: 'none',
                  padding: '12px',
                  borderRadius: '8px',
                  fontSize: '15px',
                  cursor: 'pointer',
                }}
              >
                Complete Sale & Deduct Stock
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Recent Sales Table */}
      <div style={cardStyle} className="no-print">
        <h3 style={{ margin: '0 0 16px', fontSize: '17px', fontWeight: '700', color: '#0f172a' }}>
          Completed Sales History ({sales.length})
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#475569', fontSize: '12px', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px' }}>Invoice ID</th>
                <th style={{ padding: '12px' }}>Date & Time</th>
                <th style={{ padding: '12px' }}>Items Purchased</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Total Amount</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((s) => (
                <tr key={s._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px' }}>
                    <span
                      style={{
                        backgroundColor: '#f1f5f9',
                        padding: '4px 8px',
                        borderRadius: '6px',
                        fontFamily: 'monospace',
                        fontWeight: '700',
                        fontSize: '12px',
                      }}
                    >
                      SALE-{s._id.slice(-6).toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '12px', color: '#64748b', fontSize: '13px' }}>
                    {new Date(s.createdAt).toLocaleString('en-IN')}
                  </td>
                  <td style={{ padding: '12px', color: '#0f172a' }}>
                    {s.items.map((i) => `${i.productId?.name || 'Item'} (×${i.quantity})`).join(', ')}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right', fontWeight: '700', color: '#059669' }}>
                    ₹{s.total.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
              {sales.length === 0 && (
                <tr>
                  <td colSpan="4" style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>
                    No sales recorded yet.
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