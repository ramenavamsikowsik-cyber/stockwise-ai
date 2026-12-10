import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../api';

export default function DashboardPage({ user }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        setData(res.data);
      } catch (err) {
        setError('Failed to load dashboard analytics.');
      }
    };
    fetchStats();
  }, []);

  if (error) {
    return (
      <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '14px', borderRadius: '8px' }}>
        {error}
      </div>
    );
  }

  if (!data) {
    return <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Loading Executive Analytics...</div>;
  }

  const { kpis, salesTrend, categoryBreakdown, topProducts, lowStockItems } = data;
  const isAdmin = user?.role === 'Admin';

  const cardStyle = {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '20px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
  };

  return (
    <div>
      {/* Header Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '26px', fontWeight: '800', color: '#0f172a' }}>
            Executive Analytics Dashboard
          </h1>
          <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '14px' }}>
            Welcome back, {user?.name}. Here is your live store performance and stock health.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <Link
            to="/sales"
            style={{
              backgroundColor: '#2563eb',
              color: '#ffffff',
              textDecoration: 'none',
              padding: '10px 16px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: '600',
            }}
          >
            + New Sale (POS)
          </Link>
          {isAdmin && (
            <Link
              to="/orders"
              style={{
                backgroundColor: '#0f172a',
                color: '#38bdf8',
                textDecoration: 'none',
                padding: '10px 16px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: '600',
              }}
            >
              Create Purchase Order
            </Link>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        <div style={cardStyle}>
          <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>
            Total Sales Revenue
          </div>
          <div style={{ fontSize: '28px', fontWeight: '800', color: '#0f172a', marginTop: '6px' }}>
            ₹{kpis.totalRevenue.toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>All-time completed POS bills</div>
        </div>

        {isAdmin && (
          <div style={cardStyle}>
            <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>
              Realized Gross Profit
            </div>
            <div style={{ fontSize: '28px', fontWeight: '800', color: '#059669', marginTop: '6px' }}>
              ₹{kpis.totalProfit.toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: '12px', color: '#059669', marginTop: '4px' }}>
              Margin: {kpis.totalRevenue > 0 ? Math.round((kpis.totalProfit / kpis.totalRevenue) * 100) : 0}%
            </div>
          </div>
        )}

        {isAdmin && (
          <div style={cardStyle}>
            <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>
              Inventory Asset Value
            </div>
            <div style={{ fontSize: '28px', fontWeight: '800', color: '#2563eb', marginTop: '6px' }}>
              ₹{kpis.totalStockCost.toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
              Across {kpis.totalProducts} active SKUs
            </div>
          </div>
        )}

        <div
          style={{
            ...cardStyle,
            borderColor: kpis.lowStockCount > 0 ? '#fca5a5' : '#e2e8f0',
            backgroundColor: kpis.lowStockCount > 0 ? '#fef2f2' : '#ffffff',
          }}
        >
          <div style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>
            Actionable Alerts
          </div>
          <div
            style={{
              fontSize: '28px',
              fontWeight: '800',
              color: kpis.lowStockCount > 0 ? '#dc2626' : '#16a34a',
              marginTop: '6px',
            }}
          >
            {kpis.lowStockCount} Low / {kpis.pendingOrdersCount} POs
          </div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
            {kpis.lowStockCount} low stock • {kpis.pendingOrdersCount} open orders
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))',
          gap: '20px',
          marginBottom: '24px',
        }}
      >
        <div style={cardStyle}>
          <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>
            7-Day Revenue Trend (₹)
          </h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <AreaChart data={salesTrend}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip formatter={(val) => [`₹${val}`, 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2.5} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={cardStyle}>
          <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>
            Stock Value by Category (₹)
          </h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={categoryBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="category" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip formatter={(val) => [`₹${val}`, 'Stock Value']} />
                <Bar dataKey="stockValue" fill="#0f766e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Tables Row: Top Products & Low Stock Watchlist */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))',
          gap: '20px',
        }}
      >
        <div style={cardStyle}>
          <h3 style={{ margin: '0 0 14px', fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>
            Top-Selling Products
          </h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#475569' }}>
                <th style={{ padding: '10px 8px' }}>Product</th>
                <th style={{ padding: '10px 8px' }}>Sold</th>
                <th style={{ padding: '10px 8px' }}>Revenue</th>
                {isAdmin && <th style={{ padding: '10px 8px' }}>Profit</th>}
              </tr>
            </thead>
            <tbody>
              {topProducts.map((tp, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px 8px', fontWeight: '600' }}>{tp.name}</td>
                  <td style={{ padding: '10px 8px' }}>{tp.unitsSold}</td>
                  <td style={{ padding: '10px 8px' }}>₹{tp.revenue.toLocaleString('en-IN')}</td>
                  {isAdmin && (
                    <td style={{ padding: '10px 8px', color: '#059669', fontWeight: '600' }}>
                      +₹{tp.profit.toLocaleString('en-IN')}
                    </td>
                  )}
                </tr>
              ))}
              {topProducts.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 4 : 3} style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                    Record sales in Sales POS to see top performers.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>
              Low-Stock Watchlist
            </h3>
            <Link to="/products" style={{ fontSize: '12px', color: '#2563eb', fontWeight: '600', textDecoration: 'none' }}>
              View Full Catalog →
            </Link>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#475569' }}>
                <th style={{ padding: '10px 8px' }}>SKU</th>
                <th style={{ padding: '10px 8px' }}>Product</th>
                <th style={{ padding: '10px 8px' }}>Remaining</th>
                <th style={{ padding: '10px 8px' }}>Min Level</th>
              </tr>
            </thead>
            <tbody>
              {lowStockItems.map((item) => (
                <tr key={item._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px 8px', fontFamily: 'monospace', fontWeight: '700' }}>{item.sku}</td>
                  <td style={{ padding: '10px 8px', fontWeight: '600' }}>{item.name}</td>
                  <td style={{ padding: '10px 8px', color: '#dc2626', fontWeight: '700' }}>
                    {item.currentStock} {item.unit}
                  </td>
                  <td style={{ padding: '10px 8px', color: '#64748b' }}>{item.reorderLevel}</td>
                </tr>
              ))}
              {lowStockItems.length === 0 && (
                <tr>
                  <td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: '#16a34a', fontWeight: '600' }}>
                    ✓ All products are above reorder thresholds!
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