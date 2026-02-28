import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Upload, Download, Search, Image as ImageIcon, X } from 'lucide-react';
import { formatCurrency } from '../utils/currency';
import './StockManagement.css';

const StockManagement = ({ products, setProducts, adjustments, setAdjustments }) => {
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [imagePreviews, setImagePreviews] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    quantity: 0,
    price: 0,
    cost: 0,
    reorder_level: 0,
    supplier: '',
    image_url: '',
    images: []
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (editingProduct) {
      const updated = products.map(p => 
        p.id === editingProduct.id 
          ? { ...formData, id: p.id, updated_at: new Date().toISOString() }
          : p
      );
      setProducts(updated);
      
      if (formData.quantity !== editingProduct.quantity) {
        const adjustment = {
          id: Date.now().toString(),
          product_id: editingProduct.id,
          quantity_change: formData.quantity - editingProduct.quantity,
          reason: 'Manual adjustment',
          timestamp: new Date().toISOString()
        };
        setAdjustments([...adjustments, adjustment]);
      }
    } else {
      const newProduct = {
        ...formData,
        id: Date.now().toString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      setProducts([...products, newProduct]);
    }
    
    resetForm();
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    
    if (imagePreviews.length + files.length > 3) {
      alert('Maximum 3 images allowed');
      return;
    }
    
    files.forEach(file => {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select image files only');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        return;
      }
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        const newImage = reader.result;
        setImagePreviews(prev => [...prev, newImage]);
        setFormData(prev => ({
          ...prev,
          images: [...(prev.images || []), newImage],
          image_url: prev.image_url || newImage // Keep first image as primary
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    const newPreviews = imagePreviews.filter((_, i) => i !== index);
    setImagePreviews(newPreviews);
    
    const newImages = (formData.images || []).filter((_, i) => i !== index);
    setFormData({
      ...formData,
      images: newImages,
      image_url: newImages[0] || ''
    });
  };

  const addImageUrl = () => {
    const url = prompt('Enter image URL:');
    if (url && url.trim()) {
      if (imagePreviews.length >= 3) {
        alert('Maximum 3 images allowed');
        return;
      }
      setImagePreviews(prev => [...prev, url]);
      setFormData(prev => ({
        ...prev,
        images: [...(prev.images || []), url],
        image_url: prev.image_url || url
      }));
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: '',
      quantity: 0,
      price: 0,
      cost: 0,
      reorder_level: 0,
      supplier: '',
      image_url: '',
      images: []
    });
    setImagePreviews([]);
    setEditingProduct(null);
    setShowModal(false);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData(product);
    const images = product.images || (product.image_url ? [product.image_url] : []);
    setImagePreviews(images);
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this product?')) {
      setProducts(products.filter(p => p.id !== id));
    }
  };

  const handleExport = () => {
    const csv = [
      ['Name', 'Category', 'Quantity', 'Price', 'Cost', 'Reorder Level', 'Supplier'],
      ...products.map(p => [p.name, p.category, p.quantity, p.price, p.cost, p.reorder_level, p.supplier])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stockwise-export-${Date.now()}.csv`;
    a.click();
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const lines = text.split('\n').slice(1);
      const imported = lines.filter(line => line.trim()).map(line => {
        const [name, category, quantity, price, cost, reorder_level, supplier] = line.split(',');
        return {
          id: Date.now().toString() + Math.random(),
          name: name?.trim() || '',
          category: category?.trim() || '',
          quantity: parseInt(quantity) || 0,
          price: parseFloat(price) || 0,
          cost: parseFloat(cost) || 0,
          reorder_level: parseInt(reorder_level) || 0,
          supplier: supplier?.trim() || '',
          image_url: '',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
      });
      setProducts([...products, ...imported]);
    };
    reader.readAsText(file);
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStockStatus = (product) => {
    if (product.quantity === 0) return 'out-of-stock';
    if (product.quantity <= product.reorder_level) return 'low-stock';
    return 'in-stock';
  };

  return (
    <div className="stock-management">
      <div className="page-header">
        <h1 className="page-title">Stock Management</h1>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={handleExport}>
            <Download size={18} />
            Export
          </button>
          <label className="btn btn-secondary">
            <Upload size={18} />
            Import
            <input type="file" accept=".csv" onChange={handleImport} style={{ display: 'none' }} />
          </label>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={18} />
            Add Product
          </button>
        </div>
      </div>

      <div className="search-bar">
        <Search size={20} />
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="products-table">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Supplier</th>
              <th>Quantity</th>
              <th>Price</th>
              <th>Cost</th>
              <th>Reorder Level</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map(product => (
              <tr key={product.id}>
                <td>
                  <div className="product-cell">
                    {product.image_url && (
                      <img src={product.image_url} alt={product.name} className="product-thumb" />
                    )}
                    <span>{product.name}</span>
                  </div>
                </td>
                <td>{product.category}</td>
                <td>
                  <span className="supplier-name">{product.supplier || '-'}</span>
                </td>
                <td>{product.quantity}</td>
                <td>{formatCurrency(product.price)}</td>
                <td>{formatCurrency(product.cost)}</td>
                <td>{product.reorder_level}</td>
                <td>
                  <span className={`status-badge ${getStockStatus(product)}`}>
                    {getStockStatus(product).replace('-', ' ')}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button className="btn-icon" onClick={() => handleEdit(product)}>
                      <Edit2 size={16} />
                    </button>
                    <button className="btn-icon" onClick={() => handleDelete(product.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredProducts.length === 0 && (
          <div className="empty-state">No products found</div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Product Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Category *</label>
                  <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Quantity *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) })}
                  />
                </div>
                <div className="form-group">
                  <label>Price *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                  />
                </div>
                <div className="form-group">
                  <label>Cost *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.cost}
                    onChange={(e) => setFormData({ ...formData, cost: parseFloat(e.target.value) })}
                  />
                </div>
                <div className="form-group">
                  <label>Reorder Level *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.reorder_level}
                    onChange={(e) => setFormData({ ...formData, reorder_level: parseInt(e.target.value) })}
                  />
                </div>
                <div className="form-group">
                  <label>Supplier</label>
                  <input
                    type="text"
                    value={formData.supplier}
                    onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                  />
                </div>
              </div>
              
              <div className="form-group-full">
                <label>Product Images (up to 3)</label>
                <div className="image-upload-section">
                  <div className="image-previews-grid">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="image-preview-container">
                        <img src={preview} alt={`Preview ${index + 1}`} className="image-preview" />
                        <button type="button" className="remove-image-btn" onClick={() => removeImage(index)}>
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                  {imagePreviews.length < 3 && (
                    <div className="image-upload-options">
                      <div className="upload-option">
                        <label className="upload-btn">
                          <ImageIcon size={20} />
                          <span>Upload Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleImageUpload}
                            style={{ display: 'none' }}
                          />
                        </label>
                        <span className="upload-hint">JPG, PNG, GIF (max 5MB each)</span>
                      </div>
                      <div className="upload-divider">OR</div>
                      <div className="upload-option">
                        <button type="button" className="btn btn-secondary" onClick={addImageUrl}>
                          Add Image URL
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={resetForm}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingProduct ? 'Update' : 'Add'} Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockManagement;
