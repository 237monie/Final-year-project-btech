import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, Leaf, Package, ShoppingCart, CreditCard,
  BarChart3, Settings, LogOut, Map, FlaskConical, UserCheck, FileText, DollarSign
} from 'lucide-react';

const adminNav = [
  { to: '/admin', icon: <LayoutDashboard size={18}/>, label: 'Dashboard' },
  { section: 'Management' },
  { to: '/admin/users', icon: <Users size={18}/>, label: 'User Management' },
  { to: '/admin/farmers', icon: <UserCheck size={18}/>, label: 'Farmer Directory' },
  { section: 'Operations' },
  { to: '/admin/produce', icon: <Leaf size={18}/>, label: 'Produce & Stock' },
  { to: '/admin/inventory', icon: <Package size={18}/>, label: 'Inventory' },
  { to: '/admin/sales', icon: <ShoppingCart size={18}/>, label: 'Sales' },
  { to: '/admin/loans', icon: <CreditCard size={18}/>, label: 'Loans' },
  { section: 'Finance' },
  { to: '/admin/finance', icon: <DollarSign size={18}/>, label: 'Financial Records' },
  { to: '/admin/reports', icon: <BarChart3 size={18}/>, label: 'Reports' },
];

const managerNav = [
  { to: '/manager', icon: <LayoutDashboard size={18}/>, label: 'Dashboard' },
  { section: 'Members' },
  { to: '/manager/farmers', icon: <UserCheck size={18}/>, label: 'Farmer Directory' },
  { section: 'Operations' },
  { to: '/manager/produce', icon: <Leaf size={18}/>, label: 'Produce & Stock' },
  { to: '/manager/inventory', icon: <Package size={18}/>, label: 'Inventory' },
  { to: '/manager/sales', icon: <ShoppingCart size={18}/>, label: 'Sales' },
  { to: '/manager/loans', icon: <CreditCard size={18}/>, label: 'Loans' },
  { section: 'Finance' },
  { to: '/manager/finance', icon: <DollarSign size={18}/>, label: 'Financial Records' },
  { to: '/manager/reports', icon: <BarChart3 size={18}/>, label: 'Reports' },
];

const farmerNav = [
  { to: '/farmer', icon: <LayoutDashboard size={18}/>, label: 'Dashboard' },
  { section: 'My Farm' },
  { to: '/farmer/plots', icon: <Map size={18}/>, label: 'My Land & Plots' },
  { to: '/farmer/inputs', icon: <FlaskConical size={18}/>, label: 'My Inputs' },
  { section: 'Produce & Sales' },
  { to: '/farmer/produce', icon: <Leaf size={18}/>, label: 'My Produce' },
  { to: '/farmer/stock', icon: <Package size={18}/>, label: 'My Stock' },
  { to: '/farmer/sales', icon: <ShoppingCart size={18}/>, label: 'My Sales' },
  { section: 'Finance' },
  { to: '/farmer/loans', icon: <CreditCard size={18}/>, label: 'My Loans' },
  { section: 'Account' },
  { to: '/farmer/profile', icon: <Settings size={18}/>, label: 'My Profile' },
];

const viewerNav = [
  { to: '/viewer', icon: <Leaf size={18}/>, label: 'Product Catalog' },
];

const NAV_MAPS = { Admin: adminNav, Manager: managerNav, Farmer: farmerNav, Viewer: viewerNav };

function NavItem({ item, role }) {
  if (item.section) return <div className="nav-section">{item.section}</div>;
  return (
    <NavLink to={item.to} end={item.to === `/${role.toLowerCase()}`} className={({ isActive }) => isActive ? 'active' : ''}>
      {item.icon}
      {item.label}
    </NavLink>
  );
}

export default function Layout({ children, title }) {
  const { user, logout } = useAuth();
  if (!user) return null;

  const nav = NAV_MAPS[user.role] || [];
  const initials = user.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h2>🌱 AgriCoop</h2>
          <span>Agricultural Cooperative</span>
        </div>
        <nav className="sidebar-nav">
          {nav.map((item, i) => <NavItem key={i} item={item} role={user.role} />)}
        </nav>
        <div style={{ padding: '12px 0', borderTop: '1px solid rgba(255,255,255,0.15)' }}>
          <button className="nav-link" onClick={logout} style={{display:'flex',alignItems:'center',gap:'10px',padding:'10px 16px',color:'rgba(255,255,255,0.85)',cursor:'pointer',background:'none',border:'none',width:'100%'}}>
            <LogOut size={18}/> Logout
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="navbar">
          <span className="navbar-title">{title || 'AgriCoop'}</span>
          <div className="navbar-user">
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{user.role}</span>
            <div className="avatar">{initials}</div>
            <span style={{ fontSize: 14, fontWeight: 500 }}>{user.full_name}</span>
          </div>
        </header>
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
