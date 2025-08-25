# Mercy Highway Admin Panel

## Overview

A secure, professional admin panel for managing Mercy Highway car service bookings, seat availability, and customer communications.

## Security Features

### Authentication System
- **Username**: `admin`
- **Password**: `info@mercyhighway.com`
- **Session-based authentication** - no persistent cookies
- **Auto-logout** on browser/tab close
- **No backdoor access** - cookie-based guard removed

### Security Enhancements
- Session storage for authentication state
- No persistent authentication tokens
- Requires login on every browser session
- Secure password field with toggle visibility
- Input validation and sanitization

## Features

### Dashboard
- Real-time booking statistics
- Seat availability overview
- Today's booking count
- Visual dashboard cards with hover effects

### Booking Management
- View all customer bookings
- Approve/cancel bookings with confirmation dialogs
- Delete bookings with permanent removal
- Real-time status updates
- Synchronization with main site data

### Seat Control
- Visual seat map interface
- Toggle seat status (Available → Booked → Blocked → Available)
- Persistent seat status storage
- Real-time availability updates

### Notifications & Mail
- Customer email notifications (mock implementation)
- Company mail interface with mailto fallback
- Form validation and success feedback

## Technical Implementation

### Files Structure
```
admin/
├── admin.html          # Main admin interface
├── admin.css           # Professional styling
├── admin.js           # Core functionality
├── test-auth.html      # Authentication test suite
└── README.md          # This documentation
```

### Key Technologies
- **HTML5** - Semantic structure
- **CSS3** - Modern, responsive design with CSS variables
- **JavaScript** - Dynamic functionality
- **Font Awesome** - Professional icons
- **Google Fonts** - Poppins font family

### Security Implementation

#### Authentication Flow
1. User visits `/admin/admin.html`
2. Login screen is displayed
3. Valid credentials required: `admin` / `info@mercyhighway.com`
4. Session storage set upon successful login
5. Admin panel displayed
6. Session cleared on logout or browser close

#### Session Management
```javascript
const LOGGED_IN_KEY = 'admin_logged_in';

// Check authentication on page load
if (sessionStorage.getItem(LOGGED_IN_KEY)) {
    showPanel();
} else {
    showLogin();
}

// Set session on login
sessionStorage.setItem(LOGGED_IN_KEY, '1');

// Clear session on logout
sessionStorage.removeItem(LOGGED_IN_KEY);

// Auto-clear on browser close
window.addEventListener('beforeunload', function() {
    sessionStorage.removeItem(LOGGED_IN_KEY);
});
```

## Usage Instructions

### Accessing the Admin Panel
1. Navigate to `https://your-domain.com/admin/admin.html`
2. Enter credentials:
   - Username: `admin`
   - Password: `info@mercyhighway.com`
3. Click "Login"

### Managing Bookings
1. Go to "Bookings" section
2. View all customer bookings
3. Use action buttons:
   - **Approve**: Confirm booking and mark seat as booked
   - **Cancel**: Cancel booking and free the seat
   - **Delete**: Permanently remove booking

### Managing Seats
1. Go to "Seat Control" section
2. Click on any seat to cycle through statuses:
   - Available → Booked → Blocked → Available
3. Status changes are saved automatically

### Sending Notifications
1. Go to "Notifications & Mail" section
2. For customer notifications:
   - Enter customer email
   - Type message
   - Click "Send Email"
3. For company communications:
   - Enter subject and message
   - Click "Send to Company"

## Testing

### Authentication Test
Open `admin/test-auth.html` to verify:
- Direct access prevention
- Session storage functionality
- Credential validation

### Manual Testing
1. Verify login with correct credentials
2. Test logout functionality
3. Verify auto-logout on browser close
4. Test all admin features

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Security Best Practices

1. **Regular password changes** - Consider changing the admin password periodically
2. **Access logging** - Implement server-side logging for admin access
3. **HTTPS enforcement** - Always serve admin panel over HTTPS
4. **IP restrictions** - Consider implementing IP whitelisting
5. **2FA consideration** - For enhanced security, consider two-factor authentication

## Troubleshooting

### Common Issues
- **Login not working**: Verify credentials and check browser console for errors
- **Session not persisting**: Ensure cookies are enabled
- **Styling issues**: Check if CSS files are loading properly

### Development Notes
- The admin panel uses client-side storage (localStorage) for demo purposes
- For production, consider integrating with a backend API
- Email functionality is currently mocked - integrate with a real email service for production

## Future Enhancements

- Backend API integration
- Real email service integration
- User activity logging
- Audit trail for changes
- Multi-admin support with role-based access
- Backup and restore functionality
- Reporting and analytics

## Support

For technical support or security concerns, contact the development team or refer to the main project documentation.
