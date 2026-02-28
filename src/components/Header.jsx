import React, { useState } from 'react';
import { Package, BarChart3, ShoppingCart, TrendingUp, Grid3x3, Settings, LogOut, User, ChevronDown } from 'lucide-react';
import './Header.css';

const Header = ({ currentView, setCurrentView, theme, user, onLogout }) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'stock', label: 'Stock', icon: Package },
    { id: 'sales', label: 'Sales', icon: ShoppingCart },
    { id: 'analytics', label: 'AI Insights', icon: TrendingUp },
    { id: 'catalogue', label: 'Catalogue', icon: Grid3x3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <Package size={32} />
          <span className="logo-text">StockWise</span>
        </div>
        <nav className="nav">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${currentView === item.id ? 'active' : ''}`}
                onClick={() => setCurrentView(item.id)}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        {user && (
          <div className="user-menu-container">
            <button 
              className="user-menu-trigger"
              onClick={() => setShowUserMenu(!showUserMenu)}
            >
              <div className="user-avatar">
                <User size={20} />
              </div>
              <div className="user-info">
                <span className="user-name">{user.username || user.email}</span>
                <span className="user-shop">{user.shopName}</span>
              </div>
              <ChevronDown size={16} />
            </button>
            {showUserMenu && (
              <div className="user-dropdown">
                <div className="user-dropdown-header">
                  <div className="user-avatar-large">
                    <User size={24} />
                  </div>
                  <div>
                    <div className="dropdown-user-name">{user.username || user.email}</div>
                    <div className="dropdown-user-email">{user.email}</div>
                  </div>
                </div>
                <div className="user-dropdown-divider"></div>
                <button className="user-dropdown-item" onClick={onLogout}>
                  <LogOut size={18} />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
