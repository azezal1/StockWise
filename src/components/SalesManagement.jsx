import React, { useState, useMemo } from 'react';
import { Plus, Search, Download, Filter } from 'lucide-react';
import { format } from 'date-fns';
import { formatCurrency } from '../utils/currency';
import './SalesManagement.css';

const SalesManagement = ({ products, setProducts, sales, setSales }) => {
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [formData, setFormData] = useState({
    product_id: '',
    quantity_sold: 1,
    sale_price: 0,
    payment_method: 'cash',
    customer_info: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const product = products.find(p => p.id === formData.product_id);
    if (!product) {
      alert('Product not found');
      return;
    }
    
    if (product.quantity < formData.quantity_sold) {
      alert('Insufficient stock');
      return;
    }
    
    const newSale = {
      id: Date.now().toString(),
      ...formData,
      timestamp: new Date().toISOString()
    };
    
    setSales([newSale, ...sales]);
    
    const updatedProducts = products.map(p =>
      p.id === formData.product_id
        ? { ...p, quantity: p.quantity - formData.quantity_sold, updated_at: new Date().toISOString() }
        : p
    );
    setProducts(updatedProducts);
    
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      product_id: '',
      quantity_sold: 1,
      sale_price: 0,
      payment_method: 'cash',
      customer_info: ''
    });
    setShowModal(false);
  };

  const handleProductSelect = (productId) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      setFormData({
        ...formData,
        product_id: productId,
        sale_price: product.price
      });
    }
  };

  const handleReturn = (saleId) => {
    if (!confirm('Process return and restore stock?')) return;
    
    const sale = sales.find(s => s.id === saleId);
    if (!sale) return;
    
    const updatedProducts = products.map(p =>
      p.id === sale.product_id
        ? { ...p, quantity: p.quantity + sale.quantity_sold, updated_at: new Date().toISOString() }
        : p
    );
    setProducts(updatedProducts);
    setSales(sales.filter(s => s.id !== saleId));
  };

  const filteredSales = useMemo(() => {
    let filtered = sales;
    
    if (searchTerm) {
      filtered = filtered.filter(s => {
        const product = products.find(p => p.id === s.product_id);
        return product?.name.toLowerCase().includes(searchTerm.toLowerCase());
      });
    }
    
    if (dateFilter !== 'all') {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      filtered = filtered.filter(s => {
        const saleDate = new Date(s.timestamp);
        const saleDateOnly = new Date(saleDate.getFullYear(), saleDate.getMonth(), saleDate.getDate());
        
        if (dateFilter === 'today') {
          return saleDateOnly.getTime() === today.getTime();
        } else if (dateFilter === 'week') {
          const weekAgo = new Date(today);
          weekAgo.setDate(weekAgo.getDate() - 7);
          return saleDateOnly >= weekAgo;
        } else if (dateFilter === 'month') {
          const monthAgo = new Date(today);
          monthAgo.setMonth(monthAgo.getMonth() - 1);
          return saleDateOnly >= monthAgo;
        }
        return true;
      });
    }
    
    return filtered;
  }, [sales, searchTerm, dateFilter, products]);

  const salesStats = useMemo(() => {
    const totalRevenue = filteredSales.reduce((sum, s) => sum + (s.sale_price * s.quantity_sold), 0);
    const totalItems = filteredSales.reduce((sum, s) => sum + s.quantity_sold, 0);
    return { totalRevenue, totalItems, totalSales: filteredSales.length };
  }, [filteredSales]);

  const exportReport = () => {
    const csv = [
      ['Date', 'Product', 'Quantity', 'Price', 'Total', 'Payment Method', 'Customer'],
      ...filteredSales.map(s => {
        const product = products.find(p => p.id === s.product_id);
        return [
          format(new Date(s.timestamp), 'yyyy-MM-dd HH:mm'),
          product?.name || 'Unknown',
          s.quantity_sold,
          s.sale_price,
          s.sale_price * s.quantity_sold,
          s.payment_method,
          s.customer_info
        ];
      })
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-report-${Date.now()}.csv`;
    a.click();
  };

  return (
    <div className="sales-management">
      <div className="page-header">
        <h1 className="page-title">Sales Management</h1>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={exportReport}>
            <Download size={18} />
            Export Report
          </button>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={18} />
            New Sale
          </button>
        </div>
      </div>

      <div className="sales-stats">
        <div className="stat-item">
          <div className="stat-label">Total Sales</div>
          <div className="stat-value">{salesStats.totalSales}</div>
        </div>
        <div className="stat-item">
          <div className="stat-label">Items Sold</div>
          <div className="stat-value">{salesStats.totalItems}</div>
        </div>
        <div className="stat-item">
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value">{formatCurrency(salesStats.totalRevenue)}</div>
        </div>
      </div>

      <div className="filters-bar">
        <div className="search-bar">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search by product..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <Filter size={18} />
          <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
          </select>
        </div>
      </div>

      <div className="sales-table">
        <table>
          <thead>
            <tr>
              <th>Date & Time</th>
              <th>Product</th>
              <th>Quantity</th>
              <th>Price</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Customer</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredSales.map(sale => {
              const product = products.find(p => p.id === sale.product_id);
              return (
                <tr key={sale.id}>
                  <td>{format(new Date(sale.timestamp), 'MMM dd, yyyy HH:mm')}</td>
                  <td>{product?.name || 'Unknown'}</td>
                  <td>{sale.quantity_sold}</td>
                  <td>{formatCurrency(sale.sale_price)}</td>
                  <td>{formatCurrency(sale.sale_price * sale.quantity_sold)}</td>
                  <td>
                    <span className="payment-badge">{sale.payment_method}</span>
                  </td>
                  <td>{sale.customer_info || '-'}</td>
                  <td>
                    <button className="btn-text" onClick={() => handleReturn(sale.id)}>
                      Return
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filteredSales.length === 0 && (
          <div className="empty-state">No sales found</div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>New Sale</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Product *</label>
                <select
                  required
                  value={formData.product_id}
                  onChange={(e) => handleProductSelect(e.target.value)}
                >
                  <option value="">Select a product</option>
                  {products.filter(p => p.quantity > 0).map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Stock: {p.quantity})
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label>Quantity *</label>
                <input
                  type="number"
                  required
                  min="1"
                  max={products.find(p => p.id === formData.product_id)?.quantity || 1}
                  value={formData.quantity_sold}
                  onChange={(e) => setFormData({ ...formData, quantity_sold: parseInt(e.target.value) })}
                />
              </div>
              
              <div className="form-group">
                <label>Sale Price *</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.sale_price}
                  onChange={(e) => setFormData({ ...formData, sale_price: parseFloat(e.target.value) })}
                />
              </div>
              
              <div className="form-group">
                <label>Payment Method *</label>
                <select
                  value={formData.payment_method}
                  onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                >
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="upi">UPI</option>
                  <option value="other">Other</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Customer Info</label>
                <input
                  type="text"
                  placeholder="Optional"
                  value={formData.customer_info}
                  onChange={(e) => setFormData({ ...formData, customer_info: e.target.value })}
                />
              </div>
              
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={resetForm}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Complete Sale
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesManagement;
