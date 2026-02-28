import React, { useMemo } from 'react';
import { Package, DollarSign, AlertTriangle, TrendingUp } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, subDays, startOfDay } from 'date-fns';
import { formatCurrency } from '../utils/currency';
import './Dashboard.css';

const Dashboard = ({ products, sales }) => {
  const stats = useMemo(() => {
    const totalValue = products.reduce((sum, p) => sum + (p.quantity * p.price), 0);
    const lowStockItems = products.filter(p => p.quantity <= p.reorder_level).length;
    
    const today = startOfDay(new Date());
    const todaySales = sales.filter(s => startOfDay(new Date(s.timestamp)).getTime() === today.getTime());
    const todayRevenue = todaySales.reduce((sum, s) => sum + (s.sale_price * s.quantity_sold), 0);
    
    const productSales = {};
    sales.forEach(s => {
      if (!productSales[s.product_id]) {
        productSales[s.product_id] = 0;
      }
      productSales[s.product_id] += s.quantity_sold;
    });
    
    const topProducts = Object.entries(productSales)
      .map(([id, qty]) => {
        const product = products.find(p => p.id === id);
        return { name: product?.name || 'Unknown', quantity: qty };
      })
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    return { totalValue, lowStockItems, todayRevenue, topProducts };
  }, [products, sales]);

  const salesChartData = useMemo(() => {
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dayStart = startOfDay(date);
      const daySales = sales.filter(s => 
        startOfDay(new Date(s.timestamp)).getTime() === dayStart.getTime()
      );
      const revenue = daySales.reduce((sum, s) => sum + (s.sale_price * s.quantity_sold), 0);
      
      last7Days.push({
        date: format(date, 'MMM dd'),
        revenue: revenue
      });
    }
    return last7Days;
  }, [sales]);

  return (
    <div className="dashboard">
      <h1 className="page-title">Dashboard</h1>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#e3f2fd' }}>
            <Package size={24} color="#1976d2" />
          </div>
          <div className="stat-content">
            <div className="stat-label">Total Inventory Value</div>
            <div className="stat-value">{formatCurrency(stats.totalValue)}</div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#e8f5e9' }}>
            <DollarSign size={24} color="#388e3c" />
          </div>
          <div className="stat-content">
            <div className="stat-label">Today's Revenue</div>
            <div className="stat-value">{formatCurrency(stats.todayRevenue)}</div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#fff3e0' }}>
            <AlertTriangle size={24} color="#f57c00" />
          </div>
          <div className="stat-content">
            <div className="stat-label">Low Stock Items</div>
            <div className="stat-value">{stats.lowStockItems}</div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#f3e5f5' }}>
            <TrendingUp size={24} color="#7b1fa2" />
          </div>
          <div className="stat-content">
            <div className="stat-label">Total Products</div>
            <div className="stat-value">{products.length}</div>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h2 className="chart-title">Sales Trend (Last 7 Days)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={salesChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" stroke="var(--text-secondary)" />
              <YAxis stroke="var(--text-secondary)" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'var(--bg-primary)', 
                  border: '1px solid var(--border)',
                  borderRadius: '6px'
                }} 
              />
              <Line type="monotone" dataKey="revenue" stroke="#1976d2" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h2 className="chart-title">Top 5 Products</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.topProducts}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" stroke="var(--text-secondary)" />
              <YAxis stroke="var(--text-secondary)" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'var(--bg-primary)', 
                  border: '1px solid var(--border)',
                  borderRadius: '6px'
                }} 
              />
              <Bar dataKey="quantity" fill="#388e3c" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
