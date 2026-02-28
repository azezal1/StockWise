import React, { useState, useEffect } from 'react';
import { 
  Moon, Sun, Save, User, Store, Mail, Phone, MapPin, 
  Bell, Shield, Database, Info, Check, AlertCircle 
} from 'lucide-react';
import './Settings.css';

const Settings = ({ settings, setSettings }) => {
  const [user, setUser] = useState(null);
  const [profileData, setProfileData] = useState({
    username: '',
    email: '',
    shopName: '',
    phone: '',
    address: ''
  });
  const [notifications, setNotifications] = useState({
    lowStock: true,
    newSales: true,
    dailyReport: false
  });
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    // Load user data from localStorage
    const savedUser = localStorage.getItem('stockwise_user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      setProfileData({
        username: userData.username || '',
        email: userData.email || '',
        shopName: userData.shopName || '',
        phone: userData.phone || '',
        address: userData.address || ''
      });
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = settings.theme === 'light' ? 'dark' : 'light';
    setSettings({ ...settings, theme: newTheme });
  };

  const handleProfileChange = (field, value) => {
    setProfileData({ ...profileData, [field]: value });
  };

  const handleSaveProfile = () => {
    // Update user in localStorage
    const updatedUser = { ...user, ...profileData };
    localStorage.setItem('stockwise_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
    
    // Show success message
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleNotificationToggle = (key) => {
    setNotifications({ ...notifications, [key]: !notifications[key] });
  };

  return (
    <div className="settings">
      <div className="settings-header">
        <h1 className="page-title">Settings</h1>
        <p className="settings-subtitle">Manage your account and preferences</p>
      </div>

      {saveSuccess && (
        <div className="success-banner">
          <Check size={20} />
          <span>Settings saved successfully!</span>
        </div>
      )}

      <div className="settings-grid">
        {/* Profile Section */}
        <div className="settings-section">
          <div className="section-header">
            <div className="section-icon">
              <User size={24} />
            </div>
            <div>
              <h2>Profile Information</h2>
              <p>Update your personal and business details</p>
            </div>
          </div>
          
          <div className="settings-content">
            <div className="form-group-settings">
              <label>
                <User size={18} />
                Username
              </label>
              <input
                type="text"
                value={profileData.username}
                onChange={(e) => handleProfileChange('username', e.target.value)}
                placeholder="Your username"
              />
            </div>

            <div className="form-group-settings">
              <label>
                <Mail size={18} />
                Email Address
              </label>
              <input
                type="email"
                value={profileData.email}
                onChange={(e) => handleProfileChange('email', e.target.value)}
                placeholder="your@email.com"
              />
            </div>

            <div className="form-group-settings">
              <label>
                <Store size={18} />
                Shop Name
              </label>
              <input
                type="text"
                value={profileData.shopName}
                onChange={(e) => handleProfileChange('shopName', e.target.value)}
                placeholder="Your shop name"
              />
            </div>

            <div className="form-group-settings">
              <label>
                <Phone size={18} />
                Phone Number
              </label>
              <input
                type="tel"
                value={profileData.phone}
                onChange={(e) => handleProfileChange('phone', e.target.value)}
                placeholder="+91 98765 43210"
              />
            </div>

            <div className="form-group-settings">
              <label>
                <MapPin size={18} />
                Address
              </label>
              <textarea
                value={profileData.address}
                onChange={(e) => handleProfileChange('address', e.target.value)}
                placeholder="Your business address"
                rows="3"
              />
            </div>

            <button className="btn btn-primary" onClick={handleSaveProfile}>
              <Save size={18} />
              Save Profile
            </button>
          </div>
        </div>

        {/* Appearance Section */}
        <div className="settings-section">
          <div className="section-header">
            <div className="section-icon">
              <Sun size={24} />
            </div>
            <div>
              <h2>Appearance</h2>
              <p>Customize how StockWise looks</p>
            </div>
          </div>
          
          <div className="settings-content">
            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">Theme Mode</div>
                <div className="setting-description">
                  Choose between light and dark theme
                </div>
              </div>
              <button className="theme-toggle" onClick={toggleTheme}>
                {settings.theme === 'light' ? (
                  <>
                    <Moon size={20} />
                    <span>Dark Mode</span>
                  </>
                ) : (
                  <>
                    <Sun size={20} />
                    <span>Light Mode</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Notifications Section */}
        <div className="settings-section">
          <div className="section-header">
            <div className="section-icon">
              <Bell size={24} />
            </div>
            <div>
              <h2>Notifications</h2>
              <p>Manage your notification preferences</p>
            </div>
          </div>
          
          <div className="settings-content">
            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">Low Stock Alerts</div>
                <div className="setting-description">
                  Get notified when products are running low
                </div>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={notifications.lowStock}
                  onChange={() => handleNotificationToggle('lowStock')}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">New Sales</div>
                <div className="setting-description">
                  Receive notifications for new sales
                </div>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={notifications.newSales}
                  onChange={() => handleNotificationToggle('newSales')}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">Daily Reports</div>
                <div className="setting-description">
                  Get daily summary of your business
                </div>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={notifications.dailyReport}
                  onChange={() => handleNotificationToggle('dailyReport')}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>

        {/* Data & Privacy Section */}
        <div className="settings-section">
          <div className="section-header">
            <div className="section-icon">
              <Shield size={24} />
            </div>
            <div>
              <h2>Data & Privacy</h2>
              <p>Manage your data and privacy settings</p>
            </div>
          </div>
          
          <div className="settings-content">
            <div className="data-info-item">
              <Database size={20} />
              <div>
                <div className="data-label">Data Storage</div>
                <div className="data-value">Local Browser Storage</div>
              </div>
            </div>

            <div className="data-info-item">
              <Shield size={20} />
              <div>
                <div className="data-label">Privacy</div>
                <div className="data-value">Your data stays on your device</div>
              </div>
            </div>

            <div className="danger-zone">
              <AlertCircle size={20} />
              <div>
                <div className="danger-label">Danger Zone</div>
                <div className="danger-description">
                  Clear all data and reset the application
                </div>
              </div>
              <button className="btn-danger">Clear All Data</button>
            </div>
          </div>
        </div>

        {/* About Section */}
        <div className="settings-section">
          <div className="section-header">
            <div className="section-icon">
              <Info size={24} />
            </div>
            <div>
              <h2>About StockWise</h2>
              <p>Application information</p>
            </div>
          </div>
          
          <div className="settings-content">
            <div className="about-content">
              <p>
                <strong>StockWise</strong> is a comprehensive inventory management platform 
                designed to help shopkeepers manage their stock efficiently with AI-powered insights.
              </p>
              <div className="about-details">
                <div className="about-item">
                  <span className="about-label">Version</span>
                  <span className="about-value">1.0.0</span>
                </div>
                <div className="about-item">
                  <span className="about-label">Last Updated</span>
                  <span className="about-value">December 2025</span>
                </div>
                <div className="about-item">
                  <span className="about-label">License</span>
                  <span className="about-value">MIT</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
