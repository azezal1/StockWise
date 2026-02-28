import React, { useState } from 'react';
import { Brain, TrendingUp, AlertCircle, Package, Loader, MessageCircle } from 'lucide-react';
import { getAIInsights } from '../utils/ai';
import { formatCurrency } from '../utils/currency';
import AIChat from './AIChat';
import './Analytics.css';

const Analytics = ({ products, sales, apiKey }) => {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('insights'); // 'insights' or 'chat'
  const [chatMinimized, setChatMinimized] = useState(false);

  const generateInsights = async () => {
    if (!apiKey) {
      setError('Please configure your Claude API key in Settings');
      return;
    }

    if (products.length === 0) {
      setError('No products available for analysis');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await getAIInsights(apiKey, products, sales);
      setInsights(result);
    } catch (err) {
      setError(err.message || 'Failed to generate insights');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="analytics">
      <div className="page-header">
        <div>
          <h1 className="page-title">AI-Powered Analytics</h1>
          <p className="page-subtitle">Get intelligent insights and recommendations for your inventory</p>
        </div>
        <div className="header-actions">
          <div className="tab-buttons">
            <button 
              className={`tab-btn ${activeTab === 'insights' ? 'active' : ''}`}
              onClick={() => setActiveTab('insights')}
            >
              <Brain size={18} />
              Insights
            </button>
            <button 
              className={`tab-btn ${activeTab === 'chat' ? 'active' : ''}`}
              onClick={() => setActiveTab('chat')}
            >
              <MessageCircle size={18} />
              Chat Assistant
            </button>
          </div>
          {activeTab === 'insights' && (
            <button 
              className="btn btn-primary" 
              onClick={generateInsights}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader size={18} className="spinner" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Brain size={18} />
                  Generate Insights
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {activeTab === 'chat' ? (
        <AIChat 
          products={products}
          sales={sales}
          apiKey={apiKey}
          isMinimized={chatMinimized}
          onToggleMinimize={() => setChatMinimized(!chatMinimized)}
        />
      ) : (
        <>
          {error && (
            <div className="alert alert-error">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          {!insights && !loading && !error && (
            <div className="empty-insights">
              <Brain size={64} color="var(--text-secondary)" />
              <h3>No insights generated yet</h3>
              <p>Click "Generate Insights" to analyze your inventory and sales data with AI</p>
            </div>
          )}

          {insights && (
        <div className="insights-container">
          {insights.summary && (
            <div className="insight-card summary-card">
              <div className="card-header">
                <Brain size={24} />
                <h2>Executive Summary</h2>
              </div>
              <p className="summary-text">{insights.summary}</p>
            </div>
          )}

          {insights.lowStockAlerts && insights.lowStockAlerts.length > 0 && (
            <div className="insight-card">
              <div className="card-header">
                <AlertCircle size={24} color="#f57c00" />
                <h2>Low Stock Alerts</h2>
              </div>
              <div className="alerts-list">
                {insights.lowStockAlerts.map((alert, idx) => (
                  <div key={idx} className="alert-item">
                    <div className="alert-header">
                      <strong>{alert.productName}</strong>
                      <span className="stock-badge critical">
                        Stock: {alert.currentStock}
                      </span>
                    </div>
                    <div className="alert-recommendation">
                      <span className="recommend-label">Recommended Order:</span>
                      <span className="recommend-value">{alert.recommendedOrder} units</span>
                    </div>
                    <p className="alert-reasoning">{alert.reasoning}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {insights.bestSellers && insights.bestSellers.length > 0 && (
            <div className="insight-card">
              <div className="card-header">
                <TrendingUp size={24} color="#388e3c" />
                <h2>Best Sellers</h2>
              </div>
              <div className="best-sellers-list">
                {insights.bestSellers.map((item, idx) => (
                  <div key={idx} className="seller-item">
                    <div className="seller-rank">{idx + 1}</div>
                    <div className="seller-info">
                      <div className="seller-name">{item.productName}</div>
                      <div className="seller-stats">
                        <span>{item.totalSold} units sold</span>
                        <span className="revenue">{formatCurrency(item.revenue || 0)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {insights.slowMoving && insights.slowMoving.length > 0 && (
            <div className="insight-card">
              <div className="card-header">
                <Package size={24} color="#d32f2f" />
                <h2>Slow-Moving Inventory</h2>
              </div>
              <div className="slow-moving-list">
                {insights.slowMoving.map((item, idx) => (
                  <div key={idx} className="slow-item">
                    <div className="slow-header">
                      <strong>{item.productName}</strong>
                      <span className="days-badge">{item.daysInStock} days</span>
                    </div>
                    <p className="slow-recommendation">{item.recommendation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {insights.trends && (
            <div className="insight-card">
              <div className="card-header">
                <TrendingUp size={24} color="#1976d2" />
                <h2>Sales Trends</h2>
              </div>
              <p className="trend-summary">{insights.trends.summary}</p>
              {insights.trends.patterns && insights.trends.patterns.length > 0 && (
                <ul className="patterns-list">
                  {insights.trends.patterns.map((pattern, idx) => (
                    <li key={idx}>{pattern}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {insights.forecast && (
            <div className="insight-card">
              <div className="card-header">
                <Brain size={24} color="#7b1fa2" />
                <h2>Demand Forecast</h2>
              </div>
              <div className="forecast-grid">
                <div className="forecast-item">
                  <div className="forecast-label">Next Week</div>
                  <div className="forecast-value">{insights.forecast.nextWeek}</div>
                </div>
                <div className="forecast-item">
                  <div className="forecast-label">Next Month</div>
                  <div className="forecast-value">{insights.forecast.nextMonth}</div>
                </div>
              </div>
            </div>
          )}

          {insights.recommendations && insights.recommendations.length > 0 && (
            <div className="insight-card">
              <div className="card-header">
                <Brain size={24} color="#0d6efd" />
                <h2>Actionable Recommendations</h2>
              </div>
              <ul className="recommendations-list">
                {insights.recommendations.map((rec, idx) => (
                  <li key={idx}>{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
        </>
      )}
    </div>
  );
};

export default Analytics;
