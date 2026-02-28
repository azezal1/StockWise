# StockWise Troubleshooting Guide

Common issues and solutions.

## Installation Issues

### Problem: `npm install` fails
**Solutions:**
- Ensure Node.js 16+ is installed: `node --version`
- Clear npm cache: `npm cache clean --force`
- Delete `node_modules` and `package-lock.json`, then retry
- Try using `npm install --legacy-peer-deps`

### Problem: Port 5173 already in use
**Solutions:**
- Kill the process using the port
- Or specify a different port: `npm run dev -- --port 3000`

## AI Features

### Problem: "API key not configured" error
**Solutions:**
1. Go to Settings
2. Enter your Claude API key from [console.anthropic.com](https://console.anthropic.com/)
3. Click "Save API Key"
4. Return to AI Insights and try again

### Problem: AI insights generation fails
**Solutions:**
- Verify your API key is correct
- Check you have internet connection
- Ensure you have products and sales data
- Check API key has sufficient credits
- Try again in a few moments (rate limiting)

### Problem: AI returns generic responses
**Solutions:**
- Add more products (at least 5-10)
- Record more sales (at least 10-20)
- Ensure products have realistic data
- Wait a few days to accumulate sales history

## Data Issues

### Problem: Data disappeared after closing browser
**Solutions:**
- Check if browser is in private/incognito mode (data won't persist)
- Verify localStorage is enabled in browser settings
- Export data regularly as backup
- Don't clear browser data/cookies

### Problem: Can't import CSV file
**Solutions:**
- Ensure CSV format matches: Name, Category, Quantity, Price, Cost, Reorder Level, Supplier
- Check file encoding is UTF-8
- Remove any special characters
- Use the sample-data.csv as reference
- Ensure no empty rows

### Problem: Export doesn't download
**Solutions:**
- Check browser's download settings
- Allow pop-ups for the site
- Try a different browser
- Check disk space

## Sales Issues

### Problem: Can't complete sale - "Insufficient stock"
**Solutions:**
- Check product's current quantity
- Update stock levels in Stock Management
- Reduce sale quantity
- Verify correct product is selected

### Problem: Stock not updating after sale
**Solutions:**
- Refresh the page
- Check browser console for errors
- Verify sale was completed successfully
- Check Stock Management for updated quantity

### Problem: Can't process return
**Solutions:**
- Ensure sale exists in history
- Check you're clicking the correct sale
- Refresh the page and try again

## Display Issues

### Problem: Charts not showing
**Solutions:**
- Ensure you have sales data
- Check date filters aren't too restrictive
- Refresh the page
- Clear browser cache
- Try a different browser

### Problem: Images not loading in catalogue
**Solutions:**
- Verify image URLs are correct and accessible
- Check image URLs use HTTPS
- Ensure images are publicly accessible
- Try different image hosting service
- Use direct image links, not webpage links

### Problem: Dark mode not working
**Solutions:**
- Click the theme toggle in Settings
- Refresh the page
- Clear browser cache
- Check browser supports CSS custom properties

## Performance Issues

### Problem: App is slow with many products
**Solutions:**
- Export and archive old data
- Keep active products under 1000
- Use search/filters instead of scrolling
- Clear browser cache
- Close other browser tabs

### Problem: Search is laggy
**Solutions:**
- Reduce number of products
- Use more specific search terms
- Clear browser cache
- Update to latest browser version

## Mobile Issues

### Problem: Layout broken on mobile
**Solutions:**
- Rotate device to portrait mode
- Zoom out if zoomed in
- Update mobile browser
- Clear mobile browser cache
- Try different mobile browser

### Problem: Can't click buttons on mobile
**Solutions:**
- Ensure you're not zoomed in
- Try tapping more precisely
- Disable any browser extensions
- Update mobile browser

## Browser Compatibility

### Problem: Features not working in older browsers
**Solutions:**
- Update to latest browser version
- Use modern browsers: Chrome, Firefox, Safari, Edge
- Avoid Internet Explorer
- Enable JavaScript

### Problem: LocalStorage not working
**Solutions:**
- Check browser privacy settings
- Disable "Block third-party cookies"
- Exit private/incognito mode
- Enable localStorage in browser settings

## Build/Deployment Issues

### Problem: `npm run build` fails
**Solutions:**
- Run `npm install` first
- Check for syntax errors: `npm run dev`
- Clear node_modules and reinstall
- Check Node.js version compatibility

### Problem: Built app shows blank page
**Solutions:**
- Check browser console for errors
- Verify base URL in vite.config.js
- Ensure all files copied from dist folder
- Check server configuration for SPA routing

### Problem: Routes not working after deployment
**Solutions:**
- Configure server for SPA (single-page app)
- All routes should serve index.html
- Check .htaccess or server config
- Use hash routing if needed

## Data Recovery

### Problem: Lost all data
**Prevention:**
- Export data regularly (weekly recommended)
- Keep CSV backups
- Don't clear browser data
- Avoid private browsing for regular use

**Recovery:**
- Check if you have CSV exports
- Import from backup CSV
- Check browser backup/sync features
- Unfortunately, localStorage data can't be recovered if cleared

## Getting Help

### Before Asking for Help
1. Check this troubleshooting guide
2. Review the README.md
3. Check browser console for errors (F12)
4. Try in a different browser
5. Clear cache and try again

### Reporting Issues
Include:
- Browser name and version
- Operating system
- Steps to reproduce
- Error messages (if any)
- Screenshots (if applicable)

### Browser Console
To check for errors:
1. Press F12 (or Cmd+Option+I on Mac)
2. Click "Console" tab
3. Look for red error messages
4. Copy error text when reporting issues

## Common Error Messages

### "Failed to fetch"
- Check internet connection
- Verify API endpoint is accessible
- Check CORS settings if self-hosting

### "Quota exceeded"
- LocalStorage is full (rare, ~5-10MB limit)
- Export and clear old data
- Use CSV for archival

### "Invalid JSON"
- Data corruption in localStorage
- Clear site data and start fresh
- Import from CSV backup

## Best Practices to Avoid Issues

1. **Regular Backups**: Export data weekly
2. **Use Modern Browsers**: Keep browsers updated
3. **Stable Internet**: For AI features
4. **Realistic Data**: For better AI insights
5. **Regular Exports**: Before major changes
6. **Test Imports**: With small CSV first
7. **Monitor Storage**: Don't exceed browser limits
8. **Update Regularly**: Keep StockWise updated

## Still Having Issues?

If problems persist:
1. Try the app in a fresh browser profile
2. Check if issue occurs in incognito mode
3. Test on a different device
4. Review all documentation
5. Check for updates to StockWise

---

Most issues can be resolved by refreshing the page or clearing cache! 🔧
