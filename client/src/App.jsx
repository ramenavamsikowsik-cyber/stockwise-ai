import { useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  Package,
  ArrowLeftRight,
  ShoppingCart,
  Truck,
  ClipboardList,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ForecastPage from './pages/ForecastPage';
import ProductsPage from './pages/ProductsPage';
import InventoryPage from './pages/InventoryPage';
import SalesPage from './pages/SalesPage';
import SuppliersPage from './pages/SuppliersPage';
import PurchaseOrdersPage from './pages/PurchaseOrdersPage';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('stockwise_user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogout = () => {
    localStorage.removeItem('stockwise_token');
    localStorage.removeItem('stockwise_user');
    setUser(null);
  };

  if (!user) {
    return <LoginPage onLogin={(loggedInUser) => setUser(loggedInUser)} />;
  }

  const isAdmin = user.role === 'Admin';

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true, show: true },
    { to: '/forecast', label: 'AI Restock & Copilot', icon: Sparkles, show: true },
    { to: '/products', label: 'Product Catalog', icon: Package, show: true },
    { to: '/inventory', label: 'Inventory Ledger', icon: ArrowLeftRight, show: true },
    { to: '/sales', label: 'Sales POS', icon: ShoppingCart, show: true },
    { to: '/suppliers', label: 'Suppliers', icon: Truck, show: isAdmin },
    { to: '/orders', label: 'Purchase Orders', icon: ClipboardList, show: isAdmin },
  ];

  const navLinkStyle = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '11px 14px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: isActive ? '600' : '500',
    textDecoration: 'none',
    color: isActive ? '#ffffff' : '#94a3b8',
    background: isActive ? 'linear-gradient(90deg, rgba(37,99,235,0.28) 0%, rgba(56,189,248,0.12) 100%)' : 'transparent',
    borderLeft: isActive ? '3px solid #38bdf8' : '3px solid transparent',
    transition: 'all 0.15s ease',
  });

  return (
    <BrowserRouter>
      <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8fafc' }}>
        {/* Fixed Left Dark-Slate Sidebar */}
        <aside
          style={{
            width: '250px',
            backgroundColor: '#0f172a',
            color: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'fixed',
            top: 0,
            bottom: 0,
            left: 0,
            padding: '22px 14px',
            borderRight: '1px solid #1e293b',
            zIndex: 40,
          }}
        >
          <div>
            {/* Brand Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '0 8px 24px', borderBottom: '1px solid #1e293b' }}>
              <div
                style={{
                  background: 'linear-gradient(135deg, #2563eb, #38bdf8)',
                  color: '#fff',
                  fontWeight: '800',
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '15px',
                  boxShadow: '0 4px 12px rgba(37, 99, 235, 0.35)',
                }}
              >
                SW
              </div>
              <div>
                <div style={{ fontWeight: '800', fontSize: '16px', letterSpacing: '-0.01em' }}>StockWise AI</div>
                <div style={{ color: '#64748b', fontSize: '11px', fontWeight: '500' }}>Enterprise ERP v2.0</div>
              </div>
            </div>

            {/* Navigation Menu */}
            <div style={{ marginTop: '20px', display: 'grid', gap: '4px' }}>
              <div style={{ fontSize: '10px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0 12px 6px' }}>
                Operations
              </div>
              {navItems
                .filter((item) => item.show)
                .map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink key={item.to} to={item.to} end={item.end} style={navLinkStyle}>
                      <Icon size={18} />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
            </div>
          </div>

          {/* Bottom User Profile & Logout Dock */}
          <div
            style={{
              backgroundColor: 'rgba(30, 41, 59, 0.7)',
              border: '1px solid #1e293b',
              borderRadius: '12px',
              padding: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '8px',
                  backgroundColor: isAdmin ? '#1d4ed8' : '#0f766e',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  fontSize: '14px',
                }}
              >
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontSize: '13px', fontWeight: '600', color: '#f8fafc', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                  {user.name}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#38bdf8' }}>
                  <ShieldCheck size={12} />
                  <span>{user.role} Access</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                backgroundColor: 'rgba(239, 68, 68, 0.12)',
                color: '#f87171',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                padding: '7px',
                borderRadius: '8px',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <div style={{ flex: 1, marginLeft: '250px', display: 'flex', flexDirection: 'column' }}>
          <header
            style={{
              height: '58px',
              backgroundColor: '#ffffff',
              borderBottom: '1px solid #e2e8f0',
              padding: '0 28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              position: 'sticky',
              top: 0,
              zIndex: 30,
            }}
          >
            <div style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>
              Workspace / <strong style={{ color: '#0f172a' }}>StockWise Store Operations</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#059669', backgroundColor: '#ecfdf5', padding: '5px 10px', borderRadius: '999px', fontWeight: '600' }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#10b981' }} />
              <span>Cloud Sync Active</span>
            </div>
          </header>

          <main style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '28px' }}>
            <Routes>
              <Route path="/" element={<DashboardPage user={user} />} />
              <Route path="/forecast" element={<ForecastPage user={user} />} />
              <Route path="/products" element={<ProductsPage user={user} />} />
              <Route path="/inventory" element={<InventoryPage />} />
              <Route path="/sales" element={<SalesPage />} />
              <Route path="/suppliers" element={isAdmin ? <SuppliersPage /> : <Navigate to="/" replace />} />
              <Route path="/orders" element={isAdmin ? <PurchaseOrdersPage /> : <Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}