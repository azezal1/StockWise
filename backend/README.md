# StockWise Backend API

Production-ready Node.js backend API for StockWise inventory management system.

## Features

- ✅ JWT-based authentication with refresh tokens
- ✅ Role-based access control (owner/employee)
- ✅ Complete CRUD operations for products, sales, customers
- ✅ Automatic stock management
- ✅ Advanced analytics and reporting
- ✅ File upload for product images
- ✅ CSV import/export
- ✅ Rate limiting and security
- ✅ Comprehensive error handling
- ✅ MongoDB with Mongoose ODM

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Helmet, CORS, bcrypt, rate limiting
- **File Upload**: Multer
- **Validation**: express-validator
- **Logging**: Morgan

## Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Environment Setup

Create a `.env` file in the backend directory:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/stockwise
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:5173
```

### 3. Start MongoDB

Make sure MongoDB is running:

```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas (cloud)
# Update MONGODB_URI in .env with your Atlas connection string
```

### 4. Start Server

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

Server will start on `http://localhost:5000`

## API Documentation

### Base URL

```
http://localhost:5000/api
```

### Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## API Endpoints

### Authentication (`/api/auth`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/register` | Register new user | No |
| POST | `/login` | User login | No |
| POST | `/logout` | User logout | Yes |
| GET | `/me` | Get current user | Yes |
| PUT | `/profile` | Update profile | Yes |
| POST | `/forgot-password` | Request password reset | No |
| POST | `/reset-password` | Reset password | No |
| POST | `/refresh-token` | Refresh access token | No |

### Products (`/api/products`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get all products | Yes |
| GET | `/:id` | Get single product | Yes |
| POST | `/` | Create product | Yes |
| PUT | `/:id` | Update product | Yes |
| DELETE | `/:id` | Delete product (soft) | Yes |
| GET | `/low-stock` | Get low stock products | Yes |
| GET | `/stats` | Get product statistics | Yes |
| GET | `/export` | Export products to CSV | Yes |
| POST | `/bulk-import` | Import products from CSV | Yes |
| POST | `/:id/image` | Upload product image | Yes |

### Sales (`/api/sales`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get all sales | Yes |
| GET | `/:id` | Get single sale | Yes |
| POST | `/` | Create new sale | Yes |
| DELETE | `/:id` | Cancel sale | Yes |
| POST | `/return/:id` | Process return | Yes |
| GET | `/stats` | Get sales statistics | Yes |
| GET | `/recent` | Get recent sales | Yes |
| GET | `/daily-summary` | Get today's summary | Yes |

### Stock Adjustments (`/api/stock-adjustments`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get all adjustments | Yes |
| POST | `/` | Create adjustment | Yes |
| GET | `/product/:productId` | Get product adjustments | Yes |

### Categories (`/api/categories`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get all categories | Yes |
| POST | `/` | Create category | Yes |
| PUT | `/:id` | Update category | Yes |
| DELETE | `/:id` | Delete category | Yes |

### Customers (`/api/customers`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | Get all customers | Yes |
| GET | `/:id` | Get customer details | Yes |
| POST | `/` | Create customer | Yes |
| PUT | `/:id` | Update customer | Yes |
| DELETE | `/:id` | Delete customer | Yes |

### Analytics (`/api/analytics`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/dashboard` | Get dashboard data | Yes |
| GET | `/sales-trends` | Get sales trends | Yes |
| GET | `/top-products` | Get top products | Yes |
| GET | `/slow-moving` | Get slow-moving items | Yes |
| GET | `/profit-analysis` | Get profit analysis | Yes |
| GET | `/inventory-value` | Get inventory value | Yes |
| GET | `/sales-forecast` | Get sales forecast | Yes |

### Reports (`/api/reports`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/sales` | Get sales report | Yes |
| GET | `/inventory` | Get inventory report | Yes |
| GET | `/profit-loss` | Get P&L statement | Yes |

## Request/Response Examples

### Register User

**Request:**
```bash
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123",
  "shopName": "John's Store",
  "phone": "+1234567890",
  "address": "123 Main St"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "...",
      "username": "john_doe",
      "email": "john@example.com",
      "shopName": "John's Store"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Create Product

**Request:**
```bash
POST /api/products
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Wireless Mouse",
  "category": "Electronics",
  "quantity": 50,
  "price": 29.99,
  "cost": 15.00,
  "reorderLevel": 10,
  "supplier": "TechSupply Co",
  "sku": "WM-001"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "_id": "...",
    "name": "Wireless Mouse",
    "category": "Electronics",
    "quantity": 50,
    "price": 29.99,
    "cost": 15.00,
    "isActive": true,
    "createdAt": "2025-12-03T..."
  }
}
```

### Create Sale

**Request:**
```bash
POST /api/sales
Authorization: Bearer <token>
Content-Type: application/json

