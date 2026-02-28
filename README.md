# StockWise - Smart Inventory Management

A comprehensive inventory management and e-commerce solution with AI-powered insights for shopkeepers.

## Features

### 📦 Stock Management
- Add, edit, and delete products with detailed information
- Real-time inventory tracking
- Bulk import/export via CSV
- Stock adjustment logs
- Low stock alerts with color coding

### 💰 Sales Management
- Quick sales entry with automatic stock deduction
- Invoice generation
- Sales history with advanced filtering
- Daily/weekly/monthly reports
- Return/refund handling with stock restoration

### 🤖 AI-Powered Analytics
- Intelligent low stock alerts with reorder suggestions
- Best-selling products identification
- Slow-moving inventory detection
- Sales trend analysis
- Demand forecasting
- Profitability analysis
- Smart reorder recommendations

### 🛍️ Customer Catalogue
- Beautiful, responsive product gallery
- Category-based filtering
- Product search functionality
- Detailed product views
- Share product functionality
- Mobile-optimized for in-store browsing

### 📊 Dashboard & Reporting
- Real-time key metrics
- Visual charts and graphs
- Sales trends visualization
- Top products analysis
- Export capabilities

## Tech Stack

- **Frontend**: React 18
- **UI Components**: Custom components with modern design
- **Charts**: Recharts
- **Icons**: Lucide React
- **Storage**: LocalStorage API
- **AI**: Claude API (Anthropic)
- **Build Tool**: Vite

## Getting Started

### Prerequisites

- Node.js 16+ and npm/yarn
- Claude API key from [Anthropic Console](https://console.anthropic.com/)

### Installation

1. Clone or download this repository

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser to `http://localhost:5173`

### Configuration

1. Navigate to **Settings** in the app
2. Enter your Claude API key
3. Toggle between light/dark mode as preferred

## Usage Guide

### Adding Products

1. Go to **Stock Management**
2. Click **Add Product**
3. Fill in product details:
   - Name, category, quantity
   - Price and cost
   - Reorder level
   - Supplier information
   - Product image URL (optional)

### Recording Sales

1. Go to **Sales Management**
2. Click **New Sale**
3. Select product and quantity
4. Choose payment method
5. Add customer info (optional)
6. Complete the sale

### Generating AI Insights

1. Go to **AI Insights**
2. Click **Generate Insights**
3. Wait for AI analysis
4. Review recommendations and take action

### Viewing Catalogue

1. Go to **Catalogue**
2. Browse products by category
3. Search for specific items
4. Click products for detailed view
5. Share products with customers

### Importing/Exporting Data

**Export Products:**
- Go to Stock Management → Click Export
- CSV file will be downloaded

**Import Products:**
- Prepare CSV with columns: Name, Category, Quantity, Price, Cost, Reorder Level, Supplier
- Go to Stock Management → Click Import
- Select your CSV file

## Data Structure

### Products
```javascript
{
  id: string,
  name: string,
  category: string,
  quantity: number,
  price: number,
  cost: number,
  reorder_level: number,
  supplier: string,
  image_url: string,
  created_at: string,
  updated_at: string
}
```

### Sales
```javascript
{
  id: string,
  product_id: string,
  quantity_sold: number,
  sale_price: number,
  payment_method: string,
  customer_info: string,
  timestamp: string
}
```

## Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## License

MIT License - feel free to use this for your business!

## Support

For issues or questions, please check the documentation or contact support.

---

**StockWise** - Empowering shopkeepers with AI-driven insights 🚀
