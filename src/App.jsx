import React, { useState, useEffect } from 'react';
import { storage } from './utils/storage';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import StockManagement from './components/StockManagement';
import SalesManagement from './components/SalesManagement';
import Analytics from './components/Analytics';
import Catalogue from './components/Catalogue';
import Settings from './components/Settings';
import Login from './components/Login';
import Signup from './components/Signup';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [user, setUser] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [adjustments, setAdjustments] = useState([]);
  const [settings, setSettings] = useState({ theme: 'light', apiKey: '' });

  useEffect(() => {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('stockwise_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      // Load data from storage
      setProducts(storage.getProducts());
      setSales(storage.getSales());
      setAdjustments(storage.getAdjustments());
      setSettings(storage.getSettings());
    }
  }, [isAuthenticated]);

  useEffect(() => {
    // Apply theme
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  const updateProducts = (newProducts) => {
    setProducts(newProducts);
    storage.setProducts(newProducts);
  };

  const updateSales = (newSales) => {
    setSales(newSales);
    storage.setSales(newSales);
  };

  const updateAdjustments = (newAdjustments) => {
    setAdjustments(newAdjustments);
    storage.setAdjustments(newAdjustments);
  };

  const updateSettings = (newSettings) => {
    setSettings(newSettings);
    storage.setSettings(newSettings);
  };

  const handleLogin = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
    localStorage.setItem('stockwise_user', JSON.stringify(userData));
  };

  const handleSignup = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
    localStorage.setItem('stockwise_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('stockwise_user');
    setCurrentView('dashboard');
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard products={products} sales={sales} />;
      case 'stock':
        return (
          <StockManagement
            products={products}
            setProducts={updateProducts}
            adjustments={adjustments}
            setAdjustments={updateAdjustments}
          />
        );
      case 'sales':
        return (
          <SalesManagement
            products={products}
            setProducts={updateProducts}
            sales={sales}
            setSales={updateSales}
          />
        );
      case 'analytics':
        return (
          <Analytics
            products={products}
            sales={sales}
            apiKey={settings.apiKey}
          />
        );
      case 'catalogue':
        return <Catalogue products={products} />;
      case 'settings':
        return <Settings settings={settings} setSettings={updateSettings} />;
      default:
        return <Dashboard products={products} sales={sales} />;
    }
  };

  // Show auth screens if not authenticated
  if (!isAuthenticated) {
    return showSignup ? (
      <Signup 
        onSignup={handleSignup}
        onSwitchToLogin={() => setShowSignup(false)}
      />
    ) : (
      <Login 
        onLogin={handleLogin}
        onSwitchToSignup={() => setShowSignup(true)}
      />
    );
  }

  return (
    <div className="app">
      <Header 
        currentView={currentView} 
        setCurrentView={setCurrentView} 
        theme={settings.theme}
        user={user}
        onLogout={handleLogout}
      />
      <main className="main-content">
        {renderView()}
      </main>
    </div>
  );
}

export default App;
