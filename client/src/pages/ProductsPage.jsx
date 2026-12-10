import { useState, useEffect } from 'react';
import api from '../api';

export default function ProductsPage({ user }) {
  const isAdmin = user?.role === 'Admin';
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const emptyForm = {
    name: '',
    sku: '',
    category: '',
    unit: 'pcs',
    costPrice: '',
    sellingPrice: '',
    currentStock: '',
    reorderLevel: 10,
  };
  const [form, setForm] = useState(emptyForm);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products', { params: { search } });
      setProducts(res.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products.');
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...form,
        costPrice: Number(form.costPrice),
        sellingPrice: Number(form.sellingPrice),
        currentStock: Number(form.currentStock),
        reorderLevel: Number(form.reorderLevel),
      };

      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        setEditingId(null);
      } else {
        await api.post('/products', payload);
      }
      setForm(emptyForm);
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving product');
    }
  };

  const handleEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      sku: p.sku,
      category: p.category,
      unit: p.unit,
      costPrice: p.costPrice,
      sellingPrice: p.sellingPrice,
      currentStock: p.currentStock,
      reorderLevel: p.reorderLevel,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return;
    try {
      await api.delete(`/products/${id}`);
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Error deleting product');
    }
  };

  const totalProducts = products.length;
  const totalStockValue = products.reduce((sum, p) => sum + p.costPrice * p.currentStock, 0);
  const potentialRevenue = products.reduce((sum, p) => sum + p.sellingPrice * p.currentStock, 0);
  const lowStockCount = products.filter((p) => p.currentStock <= p.reorderLevel).length;

  const displayedProducts = lowStockOnly
    ? products.filter((p) => p.currentStock <= p.reorderLevel)
    : products;

  const exportToCSV = () => {
    const headers = ['SKU', 'Name', 'Category', 'Unit', 'Cost Price', 'Selling Price', 'Current Stock', 'Reorder Level'];
    const rows = displayedProducts.map((p) => [
      p.sku,
      `"${p.name}"`,
      p.category,
      p.unit,
      p.costPrice,
      p.sellingPrice,
      p.currentStock,
      p.reorderLevel,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `stockwise_catalog_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '26px', fontWeight: '800', color: '#0f172a' }}>
            Inventory Overview & Product Catalog
          </h1>
          <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '14px' }}>
            {isAdmin
              ? 'Full Admin control over catalog pricing, stock valuation, and reorder thresholds.'
              : 'Staff View: Check live stock levels and retail prices for counter billing.'}
          </p>
        </div>

        <button
          type="button"
          onClick={exportToCSV}
          style={{
            backgroundColor: '#0f172a',
            color: '#ffffff',
            border: 'none',
            padding: '10px 16px',
            borderRadius: '8px',
            fontSize: '13px',
            cursor: 'pointer',
          }}
        >
          ↓ Export Catalog CSV
        </button>
      </div>

      {error && (
        <div
          style={{
            backgroundColor: '#fee2e2',
            color: '#991b1b',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            border: '1px solid #fecaca',
            fontWeight: '500',
          }}
        >
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        <div style={cardStyle}>
          <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>
            Total Catalog SKUs
          </div>
          <div style={{ fontSize: '28px', fontWeight: '800', color: '#0f172a', marginTop: '6px' }}>
            {totalProducts}
          </div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Active tracked items</div>
        </div>

        {isAdmin && (
          <div style={cardStyle}>
            <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>
              Total Stock Cost Value
            </div>
            <div style={{ fontSize: '28px', fontWeight: '800', color: '#2563eb', marginTop: '6px' }}>
              ₹{totalStockValue.toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Capital invested in stock</div>
          </div>
        )}

        {isAdmin && (
          <div style={cardStyle}>
            <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>
              Est. Retail Value
            </div>
            <div style={{ fontSize: '28px', fontWeight: '800', color: '#059669', marginTop: '6px' }}>
              ₹{potentialRevenue.toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: '12px', color: '#059669', marginTop: '4px' }}>
              Est. Margin: ₹{(potentialRevenue - totalStockValue).toLocaleString('en-IN')}
            </div>
          </div>
        )}

        <div
          style={{
            ...cardStyle,
            borderColor: lowStockCount > 0 ? '#fca5a5' : '#e2e8f0',
            backgroundColor: lowStockCount > 0 ? '#fef2f2' : '#ffffff',
          }}
        >
          <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>
            Low Stock Alerts
          </div>
          <div
            style={{
              fontSize: '28px',
              fontWeight: '800',
              color: lowStockCount > 0 ? '#dc2626' : '#16a34a',
              marginTop: '6px',
            }}
          >
            {lowStockCount}
          </div>
          <div style={{ fontSize: '12px', color: lowStockCount > 0 ? '#991b1b' : '#64748b', marginTop: '4px' }}>
            {lowStockCount > 0 ? 'Items need restocking' : 'All stock levels healthy'}
          </div>
        </div>
      </div>

      {/* Add / Edit Product Form (Admin Only) */}
      {isAdmin && (
        <div style={{ ...cardStyle, marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ margin: 0, fontSize: '17px', fontWeight: '700', color: '#0f172a' }}>
              {editingId ? 'Edit Product Details' : '+ Add New Product'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                }}
                style={{
                  background: '#e2e8f0',
                  color: '#334155',
                  border: 'none',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '13px',
                }}
              >
                Cancel Edit
              </button>
            )}
          </div>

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
                <label style={labelStyle}>Product Name *</label>
                <input
                  placeholder="e.g. Sona Masoori Rice 10kg"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div>
                <label style={labelStyle}>SKU Code *</label>
                <input
                  placeholder="e.g. RICE-10KG"
                  required
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                />
              </div>

              <div>
                <label style={labelStyle}>Category *</label>
                <input
                  placeholder="e.g. Grocery"
                  required
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                />
              </div>

              <div>
                <label style={labelStyle}>Unit</label>
                <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
                  <option value="pcs">pcs (Pieces / Bags)</option>
                  <option value="kg">kg (Kilograms)</option>
                  <option value="L">L (Liters)</option>
                  <option value="box">box (Boxes)</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Cost Price (₹) *</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="450"
                  required
                  value={form.costPrice}
                  onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
                />
              </div>

              <div>
                <label style={labelStyle}>Selling Price (₹) *</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="520"
                  required
                  value={form.sellingPrice}
                  onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
                />
              </div>

              <div>
                <label style={labelStyle}>Initial Stock *</label>
                <input
                  type="number"
                  min="0"
                  placeholder="20"
                  required
                  value={form.currentStock}
                  onChange={(e) => setForm({ ...form, currentStock: e.target.value })}
                />
              </div>

              <div>
                <label style={labelStyle}>Reorder Alert Level</label>
                <input
                  type="number"
                  min="0"
                  placeholder="10"
                  value={form.reorderLevel}
                  onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })}
                />
              </div>
            </div>

            <button
              type="submit"
              style={{
                backgroundColor: editingId ? '#0f766e' : '#2563eb',
                color: '#ffffff',
                border: 'none',
                padding: '11px 22px',
                borderRadius: '8px',
                fontSize: '14px',
                cursor: 'pointer',
              }}
            >
              {editingId ? 'Save Product Changes' : 'Add Product to Catalog'}
            </button>
          </form>
        </div>
      )}

      {/* Product Catalog Table */}
      <div style={cardStyle}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '16px',
          }}
        >
          <div style={{ flex: '1', minWidth: '240px' }}>
            <input
              placeholder="Search by product name, SKU, or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <button
            type="button"
            onClick={() => setLowStockOnly(!lowStockOnly)}
            style={{
              padding: '10px 16px',
              borderRadius: '8px',
              border: lowStockOnly ? '1px solid #dc2626' : '1px solid #cbd5e1',
              backgroundColor: lowStockOnly ? '#fee2e2' : '#ffffff',
              color: lowStockOnly ? '#991b1b' : '#334155',
              cursor: 'pointer',
              fontSize: '13px',
            }}
          >
            {lowStockOnly ? 'Showing: Low Stock Only ✕' : `Filter: Low Stock (${lowStockCount})`}
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#475569', fontSize: '12px', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px' }}>SKU</th>
                <th style={{ padding: '12px' }}>Product Name</th>
                <th style={{ padding: '12px' }}>Category</th>
                <th style={{ padding: '12px' }}>{isAdmin ? 'Cost / Sell' : 'Retail Price'}</th>
                {isAdmin && <th style={{ padding: '12px' }}>Margin</th>}
                <th style={{ padding: '12px' }}>In Stock</th>
                <th style={{ padding: '12px' }}>Status</th>
                {isAdmin && <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {displayedProducts.map((p) => {
                const isLow = p.currentStock <= p.reorderLevel;
                const margin = p.sellingPrice - p.costPrice;
                return (
                  <tr key={p._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '12px' }}>
                      <span
                        style={{
                          backgroundColor: '#f1f5f9',
                          color: '#334155',
                          padding: '4px 8px',
                          borderRadius: '6px',
                          fontFamily: 'monospace',
                          fontWeight: '700',
                          fontSize: '12px',
                        }}
                      >
                        {p.sku}
                      </span>
                    </td>
                    <td style={{ padding: '12px', fontWeight: '600', color: '#0f172a' }}>{p.name}</td>
                    <td style={{ padding: '12px', color: '#64748b' }}>{p.category}</td>
                    <td style={{ padding: '12px' }}>
                      {isAdmin ? (
                        <>
                          <span style={{ color: '#64748b' }}>₹{p.costPrice}</span> /{' '}
                          <strong style={{ color: '#0f172a' }}>₹{p.sellingPrice}</strong>
                        </>
                      ) : (
                        <strong style={{ color: '#0f172a' }}>₹{p.sellingPrice}</strong>
                      )}
                    </td>
                    {isAdmin && (
                      <td style={{ padding: '12px', color: margin >= 0 ? '#059669' : '#dc2626', fontWeight: '600' }}>
                        +₹{margin}
                      </td>
                    )}
                    <td style={{ padding: '12px', fontWeight: '700' }}>
                      {p.currentStock} {p.unit}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span
                        style={{
                          padding: '4px 10px',
                          borderRadius: '999px',
                          fontSize: '12px',
                          fontWeight: '700',
                          backgroundColor: isLow ? '#fee2e2' : '#dcfce7',
                          color: isLow ? '#991b1b' : '#166534',
                        }}
                      >
                        {isLow ? 'Low Stock' : 'Healthy'}
                      </span>
                    </td>
                    {isAdmin && (
                      <td style={{ padding: '12px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button
                          onClick={() => handleEdit(p)}
                          style={{
                            backgroundColor: '#eff6ff',
                            color: '#1d4ed8',
                            border: '1px solid #bfdbfe',
                            padding: '6px 12px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            marginRight: '8px',
                            fontSize: '12px',
                          }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(p._id)}
                          style={{
                            backgroundColor: '#fef2f2',
                            color: '#dc2626',
                            border: '1px solid #fecaca',
                            padding: '6px 12px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '12px',
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
              {displayedProducts.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 8 : 6} style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>
                    No matching products found.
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