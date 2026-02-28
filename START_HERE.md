# 🚀 StockWise - Quick Start Guide

## ✅ Status: READY TO USE!

Both frontend and backend are installed, configured, and running!

## 🎯 Current Status

### ✅ Backend (API Server)
- **Status**: Running ✅
- **URL**: http://localhost:5000
- **Health Check**: http://localhost:5000/health
- **MongoDB**: Connected ✅
- **Environment**: Development

### ✅ Frontend (React App)
- **Status**: Running ✅
- **URL**: http://localhost:5173
- **Environment**: Development
- **API Connection**: Configured ✅

## 🌐 Access the Application

**Open your browser and go to:**
```
http://localhost:5173
```

## 📝 First Time Setup

### Step 1: Register an Account
1. Open http://localhost:5173
2. You'll see the StockWise interface
3. Since there's no auth yet, you can start using it immediately!

### Step 2: Add Sample Data
1. Go to **Stock Management**
2. Click **Import** button
3. Select `sample-data.csv` from the project root
4. 10 sample products will be imported

### Step 3: Explore Features
- **Dashboard**: View metrics and charts
- **Stock Management**: Add, edit, delete products
- **Sales Management**: Record sales
- **AI Insights**: Generate AI-powered analytics (requires Claude API key)
- **Catalogue**: Browse products
- **Settings**: Configure theme and API key

## 🔧 Managing the Servers

### Check Server Status
Both servers are running in the background!

### Stop Servers
If you need to stop the servers, close the terminal or press `Ctrl+C` in each terminal window.

### Restart Servers

**Backend:**
```bash
cd backend
npm run dev
```

**Frontend:**
```bash
npm run dev
```

## 🔑 Backend API Integration (Optional)

The frontend currently uses localStorage. To enable full backend integration:

1. **The API is ready** at http://localhost:5000/api
2. **Test the API**:
   ```bash
   # Register a user
   curl -X POST http://localhost:5000/api/auth/register \
     -H "Content-Type: application/json" \
     -d "{\"username\":\"admin\",\"email\":\"admin@test.com\",\"password\":\"admin123\",\"shopName\":\"My Shop\"}"
   ```

3. **Update frontend** to use backend (see FRONTEND_BACKEND_INTEGRATION.md)

## 📊 Available API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login
- GET `/api/auth/me` - Get current user

### Products
- GET `/api/products` - Get all products
- POST `/api/products` - Create product
- PUT `/api/products/:id` - Update product
- DELETE `/api/products/:id` - Delete product

### Sales
- GET `/api/sales` - Get all sales
- POST `/api/sales` - Create sale
- GET `/api/sales/stats` - Sales statistics

### Analytics
- GET `/api/analytics/dashboard` - Dashboard data
- GET `/api/analytics/sales-trends` - Sales trends
- GET `/api/analytics/top-products` - Best sellers

[See complete API documentation in backend/README.md]

## 🎨 Features Available Now

### ✅ Working Features
- ✅ Stock Management (CRUD operations)
- ✅ Sales Management
- ✅ Dashboard with charts
- ✅ Product Catalogue
- ✅ Dark/Light theme
- ✅ CSV Import/Export
- ✅ Search and filters
- ✅ Mobile responsive

### 🔄 Backend Integration (Optional)
- Multi-user support
- Persistent database storage
- Advanced analytics
- User authentication
- Role-based access

## 🐛 Troubleshooting

### Frontend Not Loading?
1. Check if running: http://localhost:5173
2. Restart: `npm run dev`
3. Clear browser cache

### Backend Not Responding?
1. Check if running: http://localhost:5000/health
2. Check MongoDB: `mongod --version`
3. Restart: `cd backend && npm run dev`

### MongoDB Issues?
```bash
# Check if MongoDB is running
mongod --version

# Start MongoDB (if not running)
mongod

# Or use MongoDB Atlas (cloud)
# Update MONGODB_URI in backend/.env
```

## 📚 Documentation

- **README.md** - Main documentation
- **QUICKSTART.md** - Quick start guide
- **FEATURES.md** - Complete feature list
- **backend/README.md** - API documentation
- **FRONTEND_BACKEND_INTEGRATION.md** - Integration guide

## 🎯 Next Steps

1. ✅ **Explore the app** - Try all features
2. ✅ **Add products** - Import sample data or add manually
3. ✅ **Record sales** - Test the sales flow
4. ✅ **View analytics** - Check dashboard and reports
5. 🔄 **Enable backend** - Follow integration guide (optional)
6. 🚀 **Deploy** - See DEPLOYMENT.md for production

## 💡 Tips

- **Sample Data**: Use `sample-data.csv` to quickly populate products
- **Dark Mode**: Toggle in Settings
- **AI Insights**: Add Claude API key in Settings for AI features
- **Export Data**: Regularly export your data as backup
- **Mobile**: Works great on tablets and phones

## 🎉 You're All Set!

**StockWise is ready to use!**

Open http://localhost:5173 and start managing your inventory! 🚀

---

## Quick Commands

```bash
# Start Backend
cd backend
npm run dev

# Start Frontend (in new terminal)
npm run dev

# Test Backend
curl http://localhost:5000/health

# Stop Servers
Ctrl+C in each terminal
```

---

**Need Help?**
- Check TROUBLESHOOTING.md
- Review DOCUMENTATION_INDEX.md
- See backend/API_TESTING_GUIDE.md

**Happy Selling!** 🏪
