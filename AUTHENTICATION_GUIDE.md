# Authentication System - StockWise

## Overview
StockWise now includes a complete authentication system with beautiful login and signup pages!

---

## Features

### 🔐 **Login Page**
- Email and password authentication
- Password visibility toggle
- "Remember me" checkbox
- Forgot password link
- Smooth animations and transitions
- Responsive design

### 📝 **Signup Page**
- Complete registration form with:
  - Username
  - Email address
  - Shop name
  - Phone number (optional)
  - Address (optional)
  - Password with confirmation
- Password strength validation
- Terms of service checkbox
- Real-time form validation
- Beautiful gradient background

### 👤 **User Menu**
- User avatar with gradient background
- Display username and shop name
- Dropdown menu with user info
- Logout functionality
- Persistent login (localStorage)

---

## User Flow

### First Time User
```
1. App loads → Shows Login page
2. Click "Sign up" → Shows Signup page
3. Fill registration form → Submit
4. Automatically logged in → Dashboard
5. User data saved to localStorage
```

### Returning User
```
1. App loads → Checks localStorage
2. User found → Auto-login
3. Dashboard displayed immediately
```

### Logout
```
1. Click user avatar → Dropdown opens
2. Click "Logout" → Confirmation
3. Redirected to Login page
4. localStorage cleared
```

---

## Components

### 1. **Login.jsx**
```jsx
<Login 
  onLogin={handleLogin}
  onSwitchToSignup={() => setShowSignup(true)}
/>
```

**Props:**
- `onLogin(userData)` - Called when login succeeds
- `onSwitchToSignup()` - Switch to signup page

**Features:**
- Email validation
- Password visibility toggle
- Loading state
- Error handling
- Remember me option

---

### 2. **Signup.jsx**
```jsx
<Signup 
  onSignup={handleSignup}
  onSwitchToLogin={() => setShowSignup(false)}
/>
```

**Props:**
- `onSignup(userData)` - Called when signup succeeds
- `onSwitchToLogin()` - Switch to login page

**Features:**
- Multi-field form with validation
- Password confirmation
- Terms acceptance
- Loading state
- Error handling
- Responsive grid layout

---

### 3. **Updated Header**
```jsx
<Header 
  currentView={currentView}
  setCurrentView={setCurrentView}
  theme={settings.theme}
  user={user}
  onLogout={handleLogout}
/>
```

**New Props:**
- `user` - Current user object
- `onLogout()` - Logout handler

**Features:**
- User avatar display
- Username and shop name
- Dropdown menu
- Logout button

---

## Styling

### Auth.css
Beautiful authentication pages with:
- Gradient backgrounds
- Animated shapes
- Smooth transitions
- Glass-morphism effects
- Responsive design
- Dark/Light theme support

### Key CSS Classes
- `.auth-container` - Main container
- `.auth-card` - Form card
- `.auth-logo` - Logo with gradient
- `.input-with-icon` - Input fields with icons
- `.auth-submit-btn` - Submit button
- `.auth-error` - Error message display

---

## Data Structure

### User Object
```javascript
{
  username: "johndoe",
  email: "john@example.com",
  shopName: "John's Electronics",
  phone: "+91 98765 43210",
  address: "Mumbai, Maharashtra"
}
```

### Storage
```javascript
// Save user
localStorage.setItem('stockwise_user', JSON.stringify(userData));

// Get user
const user = JSON.parse(localStorage.getItem('stockwise_user'));

// Remove user (logout)
localStorage.removeItem('stockwise_user');
```

---

## Security Features

### Current Implementation (Demo)
- ✅ Form validation
- ✅ Password confirmation
- ✅ Minimum password length (6 chars)
- ✅ Email format validation
- ✅ Required field validation
- ✅ Persistent sessions

### Production Recommendations
- 🔒 Connect to backend API
- 🔒 JWT token authentication
- 🔒 Password hashing (bcrypt)
- 🔒 HTTPS only
- 🔒 Rate limiting
- 🔒 CSRF protection
- 🔒 Session timeout
- 🔒 Two-factor authentication

---

## Integration with Backend

### Login API Call
```javascript
const handleLogin = async (formData) => {
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: formData.email,
        password: formData.password
      })
    });
    
    const data = await response.json();
    
    if (data.success) {
      localStorage.setItem('authToken', data.token);
      onLogin(data.user);
    }
  } catch (error) {
    setError(error.message);
  }
};
```

### Signup API Call
```javascript
const handleSignup = async (formData) => {
  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    
    const data = await response.json();
    
    if (data.success) {
      localStorage.setItem('authToken', data.token);
      onSignup(data.user);
    }
  } catch (error) {
    setError(error.message);
  }
};
```

---

## Customization

### Change Colors
Edit `Auth.css`:
```css
.auth-container {
  background: linear-gradient(135deg, #your-color 0%, #your-color-2 100%);
}

.auth-logo {
  background: linear-gradient(135deg, #your-color 0%, #your-color-2 100%);
}
```

### Add Social Login
Add buttons in Login/Signup components:
```jsx
<div className="social-login">
  <button className="social-btn google">
    <GoogleIcon /> Continue with Google
  </button>
  <button className="social-btn facebook">
    <FacebookIcon /> Continue with Facebook
  </button>
</div>
```

### Add Password Reset
Create `ForgotPassword.jsx` component and add routing.

---

## Responsive Design

### Desktop (> 768px)
- Full-width form cards
- Side-by-side fields in signup
- Large animated background shapes

### Tablet (768px)
- Adjusted card width
- Stacked form fields
- Medium background shapes

### Mobile (< 480px)
- Full-width cards
- Single column layout
- Smaller inputs and buttons
- Optimized touch targets

---

## Accessibility

### Features
- ✅ Semantic HTML
- ✅ ARIA labels
- ✅ Keyboard navigation
- ✅ Focus indicators
- ✅ Screen reader support
- ✅ High contrast support
- ✅ Error announcements

### Best Practices
- All inputs have labels
- Error messages are descriptive
- Buttons have clear text
- Form validation is clear
- Loading states are indicated

---

## Testing

### Manual Testing Checklist
- [ ] Login with valid credentials
- [ ] Login with invalid credentials
- [ ] Signup with all fields
- [ ] Signup with required fields only
- [ ] Password mismatch validation
- [ ] Email format validation
- [ ] Remember me functionality
- [ ] Logout functionality
- [ ] Auto-login on page refresh
- [ ] Responsive design on mobile
- [ ] Dark/Light theme switching

---

## Troubleshooting

### Issue: User not staying logged in
**Solution:** Check localStorage is enabled in browser

### Issue: Form not submitting
**Solution:** Check all required fields are filled

### Issue: Styles not loading
**Solution:** Ensure Auth.css is imported

### Issue: User menu not showing
**Solution:** Verify user object is passed to Header

---

## Future Enhancements

- [ ] Email verification
- [ ] Password reset via email
- [ ] Social login (Google, Facebook)
- [ ] Two-factor authentication
- [ ] Profile picture upload
- [ ] Account settings page
- [ ] Session management
- [ ] Activity log
- [ ] Multi-user support
- [ ] Role-based access control

---

## Demo Credentials

For testing purposes, the current implementation accepts any valid email/password combination.

**Example:**
- Email: `demo@stockwise.com`
- Password: `demo123`

---

**Created:** December 4, 2025
**Status:** ✅ Fully Functional
**Version:** 1.0.0
