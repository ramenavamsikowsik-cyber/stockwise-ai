import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function ForecastPage({ user }) {
  const isAdmin = user?.role === 'Admin';
  const navigate = useNavigate();

  const [forecasts, setForecasts] = useState([]);
  const [avgLeadTime, setAvgLeadTime] = useState(3);
  const [defaultSupplier, setDefaultSupplier] = useState(null);
  const [question, setQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [asking, setAsking] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadForecast = async () => {
    try {
      const res = await api.get('/forecast');
      setForecasts(res.data.forecasts);
      setAvgLeadTime(res.data.avgLeadTime);
      setDefaultSupplier(res.data.defaultSupplier);
    } catch (err) {
      setError('Failed to load AI restock predictions.');
    }
  };

  useEffect(() => {
    loadForecast();
  }, []);

  const handleAsk = async (promptText) => {
    const q = promptText || question;
    if (!q.trim()) return;
    setQuestion(q);
    setAsking(true);
    setError('');
    try {
      const res = await api.post('/forecast/ask', { question: q });
      setAiAnswer(res.data.answer);
    } catch (err) {
      setError('Copilot could not process that request.');
    } finally {
      setAsking(false);
    }
  };

  const handleOneClickPO = async (item) => {
    setError('');
    setMessage('');
    if (!defaultSupplier) {
      setError('Add at least one supplier in the Suppliers tab first to auto-generate a Purchase Order.');
      return;
    }
    try {
      await api.post('/purchase-orders', {
        supplierId: defaultSupplier._id,
        items: [
          {
            productId: item._id,
            quantity: item.suggestedOrderQty,
            unitCost: item.costPrice,
          },
        ],
      });
      setMessage(`Draft PO created for ${item.suggestedOrderQty} ${item.unit} of ${item.name} (${defaultSupplier.name}).`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create Draft PO');
    }
  };

  const badgeStyle = (status) => {
    if (status === 'Critical') return { backgroundColor: '#fee2e2', color: '#991b1b' };
    if (status === 'Reorder Soon') return { backgroundColor: '#fef9c3', color: '#854d0e' };
    if (status === 'Dead Stock') return { backgroundColor: '#f1f5f9', color: '#475569' };
    return { backgroundColor: '#dcfce7', color: '#166534' };
  };

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ margin: 0, fontSize: '26px', fontWeight: '800', color: '#0f172a' }}>
          AI Restock Forecasting & Demand Intelligence
        </h1>
        <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '14px' }}>
          Calculated from 14-day sales velocity and your {avgLeadTime}-day average supplier delivery lead time.
        </p>
      </div>

      {error && (
        <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px' }}>
          {error}
        </div>
      )}

      {message && (
        <div
          style={{
            backgroundColor: '#dcfce7',
            color: '#166534',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>✓ {message}</span>
          <button
            onClick={() => navigate('/orders')}
            style={{
              backgroundColor: '#166534',
              color: '#fff',
              border: 'none',
              padding: '6px 12px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '12px',
            }}
          >
            Open Purchase Orders →
          </button>
        </div>
      )}

      {/* Ask StockWise AI Copilot Card */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
          color: '#ffffff',
          borderRadius: '14px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 4px 12px rgba(15, 23, 42, 0.12)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
          <span style={{ backgroundColor: '#2563eb', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: '700' }}>
            AI COPILOT
          </span>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '700' }}>Ask StockWise AI</h2>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '12px', flexWrap: 'wrap' }}>
          <input
            placeholder="Ask about stockouts, restock budget, highest-margin items, or dead stock..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
            style={{ flex: 1, minWidth: '250px' }}
          />
          <button
            type="button"
            onClick={() => handleAsk()}
            disabled={asking}
            style={{
              backgroundColor: '#38bdf8',
              color: '#0f172a',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              fontWeight: '700',
              cursor: 'pointer',
            }}
          >
            {asking ? 'Analyzing...' : 'Ask AI'}
          </button>
        </div>

        {/* Quick-Click Prompt Chips */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            'Which items will run out soon?',
            'Show dead stock tying up cash',
            'What is my highest-margin product?',
          ].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => handleAsk(chip)}
              style={{
                backgroundColor: 'rgba(255,255,255,0.1)',
                color: '#e2e8f0',
                border: '1px solid rgba(255,255,255,0.18)',
                padding: '5px 12px',
                borderRadius: '999px',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              {chip}
            </button>
          ))}
        </div>

        {aiAnswer && (
          <div
            style={{
              marginTop: '16px',
              backgroundColor: 'rgba(15, 23, 42, 0.75)',
              border: '1px solid #334155',
              borderRadius: '10px',
              padding: '14px 16px',
              fontSize: '14px',
              lineHeight: 1.6,
              color: '#f8fafc',
              whiteSpace: 'pre-line',
            }}
          >
            {aiAnswer}
          </div>
        )}
      </div>

      {/* Predictive Restock Table */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          padding: '20px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
        }}
      >
        <h3 style={{ margin: '0 0 16px', fontSize: '17px', fontWeight: '700', color: '#0f172a' }}>
          SKU Demand & Reorder Predictions
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#475569', fontSize: '12px', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px' }}>Product</th>
                <th style={{ padding: '12px' }}>In Stock</th>
                <th style={{ padding: '12px' }}>14d Sold</th>
                <th style={{ padding: '12px' }}>Daily Rate</th>
                <th style={{ padding: '12px' }}>Est. Days Left</th>
                <th style={{ padding: '12px' }}>AI Risk Status</th>
                <th style={{ padding: '12px' }}>Suggested Order</th>
                {isAdmin && <th style={{ padding: '12px', textAlign: 'right' }}>Quick Action</th>}
              </tr>
            </thead>
            <tbody>
              {forecasts.map((f) => (
                <tr key={f._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px' }}>
                    <div style={{ fontWeight: '600', color: '#0f172a' }}>{f.name}</div>
                    <div style={{ fontSize: '12px', color: '#64748b', fontFamily: 'monospace' }}>{f.sku}</div>
                  </td>
                  <td style={{ padding: '12px', fontWeight: '700' }}>
                    {f.currentStock} {f.unit}
                  </td>
                  <td style={{ padding: '12px' }}>{f.unitsSold14d}</td>
                  <td style={{ padding: '12px' }}>{f.dailyVelocity} / day</td>
                  <td style={{ padding: '12px', fontWeight: '700', color: f.daysRemaining <= avgLeadTime ? '#dc2626' : '#0f172a' }}>
                    {f.daysRemaining === 999 ? 'No recent sales' : `${f.daysRemaining} days`}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <span
                      style={{
                        ...badgeStyle(f.status),
                        padding: '4px 10px',
                        borderRadius: '999px',
                        fontSize: '12px',
                        fontWeight: '700',
                      }}
                    >
                      {f.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px' }}>
                    {f.suggestedOrderQty > 0 ? (
                      <div>
                        <strong>+{f.suggestedOrderQty} {f.unit}</strong>
                        {isAdmin && (
                          <div style={{ fontSize: '11px', color: '#64748b' }}>
                            Est. ₹{f.estimatedRestockCost.toLocaleString('en-IN')}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span style={{ color: '#94a3b8' }}>—</span>
                    )}
                  </td>
                  {isAdmin && (
                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      {f.suggestedOrderQty > 0 ? (
                        <button
                          onClick={() => handleOneClickPO(f)}
                          style={{
                            backgroundColor: '#2563eb',
                            color: '#ffffff',
                            border: 'none',
                            padding: '7px 12px',
                            borderRadius: '6px',
                            fontSize: '12px',
                            cursor: 'pointer',
                          }}
                        >
                          + Create Draft PO
                        </button>
                      ) : (
                        <span style={{ fontSize: '12px', color: '#94a3b8' }}>No action</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
              {forecasts.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 8 : 7} style={{ padding: '28px', textAlign: 'center', color: '#64748b' }}>
                    No products available for forecasting yet.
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