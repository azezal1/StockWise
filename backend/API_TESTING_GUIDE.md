# StockWise API Testing Guide

Complete guide for testing the StockWise backend API.

## Setup for Testing

### 1. Start the Backend Server

```bash
cd backend
npm install
npm run dev
```

Server should be running on `http://localhost:5000`

### 2. Testing Tools

- **Postman** (Recommended)
- **Thunder Client** (VS Code Extension)
- **cURL** (Command line)
- **REST Client** (VS Code Extension)

## Testing Workflow

### Step 1: Register a User

```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123",
  "shopName": "Test Shop"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": { ... },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "..."
  }
}
```

**Save the token** - you'll need it for all subsequent requests!

### Step 2: Login

```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123"
}
```

### Step 3: Get Current User

```bash
GET http://localhost:5000/api/auth/me
Authorization: Bearer YOUR_TOKEN_HERE
```

### Step 4: Create a Product

```bash
POST http://localhost:5000/api/products
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "name": "Test Product",
  "category": "Electronics",
  "quantity": 100,
  "price": 49.99,
  "cost": 25.00,
  "reorderLevel": 20,
  "supplier": "Test Supplier",
  "sku": "TEST-001"
}
```

### Step 5: Get All Products

```bash
GET http://localhost:5000/api/products
Authorization: Bearer YOUR_TOKEN_HERE
```

### Step 6: Create a Sale

```bash
POST http://localhost:5000/api/sales
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "productId": "PRODUCT_ID_FROM_STEP_4",
  "quantitySold": 5,
  "salePrice": 49.99,
  "paymentMethod": "cash",
  "customerName": "John Doe"
}
```

### Step 7: Get Dashboard Analytics

```bash
GET http://localhost:5000/api/analytics/dashboard
Authorization: Bearer YOUR_TOKEN_HERE
```

## Complete Test Scenarios

### Scenario 1: Product Management

1. **Create Product**
```bash
POST /api/products
{
  "name": "Laptop",
  "category": "Electronics",
  "quantity": 10,
  "price": 999.99,
  "cost": 600.00,
  "reorderLevel": 5
}
```

2. **Get All Products**
```bash
GET /api/products?page=1&limit=10
```

3. **Search Products**
```bash
GET /api/products?search=laptop
```

4. **Get Low Stock Products**
```bash
GET /api/products/low-stock
```

5. **Update Product**
```bash
PUT /api/products/:id
{
  "quantity": 15,
  "price": 899.99
}
```

6. **Delete Product**
```bash
DELETE /api/products/:id
```

### Scenario 2: Sales Flow

1. **Create Sale**
```bash
POST /api/sales
{
  "productId": "...",
  "quantitySold": 2,
  "salePrice": 999.99,
  "paymentMethod": "card"
}
```

2. **Get Sales History**
```bash
GET /api/sales?page=1&limit=20
```

3. **Filter Sales by Date**
```bash
GET /api/sales?startDate=2025-01-01&endDate=2025-12-31
```

4. **Get Sales Statistics**
```bash
GET /api/sales/stats?period=today
```

5. **Process Return**
```bash
POST /api/sales/return/:saleId
```

### Scenario 3: Analytics

1. **Dashboard Data**
```bash
GET /api/analytics/dashboard
```

2. **Sales Trends**
```bash
GET /api/analytics/sales-trends?period=week
```

3. **Top Products**
```bash
GET /api/analytics/top-products?limit=10&days=30
```

4. **Profit Analysis**
```bash
GET /api/analytics/profit-analysis?days=30
```

### Scenario 4: Reports

1. **Sales Report**
```bash
GET /api/reports/sales?startDate=2025-01-01&endDate=2025-12-31
```

2. **Inventory Report**
```bash
GET /api/reports/inventory
```

3. **Profit/Loss Statement**
```bash
GET /api/reports/profit-loss?startDate=2025-01-01
```

## Testing with cURL

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123",
    "shopName": "Test Shop"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Get Products (with auth)
```bash
curl -X GET http://localhost:5000/api/products \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Create Product
```bash
curl -X POST http://localhost:5000/api/products \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Product",
    "category": "Electronics",
    "quantity": 50,
    "price": 29.99,
    "cost": 15.00,
    "reorderLevel": 10
  }'
