# StockWise Deployment Guide

Deploy StockWise to various platforms for production use.

## Building for Production

First, build the optimized production bundle:

```bash
npm run build
```

This creates a `dist` folder with optimized static files.

## Deployment Options

### Option 1: Netlify (Recommended - Free)

1. Install Netlify CLI:
```bash
npm install -g netlify-cli
```

2. Deploy:
```bash
netlify deploy --prod --dir=dist
```

Or use drag-and-drop:
- Go to [netlify.com](https://netlify.com)
- Drag the `dist` folder to deploy

### Option 2: Vercel (Free)

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy:
```bash
vercel --prod
```

### Option 3: GitHub Pages (Free)

1. Install gh-pages:
```bash
npm install --save-dev gh-pages
```

2. Add to package.json:
```json
{
  "scripts": {
    "deploy": "npm run build && gh-pages -d dist"
  }
}
```

3. Deploy:
```bash
npm run deploy
```

### Option 4: Traditional Web Hosting

1. Build the project:
```bash
npm run build
```

2. Upload the contents of the `dist` folder to your web server via FTP/SFTP

3. Configure your web server to serve `index.html` for all routes

### Option 5: Docker

Create a `Dockerfile`:

```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Build and run:
```bash
docker build -t stockwise .
docker run -p 80:80 stockwise
```

## Environment Configuration

### Base URL Configuration

If deploying to a subdirectory, update `vite.config.js`:

```javascript
export default defineConfig({
  plugins: [react()],
  base: '/your-subdirectory/'
})
```

## Post-Deployment Checklist

- [ ] Test all features in production
- [ ] Verify AI insights work with API key
- [ ] Test on mobile devices
- [ ] Check CSV import/export functionality
- [ ] Verify data persistence (localStorage)
- [ ] Test dark/light mode toggle
- [ ] Ensure all images load correctly

## Performance Optimization

The production build includes:
- ✅ Code minification
- ✅ Tree shaking
- ✅ Asset optimization
- ✅ Lazy loading ready
- ✅ Gzip compression (server-dependent)

## Security Considerations

1. **API Keys**: Users enter their own Claude API keys (stored in localStorage)
2. **Data Privacy**: All data stored locally in browser
3. **HTTPS**: Always use HTTPS in production
4. **CSP Headers**: Consider adding Content Security Policy headers

## Monitoring

Consider adding:
- Google Analytics for usage tracking
- Sentry for error monitoring
- Performance monitoring tools

## Backup Strategy

Since data is stored in localStorage:
1. Encourage users to export data regularly
2. Consider adding cloud backup feature in future
3. Provide clear export/import instructions

## Custom Domain

Most platforms support custom domains:
- Netlify: Settings → Domain Management
- Vercel: Settings → Domains
- GitHub Pages: Repository Settings → Pages

## SSL/HTTPS

All recommended platforms provide free SSL certificates automatically.

## Scaling Considerations

StockWise is a client-side application:
- No server costs
- Scales infinitely (static hosting)
- No database management needed
- CDN distribution available on most platforms

---

Need help? Check the main README.md or platform-specific documentation.
