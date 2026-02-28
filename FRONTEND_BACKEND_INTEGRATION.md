# StockWise - Frontend & Backend Integration Guide

Complete guide for integrating the React frontend with the Node.js backend.

## 🎯 Overview

This guide will help you connect the StockWise frontend (React) with the backend (Node.js/Express) to create a fully functional application.

## 📋 Prerequisites

- Node.js 16+ installed
- MongoDB installed (local) or MongoDB Atlas account
- Both frontend and backend code ready

## 🚀 Quick Start (Development)

### Step 1: Start Backend

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your settings
# Minimum required:
# MONGODB_URI=mongodb://localhost:27017/stockwise
# JWT_SECRET=your_secret_key
# FRONTEND_URL=http://localhost:5173

# Start backend server
npm run dev
```

Backend should be running on `http://localhost:5000`

### Step 2: Update Frontend Configuration

Create a new file for API configuration:

```bash
# In the root directory (where frontend is)
touch src/utils/api.js
```

Add this content to `src/utils/api.js`:

```javascript
// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

// Set auth token
export const setAuthToken = (token) => {
  localStorage.setItem('authToken', token);
};

// Remove auth token
export const removeAuthToken = () => {
  localStorage.removeItem('authToken');
};

// API request helper
const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken();
  
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'API request failed');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Auth API
export const authAPI = {
  register: (userData) => apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),
  
  login: (credentials) => apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  
  getMe: () => apiRequest('/auth/me'),
  
  updateProfile: (data) => apiRequest('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
};

// Products API
export const productsAPI = {
  getAll: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/products?${queryString}`);
  },
  
  getOne: (id) => apiRequest(`/products/${id}`),
  
  create: (productData) => apiRequest('/products', {
    method: 'POST',
    body: JSON.stringify(productData),
  }),
  
  update: (id, productData) => apiRequest(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(productData),
  }),
  
  delete: (id) => apiRequest(`/products/${id}`, {
    method: 'DELETE',
  }),
  
  getLowStock: () => apiRequest('/products/low-stock'),
  
  getStats: () => apiRequest('/products/stats'),
  
  exportCSV: async () => {
    const token = getAuthToken();
    const response = await fetch(`${API_BASE_URL}/products/export`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.blob();
  },
};

// Sales API
export const salesAPI = {
  getAll: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/sales?${queryString}`);
  },
  
  create: (saleData) => apiRequest('/sales', {
    method: 'POST',
    body: JSON.stringify(saleData),
  }),
  
  return: (id) => apiRequest(`/sales/return/${id}`, {
    method: 'POST',
  }),
  
  getStats: (period = 'today') => apiRequest(`/sales/stats?period=${period}`),
  
  getRecent: (limit = 10) => apiRequest(`/sales/recent?limit=${limit}`),
};

// Analytics API
export const analyticsAPI = {
  getDashboard: () => apiRequest('/analytics/dashboard'),
  
  getSalesTrends: (period = 'week') => apiRequest(`/analytics/sales-trends?period=${period}`),
  
  getTopProducts: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/analytics/top-products?${queryString}`);
  },
  
  getSlowMoving: (days = 30) => apiRequest(`/analytics/slow-moving?days=${days}`),
  
  getProfitAnalysis: (days = 30) => apiRequest(`/analytics/profit-analysis?days=${days}`),
};