```

## Testing File Upload

### Upload Product Image

```bash
curl -X POST http://localhost:5000/api/products/:id/image \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "image=@/path/to/image.jpg"
```

Or using Postman:
1. Select POST method
2. URL: `http://localhost:5000/api/products/:id/image`
3. Headers: `Authorization: Bearer YOUR_TOKEN`
4. Body: Select "form-data"
5. Key: "image" (type: File)
6. Value: Select image file

## Testing CSV Import

```bash
curl -X POST http://localhost:5000/api/products/bulk-import \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "file=@/path/to/products.csv"
```

CSV Format:
```csv
name,category,quantity,price,cost,reorderLevel,supplier,sku
Product 1,Electronics,50,29.99,15.00,10,Supplier A,SKU001
Product 2,Furniture,30,199.99,100.00,5,Supplier B,SKU002
```

## Expected Responses

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description"
}
```

### Paginated Response
```json
{
  "success": true,
  "count": 20,
  "total": 150,
  "page": 1,
  "pages": 8,
  "data": [ ... ]
}
```

## Common Test Cases

### Authentication Tests

✅ Register with valid data
✅ Register with duplicate email (should fail)
✅ Login with correct credentials
✅ Login with wrong password (should fail)
✅ Access protected route without token (should fail)
✅ Access protected route with invalid token (should fail)
✅ Refresh access token

### Product Tests

✅ Create product with all fields
✅ Create product with minimum required fields
✅ Create product with invalid data (should fail)
✅ Get all products with pagination
✅ Search products by name
✅ Filter products by category
✅ Get low stock products
✅ Update product quantity
✅ Delete product (soft delete)
✅ Upload product image

### Sales Tests

✅ Create sale with sufficient stock
✅ Create sale with insufficient stock (should fail)
✅ Verify stock deduction after sale
✅ Get sales with date filters
✅ Process return and verify stock restoration
✅ Cancel sale and verify stock restoration
✅ Get sales statistics

### Analytics Tests

✅ Get dashboard data
✅ Get sales trends for different periods
✅ Get top products
✅ Get slow-moving inventory
✅ Get profit analysis
✅ Get inventory value by category

## Performance Testing

### Load Testing with Apache Bench

```bash
# Test login endpoint
ab -n 100 -c 10 -p login.json -T application/json \
  http://localhost:5000/api/auth/login

# Test get products endpoint
ab -n 1000 -c 50 -H "Authorization: Bearer TOKEN" \
  http://localhost:5000/api/products
```

### Expected Performance

- Authentication: < 200ms
- Product queries: < 100ms
- Sales creation: < 150ms
- Analytics: < 300ms
- Reports: < 500ms

## Debugging Tips

### Check Server Logs

The server logs all requests in development mode. Look for:
- Request method and URL
- Response status code
- Error messages

### Common Issues

**401 Unauthorized**
- Token missing or invalid
- Token expired
- User not found

**400 Bad Request**
- Invalid input data
- Validation errors
- Missing required fields

**404 Not Found**
- Resource doesn't exist
- Wrong ID
- Wrong URL

**500 Server Error**
- Database connection issue
- Unhandled exception
- Check server logs

### MongoDB Connection

```bash
# Check if MongoDB is running
mongosh

# Or check connection in code
# Look for "MongoDB connected successfully" in logs
```

## Automated Testing Script

Create a test script `test-api.sh`:

```bash
#!/bin/bash

BASE_URL="http://localhost:5000/api"

# Register
echo "Testing registration..."
REGISTER_RESPONSE=$(curl -s -X POST $BASE_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@test.com","password":"test123","shopName":"Test"}')

TOKEN=$(echo $REGISTER_RESPONSE | jq -r '.data.token')

echo "Token: $TOKEN"

# Create Product
echo "Creating product..."
curl -X POST $BASE_URL/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","category":"Test","quantity":10,"price":10,"cost":5,"reorderLevel":2}'

# Get Products
echo "Getting products..."
curl -X GET $BASE_URL/products \
  -H "Authorization: Bearer $TOKEN"

echo "Tests completed!"
```

## Postman Collection

Import this collection into Postman:

1. Create new collection "StockWise API"
2. Add environment variables:
   - `base_url`: `http://localhost:5000/api`
   - `token`: (will be set automatically)
3. Add requests for each endpoint
4. Use `{{base_url}}` and `{{token}}` variables

## Next Steps

1. Test all endpoints systematically
2. Verify data persistence in MongoDB
3. Test error scenarios
4. Test with large datasets
5. Test concurrent requests
6. Integrate with frontend

---

Happy Testing! 🧪