{
  "productId": "product_id_here",
  "quantitySold": 2,
  "salePrice": 29.99,
  "paymentMethod": "cash",
  "customerName": "Jane Smith",
  "customerPhone": "+1234567890"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Sale created successfully",
  "data": {
    "_id": "...",
    "invoiceNumber": "INV-20251203-1234",
    "productName": "Wireless Mouse",
    "quantitySold": 2,
    "totalAmount": 59.98,
    "profit": 29.98,
    "createdAt": "2025-12-03T..."
  }
}
```

## Query Parameters

### Products

```bash
GET /api/products?page=1&limit=20&search=mouse&category=Electronics&lowStock=true&sortBy=name&sortOrder=asc
```

### Sales

```bash
GET /api/sales?page=1&limit=20&startDate=2025-01-01&endDate=2025-12-31&paymentMethod=cash
```

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Error description"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Server Error

## File Upload

### Upload Product Image

```bash
POST /api/products/:id/image
Authorization: Bearer <token>
Content-Type: multipart/form-data

image: <file>
```

Supported formats: JPEG, JPG, PNG, GIF, WebP
Max file size: 5MB

## Security Features

- ✅ JWT authentication with refresh tokens
- ✅ Password hashing with bcrypt (10 rounds)
- ✅ Rate limiting (100 requests per 15 minutes)
- ✅ Strict auth rate limiting (5 attempts per 15 minutes)
- ✅ Helmet security headers
- ✅ CORS configuration
- ✅ Input validation and sanitization
- ✅ MongoDB injection prevention
- ✅ XSS protection

## Database Schema

### User
```javascript
{
  username: String (unique),
  email: String (unique),
  password: String (hashed),
  shopName: String,
  role: String (owner/employee),
  phone: String,
  address: String,
  isActive: Boolean,
  timestamps: true
}
```

### Product
```javascript
{
  userId: ObjectId (ref: User),
  name: String,
  category: String,
  quantity: Number,
  price: Number,
  cost: Number,
  reorderLevel: Number,
  supplier: String,
  imageUrl: String,
  description: String,
  sku: String,
  barcode: String,
  unit: String,
  isActive: Boolean,
  timestamps: true
}
```

### Sale
```javascript
{
  userId: ObjectId (ref: User),
  productId: ObjectId (ref: Product),
  productName: String,
  quantitySold: Number,
  salePrice: Number,
  costPrice: Number,
  totalAmount: Number,
  profit: Number,
  paymentMethod: String,
  customerName: String,
  customerPhone: String,
  customerId: ObjectId (ref: Customer),
  invoiceNumber: String (unique),
  notes: String,
  isReturned: Boolean,
  timestamps: true
}
```

## Development

### Project Structure

```
backend/
├── controllers/        # Request handlers
├── models/            # Mongoose models
├── routes/            # API routes
├── middleware/        # Custom middleware
├── uploads/           # Uploaded files
├── server.js          # Entry point
├── package.json       # Dependencies
└── .env              # Environment variables
```

### Adding New Features

1. Create model in `models/`
2. Create controller in `controllers/`
3. Create routes in `routes/`
4. Register routes in `server.js`

## Testing

Test the API using:
- Postman
- Thunder Client (VS Code)
- cURL
- Frontend application

## Deployment

### Environment Variables for Production

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/stockwise
JWT_SECRET=very_secure_random_string
FRONTEND_URL=https://your-frontend-domain.com
```

### Deployment Platforms

- **Heroku**: Easy deployment with MongoDB Atlas
- **DigitalOcean**: App Platform or Droplet
- **AWS**: EC2 or Elastic Beanstalk
- **Railway**: Simple deployment
- **Render**: Free tier available

### Production Checklist

- [ ] Set NODE_ENV to production
- [ ] Use strong JWT_SECRET
- [ ] Configure MongoDB Atlas
- [ ] Set up proper CORS
- [ ] Enable HTTPS
- [ ] Set up logging
- [ ] Configure rate limiting
- [ ] Set up monitoring
- [ ] Regular backups

## Troubleshooting

### MongoDB Connection Error

```bash
# Check MongoDB is running
mongod --version

# Or use MongoDB Atlas connection string
MONGODB_URI=mongodb+srv://...
```

### Port Already in Use

```bash
# Change port in .env
PORT=3000
```

### JWT Token Errors

- Ensure JWT_SECRET is set in .env
- Check token expiration
- Verify Authorization header format

## Support

For issues or questions:
1. Check this documentation
2. Review error messages
3. Check server logs
4. Verify environment variables

## License

MIT License

---

**StockWise Backend** - Built with ❤️ for shopkeepers
