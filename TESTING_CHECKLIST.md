# Authentication Testing Checklist

## Pre-Testing Setup

- [ ] Backend server running on `http://localhost:5000`
- [ ] Frontend server running on `http://localhost:5173`
- [ ] Database connected and migrations run
- [ ] `.env` file configured in Frontend

## Signup Tests

### Valid Signup
- [ ] Fill all required fields correctly
- [ ] Password and Confirm Password match
- [ ] Submit form successfully
- [ ] Receive JWT token
- [ ] User data stored in localStorage
- [ ] Redirected to appropriate dashboard
- [ ] Company created successfully

### Invalid Signup Tests
- [ ] Submit with empty fields → See validation error
- [ ] Submit with invalid email format → See error
- [ ] Submit with password < 6 characters → See error
- [ ] Submit with mismatched passwords → See error
- [ ] Submit with existing email → See "Email already exists" error

## Login Tests

### Valid Login
- [ ] Enter correct email and password
- [ ] Submit form successfully
- [ ] Receive JWT token
- [ ] User data stored in localStorage
- [ ] Redirected based on role:
  - [ ] Admin → `/admin/dashboard`
  - [ ] Manager → `/manager/dashboard`
  - [ ] Employee → `/employee/dashboard`

### Invalid Login Tests
- [ ] Submit with wrong password → See "Invalid credentials" error
- [ ] Submit with non-existent email → See "Invalid credentials" error
- [ ] Submit with empty fields → See validation error

## Token & Session Tests

### Token Persistence
- [ ] Log in successfully
- [ ] Refresh browser page
- [ ] User remains logged in
- [ ] Token still in localStorage
- [ ] User data still available

### Token Expiration
- [ ] Log in successfully
- [ ] Manually remove token from localStorage
- [ ] Make an API call (navigate to protected page)
- [ ] Get redirected to login page

### Logout
- [ ] Click logout button
- [ ] Token removed from localStorage
- [ ] User data cleared
- [ ] Redirected to login page
- [ ] Cannot access protected routes

## Protected Routes

- [ ] Try accessing `/admin/dashboard` without login → Redirect to login
- [ ] Try accessing `/manager/dashboard` without login → Redirect to login
- [ ] Try accessing `/employee/dashboard` without login → Redirect to login
- [ ] After login, can access appropriate dashboard

## UI/UX Tests

### Login Page
- [ ] All form fields render correctly
- [ ] Email icon visible
- [ ] Lock icon visible
- [ ] Password visibility toggle works
- [ ] "Sign In" button enabled/disabled correctly
- [ ] Loading state shows during submission
- [ ] Error messages display clearly
- [ ] "Create Account" link navigates to signup
- [ ] Demo buttons visible (if applicable)

### Signup Page
- [ ] All form fields render correctly
- [ ] Icons visible for Name, Email, Company
- [ ] Password visibility toggles work for both fields
- [ ] "Create Account" button enabled/disabled correctly
- [ ] Loading state shows during submission
- [ ] Success message displays before redirect
- [ ] Error messages display clearly
- [ ] "Sign in here" link navigates to login
- [ ] "Back to Login" button works

## API Integration Tests

### Request Headers
- [ ] Authorization header attached to protected endpoints
- [ ] Content-Type set to application/json
- [ ] Token format: `Bearer <token>`

### Response Handling
- [ ] 200/201 responses processed correctly
- [ ] 400 Bad Request errors shown to user
- [ ] 401 Unauthorized triggers logout
- [ ] 404 Not Found handled gracefully
- [ ] 500 Server Error handled with user message

## Browser Compatibility
- [ ] Chrome: All features work
- [ ] Firefox: All features work
- [ ] Edge: All features work
- [ ] Safari: All features work (if available)

## Mobile Responsiveness
- [ ] Login page responsive on mobile
- [ ] Signup page responsive on mobile
- [ ] All form fields accessible
- [ ] Buttons properly sized for touch

## Network Tests

### Slow Network
- [ ] Loading indicators show
- [ ] Form doesn't submit multiple times
- [ ] Timeout handled gracefully

### Network Failure
- [ ] Error message displayed
- [ ] User can retry
- [ ] Form data preserved

### CORS
- [ ] No CORS errors in console
- [ ] All API calls succeed

## Security Tests

- [ ] Passwords not visible in network tab
- [ ] Token not exposed in URL
- [ ] XSS protection in place
- [ ] SQL injection prevention (backend)
- [ ] Password stored as hash (backend)

## Console Checks

- [ ] No JavaScript errors
- [ ] No React warnings
- [ ] No network errors
- [ ] API calls logged correctly

---

## Test Results Summary

**Date Tested**: _____________

**Tested By**: _____________

**Pass Rate**: ___ / ___ tests passed

**Critical Issues Found**:
1. 
2. 
3. 

**Minor Issues Found**:
1. 
2. 
3. 

**Notes**:


---

**Status**: 
- [ ] All tests passed - Ready for production
- [ ] Minor issues found - Can proceed with caution
- [ ] Critical issues found - Requires fixes before deployment
