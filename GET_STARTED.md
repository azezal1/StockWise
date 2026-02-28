# 🚀 Get Started with StockWise

Welcome to StockWise! This guide will get you up and running in just a few minutes.

## ⚡ Super Quick Start (Windows)

### Option 1: Automated Installation
1. Double-click `install.bat` to install dependencies
2. Double-click `start.bat` to start the app
3. Open your browser to `http://localhost:5173`

### Option 2: Manual Installation
```bash
npm install
npm run dev
```

## 📋 Prerequisites

Before you begin, make sure you have:
- ✅ **Node.js 16+** installed ([Download here](https://nodejs.org/))
- ✅ A modern web browser (Chrome, Firefox, Safari, or Edge)
- ✅ Internet connection (for AI features)

### Check Node.js Installation
```bash
node --version
```
Should show v16.0.0 or higher.

## 🎯 First Steps

### 1. Install Dependencies (First Time Only)
```bash
npm install
```
This downloads all required packages. Takes 1-2 minutes.

### 2. Start the Application
```bash
npm run dev
```
The app will start at `http://localhost:5173`

### 3. Load Sample Data
1. Click **Stock Management** in the navigation
2. Click **Import** button
3. Select `sample-data.csv` from the project folder
4. You now have 10 sample products!

### 4. Configure AI (Optional)
1. Get a free API key from [console.anthropic.com](https://console.anthropic.com/)
2. Click **Settings** in StockWise
3. Enter your API key
4. Click **Save API Key**

## 🎓 Your First Tasks

### Add Your First Product
1. Go to **Stock Management**
2. Click **Add Product**
3. Fill in the details:
   ```
   Name: Coffee Beans Premium
   Category: Food & Beverage
   Quantity: 50
   Price: 24.99
   Cost: 12.00
   Reorder Level: 10
   Supplier: Coffee Importers Inc
   ```
4. Click **Add Product**

### Record Your First Sale
1. Go to **Sales Management**
2. Click **New Sale**
3. Select a product
4. Enter quantity (e.g., 2)
5. Choose payment method
6. Click **Complete Sale**
7. Watch the stock automatically decrease!

### Generate AI Insights
1. Make sure you have products and sales
2. Go to **AI Insights**
3. Click **Generate Insights**
4. Review the recommendations

### Browse the Catalogue
1. Go to **Catalogue**
2. See your products in a beautiful gallery
3. Click any product for details
4. Try the category filters

## 📱 Using StockWise

### Navigation
- **Dashboard**: Overview of your business
- **Stock**: Manage your inventory
- **Sales**: Record and view sales
- **AI Insights**: Get intelligent recommendations
- **Catalogue**: Customer-facing product gallery
- **Settings**: Configure the app

### Key Features

#### Stock Management
- ➕ Add new products
- ✏️ Edit existing products
- 🗑️ Delete products
- 📥 Import from CSV
- 📤 Export to CSV
- 🔍 Search products

#### Sales Management
- 💰 Quick sales entry
- 📊 Sales history
- 🔄 Process returns
- 📈 View reports
- 💳 Multiple payment methods

#### AI Analytics
- 🤖 Smart recommendations
- 📉 Low stock alerts
- 🏆 Best sellers
- 🐌 Slow-moving items
- 📊 Trend analysis
- 🔮 Demand forecasting

#### Catalogue
- 🖼️ Beautiful product gallery
- 🔍 Search and filter
- 📱 Mobile-friendly
- 🔗 Share products

## 💡 Pro Tips

### For Best Results
1. **Set Realistic Reorder Levels**: Helps AI provide better recommendations
2. **Record All Sales**: More data = better insights
3. **Use Product Images**: Makes catalogue more appealing
4. **Export Regularly**: Backup your data weekly
5. **Check AI Insights**: Review recommendations weekly

### Keyboard Shortcuts
- `Esc`: Close any modal/popup
- `Ctrl/Cmd + R`: Refresh data

### Mobile Usage
- Use tablets for in-store catalogue browsing
- Use phones for quick stock checks
- All features work on mobile!

## 🎨 Customization

### Theme
- Toggle between Light and Dark mode in **Settings**
- Your preference is saved automatically

### Data Management
- Export your data regularly as backup
- Import data from CSV files
- All data stored locally in your browser

## 📊 Sample Workflow

### Daily Operations
1. **Morning**: Check Dashboard for overview
2. **Throughout Day**: Record sales as they happen
3. **Evening**: Review sales reports
4. **Weekly**: Generate AI insights
5. **Monthly**: Export data for records

### Inventory Management
1. Add new products when they arrive
2. Update quantities as needed
3. Monitor low stock alerts
4. Use AI recommendations for reordering
5. Export inventory for accounting

## 🆘 Need Help?

### Quick Troubleshooting
- **App won't start**: Check Node.js is installed
- **Data disappeared**: Don't use private/incognito mode
- **AI not working**: Check API key in Settings
- **Import failed**: Check CSV format matches sample

### Documentation
- 📖 [README.md](README.md) - Complete documentation
- ⚡ [QUICKSTART.md](QUICKSTART.md) - Quick start guide
- 🎯 [FEATURES.md](FEATURES.md) - All features explained
- 🔧 [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - Fix common issues
- 🚀 [DEPLOYMENT.md](DEPLOYMENT.md) - Deploy to production

### Getting Support
1. Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
2. Review [DOCUMENTATION_INDEX.md](DOCUMENTATION_INDEX.md)
3. Check browser console (F12) for errors

## 🎯 Next Steps

### After Getting Started
1. ✅ Import sample data or add your products
2. ✅ Record some sales
3. ✅ Configure AI for insights
4. ✅ Customize theme to your preference
5. ✅ Export data as backup

### Going Further
- Read [FEATURES.md](FEATURES.md) for all capabilities
- Learn about [DEPLOYMENT.md](DEPLOYMENT.md) for production use
- Explore [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) for technical details

## 🌟 Key Benefits

### Why StockWise?
- ✅ **No Backend Required**: Fully client-side
- ✅ **AI-Powered**: Intelligent business insights
- ✅ **Privacy-First**: Your data stays on your device
- ✅ **Mobile-Friendly**: Works on all devices
- ✅ **Easy to Use**: Intuitive interface
- ✅ **Free to Use**: No subscription fees
- ✅ **Offline Capable**: Works without internet (except AI)

## 📞 Quick Reference

### Common Commands
```bash
npm install          # Install dependencies (first time)
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
```

### Important Files
- `sample-data.csv` - Sample products to import
- `README.md` - Main documentation
- `QUICKSTART.md` - Quick start guide
- `package.json` - Project configuration

### URLs
- Development: `http://localhost:5173`
- Claude API: `https://console.anthropic.com/`
- Documentation: All `.md` files in project root

## ✅ Success Checklist

- [ ] Node.js installed
- [ ] Dependencies installed (`npm install`)
- [ ] App running (`npm run dev`)
- [ ] Sample data imported
- [ ] First product added
- [ ] First sale recorded
- [ ] AI configured (optional)
- [ ] Theme customized
- [ ] Data exported as backup

## 🎉 You're Ready!

Congratulations! You're now ready to use StockWise for your inventory management needs.

### Remember:
- 💾 Export data regularly
- 🤖 Use AI insights weekly
- 📱 Access from any device
- 🔒 Your data is private and local

---

**Happy selling with StockWise!** 🚀

For detailed information, see [DOCUMENTATION_INDEX.md](DOCUMENTATION_INDEX.md)
