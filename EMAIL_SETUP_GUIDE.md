# Email Service Setup Guide

## ✅ What's Already Done

1. ✅ **Backend email service** - Fully implemented
2. ✅ **Set password page** - Just created in frontend
3. ✅ **Email templates** - Beautiful HTML emails ready
4. ✅ **Token generation** - Secure password reset tokens

## 🔧 What You Need to Configure

### Backend Environment Variables

Add these to your **Backend/.env** file:

```env
# Email Configuration (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=noreply@yourcompany.com

# Frontend URL (for password reset links)
FRONTEND_URL=http://localhost:3000
```

---

## 📧 Email Provider Options

### Option 1: Gmail (Recommended for Testing)

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other (Custom name)"
   - Name it "Expense Manager"
   - Copy the 16-character password

3. **Add to .env**:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-gmail@gmail.com
SMTP_PASS=your-16-char-app-password
EMAIL_FROM=your-gmail@gmail.com
FRONTEND_URL=http://localhost:3000
```

### Option 2: Mailtrap (Testing Only)

Perfect for development - catches all emails without sending them to real users.

1. Sign up at: https://mailtrap.io
2. Get credentials from your inbox
3. **Add to .env**:
```env
SMTP_HOST=smtp.mailtrap.io
SMTP_PORT=2525
SMTP_USER=your-mailtrap-username
SMTP_PASS=your-mailtrap-password
EMAIL_FROM=noreply@expensemanager.com
FRONTEND_URL=http://localhost:3000
```

### Option 3: SendGrid (Production)

1. Sign up at: https://sendgrid.com
2. Create an API key
3. **Add to .env**:
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key
EMAIL_FROM=noreply@yourcompany.com
FRONTEND_URL=https://your-production-url.com
```

---

## 🧪 How to Test

### 1. Restart Backend Server

After adding environment variables:

```bash
cd Backend
npm run dev
```

### 2. Create a New User

1. Login as admin
2. Go to User Management tab
3. Click "Add User"
4. Fill in:
   - Name: Test User
   - Email: your-test-email@gmail.com
   - Role: EMPLOYEE or MANAGER
5. Click "Add User"

### 3. Check Email

- **Gmail**: Check your inbox
- **Mailtrap**: Check your Mailtrap inbox
- **Backend logs**: Look for: `✅ Set password email sent to: ...`

### 4. Set Password

1. Click the button in the email (or copy the link)
2. You'll be redirected to: `http://localhost:3000/set-password?token=...`
3. Enter a new password (min 6 characters)
4. Click "Set Password"
5. You'll be automatically logged in and redirected to the appropriate dashboard

---

## 🔍 Troubleshooting

### Email not sending?

**Check backend logs for errors:**

```
❌ Error sending set password email: ...
```

**Common issues:**

1. **Gmail "Less secure app access"**
   - Solution: Use App Password (not your regular password)

2. **Wrong SMTP credentials**
   - Double-check SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS

3. **Port blocked by firewall**
   - Try port 465 instead of 587
   - Set `secure: true` in emailService.js

4. **Missing environment variables**
   - Make sure .env file exists in Backend folder
   - Restart backend after adding variables

### Link not working?

1. **Check FRONTEND_URL** in Backend/.env
   - Must match where your frontend is running
   - Default: `http://localhost:3000`

2. **Token expired**
   - Tokens don't expire currently (you can add expiration if needed)

3. **Route not found**
   - Make sure frontend is running
   - Check browser console for errors

---

## 📋 Complete Workflow

1. **Admin creates user** → Backend creates account with `passwordHash: null`
2. **Backend generates token** → Random secure token (64 chars)
3. **Backend sends email** → HTML email with "Set Your Password" button
4. **User clicks link** → Opens `/set-password?token=xxxxx`
5. **User enters password** → Submits form
6. **Backend validates** → Token is valid, password meets requirements
7. **Backend updates user** → Sets passwordHash, clears token
8. **Backend returns JWT** → User is authenticated
9. **Frontend redirects** → User goes to their dashboard (based on role)

---

## ✨ Email Templates Included

Your backend sends these professional emails automatically:

1. **Set Password Email** - When admin creates a user
2. **Welcome Email** - When user signs up
3. **Role Change Email** - When admin changes user role
4. **Manager Assignment Email** - When admin assigns a manager
5. **Forgot Password Email** - When user forgets password

All templates are mobile-responsive and professionally styled! 🎨

---

## 🚀 Next Steps

1. **Add environment variables** to Backend/.env
2. **Restart backend server**
3. **Test by creating a user**
4. **Check email inbox**
5. **Complete password setup**

Need help? Check the backend logs for detailed error messages!
