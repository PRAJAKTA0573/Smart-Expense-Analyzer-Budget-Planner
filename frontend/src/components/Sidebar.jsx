import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Receipt, 
  PiggyBank, 
  TrendingUp, 
  LogOut,
  User,
  ShieldCheck,
  Coins,
  CreditCard,
  FileText
} from 'lucide-react';
import { authService } from '../services/api';

const Sidebar = ({ user, onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    authService.logout();
    onLogout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">⚡</div>
        <div className="sidebar-logo-text">Smart Spend</div>
      </div>

      <nav style={{ flex: 1 }}>
        <ul className="sidebar-menu">
          <li>
            <NavLink 
              to="/dashboard" 
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/transactions" 
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Receipt size={20} />
              <span>Transactions</span>
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/incomes" 
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Coins size={20} />
              <span>Incomes</span>
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/expenses" 
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <CreditCard size={20} />
              <span>Expenses</span>
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/budgets" 
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <PiggyBank size={20} />
              <span>Budgets</span>
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/goals" 
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <PiggyBank size={20} />
              <span>Savings Goals</span>
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/analytics" 
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <TrendingUp size={20} />
              <span>Analytics</span>
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/reports" 
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <FileText size={20} />
              <span>Monthly Reports</span>
            </NavLink>
          </li>
        </ul>
      </nav>

      <div className="sidebar-footer">
        {user && (
          <div className="user-profile-widget">
            <div className="user-avatar">
              {user.role === 'ADMIN' ? <ShieldCheck size={20} /> : <User size={20} />}
            </div>
            <div className="user-info">
              <span className="user-name">{user.name || user.username}</span>
              <span className="user-role">{user.role}</span>
            </div>
          </div>
        )}
        <button 
          onClick={handleLogout} 
          className="btn btn-secondary btn-sm"
          style={{ width: '100%', justifyContent: 'flex-start' }}
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
