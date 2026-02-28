import React, { useState, useMemo } from 'react';
import { Search, Filter, Share2, ShoppingBag, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatCurrency } from '../utils/currency';
import './Catalogue.css';

const Catalogue = ({ products }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const categories = useMemo(() => {
    const cats = new Set(products.map(p => p.category));
    return ['all', ...Array.from(cats)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           p.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
      return matchesSearch && matchesCategory && p.quantity > 0;
    });
  }, [products, searchTerm, selectedCategory]);

  const shareProduct = (product) => {
    const text = `Check out ${product.name} - ${formatCurrency(product.price)}`;
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: text,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(text);
      alert('Product info copied to clipboard!');
    }
  };

  const getProductImages = (product) => {
    if (product.images && product.images.length > 0) {
      return product.images;
    }
    if (product.image_url) {
      return [product.image_url];
    }
    return [];
  };

  const handleProductClick = (product) => {
    setSelectedProduct(product);
    setCurrentImageIndex(0);
  };

  const handlePrevImage = (e) => {
    e.stopPropagation();
    const images = getProductImages(selectedProduct);
    setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = (e) => {
    e.stopPropagation();
    const images = getProductImages(selectedProduct);
    setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="catalogue">
      <div className="catalogue-header">
        <div className="header-content-cat">
          <h1 className="page-title">Product Catalogue</h1>
          <p className="catalogue-subtitle">Browse our available products</p>
        </div>
      </div>

      <div className="catalogue-filters">
        <div className="search-bar">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="category-filters">
          {categories.map(cat => (
            <button
              key={cat}
              className={`category-btn ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat === 'all' ? 'All Products' : cat}
            </button>
          ))}
        </div>
      </div>

      <div className="products-grid">
        {filteredProducts.map(product => {
          const images = getProductImages(product);
          return (
            <div key={product.id} className="product-card" onClick={() => handleProductClick(product)}>
              <div className="product-image">
                {images.length > 0 ? (
                  <>
                    <img src={images[0]} alt={product.name} />
                    {images.length > 1 && (
                      <span className="image-count-badge">{images.length} photos</span>
                    )}
                  </>
                ) : (
                  <div className="placeholder-image">
                    <ShoppingBag size={48} />
                  </div>
                )}
                {product.quantity <= product.reorder_level && (
                  <span className="stock-badge-cat low">Low Stock</span>
                )}
              </div>
            <div className="product-info">
              <h3 className="product-name">{product.name}</h3>
              <p className="product-category">{product.category}</p>
              {product.supplier && (
                <p className="product-supplier">Supplier: {product.supplier}</p>
              )}
              <div className="product-footer">
                <span className="product-price">{formatCurrency(product.price)}</span>
                <span className="product-stock">{product.quantity} in stock</span>
              </div>
            </div>
            </div>
          );
        })}
      </div>

      {filteredProducts.length === 0 && (
        <div className="empty-state">
          <ShoppingBag size={64} color="var(--text-secondary)" />
          <h3>No products found</h3>
          <p>Try adjusting your search or filters</p>
        </div>
      )}

      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="product-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-image-gallery">
              {(() => {
                const images = getProductImages(selectedProduct);
                return images.length > 0 ? (
                  <>
                    <div className="main-image-container">
                      <img src={images[currentImageIndex]} alt={selectedProduct.name} className="main-image" />
                      {images.length > 1 && (
                        <>
                          <button className="gallery-nav prev" onClick={handlePrevImage}>
                            <ChevronLeft size={24} />
                          </button>
                          <button className="gallery-nav next" onClick={handleNextImage}>
                            <ChevronRight size={24} />
                          </button>
                          <div className="image-indicator">
                            {currentImageIndex + 1} / {images.length}
                          </div>
                        </>
                      )}
                    </div>
                    {images.length > 1 && (
                      <div className="thumbnail-gallery">
                        {images.map((img, idx) => (
                          <img
                            key={idx}
                            src={img}
                            alt={`${selectedProduct.name} ${idx + 1}`}
                            className={`thumbnail ${idx === currentImageIndex ? 'active' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setCurrentImageIndex(idx);
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="placeholder-image-large">
                    <ShoppingBag size={80} />
                  </div>
                );
              })()}
            </div>
            <div className="modal-content">
              <h2>{selectedProduct.name}</h2>
              <p className="modal-category">{selectedProduct.category}</p>
              
              <div className="modal-price-section">
                <span className="modal-price">{formatCurrency(selectedProduct.price)}</span>
                <span className={`availability ${selectedProduct.quantity > selectedProduct.reorder_level ? 'in-stock' : 'low-stock'}`}>
                  {selectedProduct.quantity > selectedProduct.reorder_level ? 'In Stock' : 'Low Stock'}
                </span>
              </div>

              <div className="product-details">
                <div className="detail-row">
                  <span className="detail-label">Available Quantity:</span>
                  <span className="detail-value">{selectedProduct.quantity} units</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Category:</span>
                  <span className="detail-value">{selectedProduct.category}</span>
                </div>
                {selectedProduct.supplier && (
                  <div className="detail-row">
                    <span className="detail-label">Supplier:</span>
                    <span className="detail-value">{selectedProduct.supplier}</span>
                  </div>
                )}
              </div>

              <div className="modal-actions">
                <button className="btn btn-secondary" onClick={() => shareProduct(selectedProduct)}>
                  <Share2 size={18} />
                  Share
                </button>
                <button className="btn btn-primary" onClick={() => setSelectedProduct(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Catalogue;
