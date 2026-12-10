import { useState, useEffect } from 'react';
import api from '../api';

export default function PurchaseOrdersPage() {
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const [supplierId, setSupplierId] = useState('');
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState(10);
  const [unitCost, setUnitCost] = useState('');
  const [poItems, setPoItems] = useState([]);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const loadAll = async () => {
    try {
      const [supRes, prodRes, poRes] = await Promise.all([
        api.get('/suppliers'),
        api.get('/products'),
        api.get('/purchase-orders'),
      ]);
      setSuppliers(supRes.data);
      setProducts(prodRes.data);
      setOrders(poRes.data);
    } catch (err) {
      setError('Failed to load purchase orders.');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleProductSelect = (id) => {
    setProductId(id);
    const selected = products.find((p) => p._id === id);
    if (selected) setUnitCost(selected.costPrice);
  };

  const addItemToOrder = () => {
    const prod = products.find((p) => p._id === productId);
    if (!prod || quantity <= 0 || unitCost === '') return;

    setPoItems([
      ...poItems,
      {
        productId: prod._id,
        name: prod.name,
        unit: prod.unit,
        quantity: Number(quantity),
        unitCost: Number(unitCost),
      },
    ]);
    setProductId('');
    setQuantity(10);
    setUnitCost('');
  };

  const createOrder = async () => {
    setError('');
    setSuccess('');
    if (!supplierId || poItems.length === 0) {
      setError('Select a supplier and add at least one product.');
      return;
    }
    try {
      await api.post('/purchase-orders', {
        supplierId,
        items: poItems.map(({ productId, quantity, unitCost }) => ({ productId, quantity, unitCost })),
      });
      setSupplierId('');
      setPoItems([]);
      setSuccess('Purchase Order created in Draft status.');
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating purchase order');
    }
  };

  const advanceStatus = async (orderId, nextStatus) => {
    setError('');
    setSuccess('');
    try {
      await api.patch(`/purchase-orders/${orderId}/status`, { status: nextStatus });
      setSuccess(
        nextStatus === 'Received'
          ? 'Delivery received! Product stock levels and audit ledger updated automatically.'
          : 'Purchase Order marked as Ordered.'
      );
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Error updating status');
    }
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
          Purchase Orders & Restock Workflow
        </h1>
        <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '14px' }}>
          Create supplier orders (Draft → Ordered → Received) and automatically replenish warehouse stock upon delivery.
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

      {/* Create PO Card */}
      <div style={{ ...cardStyle, marginBottom: '24px' }}>
        <h2 style={{ margin: '0 0 16px', fontSize: '17px', fontWeight: '700', color: '#0f172a' }}>
          + Create New Purchase Order
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: '12px',
            alignItems: 'end',
            marginBottom: '16px',
          }}
        >
          <div>
            <label style={labelStyle}>1. Supplier *</label>
            <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
              <option value="">Select Supplier...</option>
              {suppliers.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} ({s.leadTimeDays}d lead)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle}>2. Product *</label>
            <select value={productId} onChange={(e) => handleProductSelect(e.target.value)}>
              <option value="">Select Product...</option>
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} (Stock: {p.currentStock})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle}>3. Order Qty *</label>
            <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
          </div>

          <div>
            <label style={labelStyle}>4. Unit Cost (₹) *</label>
            <input type="number" min="0" step="0.01" value={unitCost} onChange={(e) => setUnitCost(e.target.value)} />
          </div>

          <button
            type="button"
            onClick={addItemToOrder}
            style={{
              backgroundColor: '#0f172a',
              color: '#ffffff',
              border: 'none',
              padding: '10px 16px',
              borderRadius: '8px',
              fontSize: '13px',
              cursor: 'pointer',
              height: '40px',
            }}
          >
            + Add Line Item
          </button>
        </div>

        {poItems.length > 0 && (
          <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', padding: '16px', borderRadius: '10px' }}>
            <div style={{ fontWeight: '700', fontSize: '13px', color: '#475569', marginBottom: '10px', textTransform: 'uppercase' }}>
              Draft Order Summary
            </div>
            {poItems.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #e2e8f0', fontSize: '14px' }}>
                <span>
                  {item.name} × {item.quantity} {item.unit} @ ₹{item.unitCost}
                </span>
                <strong>₹{(item.quantity * item.unitCost).toLocaleString('en-IN')}</strong>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
              <div style={{ fontSize: '16px', fontWeight: '800', color: '#0f172a' }}>
                Total PO Cost: ₹{poItems.reduce((sum, i) => sum + i.quantity * i.unitCost, 0).toLocaleString('en-IN')}
              </div>
              <button
                type="button"
                onClick={createOrder}
                style={{
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  cursor: 'pointer',
                }}
              >
                Save Purchase Order (Draft)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Purchase Orders History Table */}
      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 16px', fontSize: '17px', fontWeight: '700', color: '#0f172a' }}>
          Purchase Order Pipeline ({orders.length})
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#475569', fontSize: '12px', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px' }}>PO Reference</th>
                <th style={{ padding: '12px' }}>Supplier</th>
                <th style={{ padding: '12px' }}>Items Ordered</th>
                <th style={{ padding: '12px' }}>Total Cost</th>
                <th style={{ padding: '12px' }}>Status</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Next Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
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
                      PO-{o._id.slice(-6).toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '12px', fontWeight: '600', color: '#0f172a' }}>
                    {o.supplierId?.name || 'Unknown Supplier'}
                  </td>
                  <td style={{ padding: '12px', color: '#334155' }}>
                    {o.items.map((i) => `${i.productId?.name || 'Item'} (×${i.quantity})`).join(', ')}
                  </td>
                  <td style={{ padding: '12px', fontWeight: '700' }}>₹{o.totalCost.toLocaleString('en-IN')}</td>
                  <td style={{ padding: '12px' }}>
                    <span
                      style={{
                        padding: '4px 10px',
                        borderRadius: '999px',
                        fontSize: '12px',
                        fontWeight: '700',
                        backgroundColor:
                          o.status === 'Received' ? '#dcfce7' : o.status === 'Ordered' ? '#fef9c3' : '#e2e8f0',
                        color:
                          o.status === 'Received' ? '#166534' : o.status === 'Ordered' ? '#854d0e' : '#334155',
                      }}
                    >
                      {o.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right' }}>
                    {o.status === 'Draft' && (
                      <button
                        onClick={() => advanceStatus(o._id, 'Ordered')}
                        style={{
                          backgroundColor: '#eab308',
                          color: '#0f172a',
                          border: 'none',
                          padding: '7px 14px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          cursor: 'pointer',
                        }}
                      >
                        Mark Ordered →
                      </button>
                    )}
                    {o.status === 'Ordered' && (
                      <button
                        onClick={() => advanceStatus(o._id, 'Received')}
                        style={{
                          backgroundColor: '#16a34a',
                          color: '#ffffff',
                          border: 'none',
                          padding: '7px 14px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          cursor: 'pointer',
                        }}
                      >
                        Mark Received (+Stock)
                      </button>
                    )}
                    {o.status === 'Received' && (
                      <span style={{ color: '#16a34a', fontWeight: '700', fontSize: '13px' }}>✓ Stocked</span>
                    )}
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>
                    No purchase orders created yet.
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