export default {
  auth: authAPI,
  products: productsAPI,
  sales: salesAPI,
  analytics: analyticsAPI,
};
```

### Step 3: Create Environment File for Frontend

Create `.env` in the frontend root:

```env
VITE_API_URL=http://localhost:5000/api
```

### Step 4: Update Frontend to Use Backend

Now update your existing frontend components to use the backend API instead of localStorage.

#### Example: Update App.jsx

```javascript
import React, { useState, useEffect } from 'react';
import { authAPI, setAuthToken, removeAuthToken } from './utils/api';
// ... other imports

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const checkAuth = async () => {
      try {
        const response = await authAPI.getMe();
        setUser(response.data);
        setIsAuthenticated(true);
      } catch (error) {
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const handleLogin = async (credentials) => {
    try {
      const response = await authAPI.login(credentials);
      setAuthToken(response.data.token);
      setUser(response.data.user);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const handleLogout = () => {
    removeAuthToken();
    setUser(null);
    setIsAuthenticated(false);
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />;
  }

  // ... rest of your app
}
```

### Step 5: Start Frontend

```bash
# In the root directory
npm run dev
```

Frontend should be running on `http://localhost:5173`

## 🔄 Data Flow

### Authentication Flow

1. User enters credentials in frontend
2. Frontend sends POST to `/api/auth/login`
3. Backend validates and returns JWT token
4. Frontend stores token in localStorage
5. Frontend includes token in all subsequent requests

### Product Management Flow

1. User adds product in frontend
2. Frontend sends POST to `/api/products` with token
3. Backend validates, creates product, updates database
4. Backend returns created product
5. Frontend updates UI

### Sales Flow

1. User creates sale in frontend
2. Frontend sends POST to `/api/sales` with token
3. Backend validates stock, creates sale, deducts stock
4. Backend returns sale with invoice number
5. Frontend updates UI and shows confirmation

## 🔐 Authentication Implementation

### Login Component Example

```javascript
import React, { useState } from 'react';
import { authAPI, setAuthToken } from '../utils/api';

const LoginPage = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authAPI.login({ email, password });
      setAuthToken(response.data.token);
      onLogin(response.data.user);
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error">{error}</div>}
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        required
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
};
```

### Register Component Example

```javascript
import React, { useState } from 'react';
import { authAPI, setAuthToken } from '../utils/api';

const RegisterPage = ({ onRegister }) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    shopName: '',
    phone: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authAPI.register(formData);
      setAuthToken(response.data.token);
      onRegister(response.data.user);
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error">{error}</div>}
      <input
        type="text"
        value={formData.username}
        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
        placeholder="Username"
        required
      />
      <input
        type="email"
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        placeholder="Email"
        required
      />
      <input
        type="password"
        value={formData.password}
        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
        placeholder="Password"
        required
      />
      <input
        type="text"
        value={formData.shopName}
        onChange={(e) => setFormData({ ...formData, shopName: e.target.value })}
        placeholder="Shop Name"
        required
      />
      <input
        type="tel"
        value={formData.phone}
        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
        placeholder="Phone"
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Registering...' : 'Register'}
      </button>
    </form>
  );
};
```

## 📦 Updated Component Examples

### StockManagement with Backend

```javascript
import React, { useState, useEffect } from 'react';
import { productsAPI } from '../utils/api';

const StockManagement = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productsAPI.getAll();
      setProducts(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (productData) => {
    try {
      const response = await productsAPI.create(productData);
      setProducts([...products, response.data]);
    } catch (err) {
      alert('Failed to add product: ' + err.message);
    }
  };

  const handleUpdateProduct = async (id, productData) => {
    try {
      const response = await productsAPI.update(id, productData);
      setProducts(products.map(p => p._id === id ? response.data : p));
    } catch (err) {
      alert('Failed to update product: ' + err.message);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm('Are you sure?')) return;
    
    try {
      await productsAPI.delete(id);
      setProducts(products.filter(p => p._id !== id));
    } catch (err) {
      alert('Failed to delete product: ' + err.message);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {/* Your UI components */}
    </div>
  );
};
```

### Dashboard with Backend

```javascript
import React, { useState, useEffect } from 'react';
import { analyticsAPI } from '../utils/api';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await analyticsAPI.getDashboard();
      setDashboardData(response.data);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div>
      <h1>Dashboard</h1>
      <div className="stats">
        <div>Total Value: ${dashboardData.inventory.totalValue}</div>
        <div>Today's Revenue: ${dashboardData.todaySales.totalRevenue}</div>
        <div>Low Stock: {dashboardData.inventory.lowStockCount}</div>
      </div>
      {/* More dashboard components */}
    </div>
  );
};
```

## 🔧 Configuration

### Frontend .env

```env
VITE_API_URL=http://localhost:5000/api
```

### Backend .env

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/stockwise
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:5173
```

## 🐛 Troubleshooting

### CORS Errors

If you see CORS errors:

1. Check backend CORS configuration in `server.js`
2. Verify `FRONTEND_URL` in backend `.env`
3. Ensure frontend is running on the correct port

### Authentication Errors

1. Check if token is being stored: `localStorage.getItem('authToken')`
2. Verify token is included in request headers
3. Check token expiration

### API Connection Errors

1. Verify backend is running: `http://localhost:5000/health`
2. Check API_URL in frontend `.env`
3. Verify MongoDB is running

## 📱 Production Deployment

### Frontend

1. Update `.env.production`:
```env
VITE_API_URL=https://your-backend-domain.com/api
```

2. Build:
```bash
npm run build
```

3. Deploy `dist` folder to:
   - Netlify
   - Vercel
   - GitHub Pages

### Backend

1. Deploy to:
   - Heroku
   - Railway
   - DigitalOcean
   - AWS

2. Update frontend with production API URL

## ✅ Integration Checklist

- [ ] Backend running on port 5000
- [ ] Frontend running on port 5173
- [ ] MongoDB connected
- [ ] CORS configured
- [ ] API utility file created
- [ ] Authentication implemented
- [ ] Products API integrated
- [ ] Sales API integrated
- [ ] Analytics API integrated
- [ ] Error handling added
- [ ] Loading states added
- [ ] Token management working
- [ ] All features tested

## 🎉 Success!

Once integrated, you'll have:
- ✅ User authentication
- ✅ Real database persistence
- ✅ Multi-user support
- ✅ Secure API
- ✅ Production-ready app

---

**Your StockWise application is now fully integrated!** 🚀
