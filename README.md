# 💼 Expense Management System
![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React Native](https://img.shields.io/badge/React%20Native-0.72.0-61dafb.svg)
![Node.js](https://img.shields.io/badge/Node.js-18.0%2B-green.svg)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15.0-336791.svg)
![Hosted on Railway](https://img.shields.io/badge/Hosted%20on-Railway-0B0D0E.svg)

---

# 🏷️ Project Info

- **Team Name:** Team Dotenv  
- **Team Members:** Nevil Sequeira, Harsh Jingar, Raj Patel, Shrey Shukla  
- **Problem Statement:** Expense Management System 
- **Reviewer Name:** Aman Patel |  | [@ampa-odoo](https://github.com/ampa-odoo) |
- **Video Presentation Link:** https://drive.google.com/drive/folders/1VM9op0e-axKvj3bfrkEVPRD0j4fmVBWN?usp=sharing

---

A role-based Expense Management Platform designed for companies to manage users, roles, expenses, and approval workflows.
It simplifies employee expense submission, approval sequences, and company-wide expense tracking.
---

# ✨ Features

- 🔐 ** Authentication – Secure signup/login with email & password
- 🌍 **Multi-Currency Support – Currency auto-set based on company’s country
- 👩‍💼 **Admin Panel – Create roles, manage users, configure approval rules
- 🧑‍💻 **Employee View – Submit, draft, and track expense requests
- 👨‍🏫 **Manager View – Approve/reject expenses with controlled workflow
- 🔄 **Approval Workflow – Flexible rule engine with sequences, required approvers, and percentage-based approvals
- 📊 **Dashboard – Overview of pending, approved, and draft expenses
---

# 📄 Intelligent Expense Submission

- Multi-currency Support: Submit expenses in any currency
- OCR Receipt Scanning: Automatically extract data from receipts
- Real-time Conversion: Convert to company currency using live rates
- Expense Tracking: View submission history and status

---

# 🔄 Advanced Approval Workflows
- Multi-level Approval: Sequential approval chains
- Conditional Rules: Percentage-based or specific approver rules
- Hybrid Flows: Combine multiple approval strategies
- Manager Assignment: Dynamic manager-employee relationships
---
# 📊 Comprehensive Dashboard
- Employee View: Submit and track expenses
- Manager View: Review and approve/reject requests
- Admin Panel: Full system control and configuration

# 🚀 Quick Start

## Prerequisites

- Node.js 18.0+
- PostgreSQL database
- Railway account (for deployment)

# Installation

## 1. Clone the repository

```bash
git clone https://github.com/Nevil1234/odoo-hackathon-expense-portal.git
cd odoo-hackathon-expense-portal
```

##  2. Install backend dependencies
```bash
cd Backend
npm install
```

## 3. Install frontend dependencies
```bash
cd ../Frontend
npm install
```

## 4. Set up environment variables

### Backend (.env)

#### (Create a .env file in the Backend folder with the following content)
```bash
DATABASE_URL="postgresql://username:password@localhost:5432/expense_db?schema=public"
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
PORT=5000

# Email Configuration (for password reset and notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
EMAIL_FROM=noreply@expensemanager.com

# Frontend URL (for password reset links)
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
#### (Create a .env file in the Frontend folder with the following content)
```bash
REACT_APP_API_URL=http://localhost:5000
REACT_APP_API_BASE_URL=http://localhost:5000/api
```

## 5. Initialize database (Prisma)
```bash
cd Backend

# Generate Prisma Client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# (Optional) Open Prisma Studio to view database
npx prisma studio
```

## 6. Start development servers

### Backend
```bash
cd Backend
npm run dev
# Server will start at http://localhost:5000
```

### Frontend
```bash
cd Frontend
npm start
# App will open at http://localhost:3000
```

## 7. Test the API (Optional)

The backend includes PowerShell test scripts:

```powershell
cd Backend

# Test authentication
.\test-auth.ps1

# Test admin user management
.\test-admin.ps1

# Test expenses
.\test-expenses.ps1

# Test approval rules
.\test-approval-rules.ps1

# Test complete workflow
.\test-approval-workflow.ps1
```

# 🏗️ Architecture

Here’s an overview of the project architecture:

![Architecture Diagram](https://github.com/shrey3108/news-frontend/blob/main/b.png)

---

# 🎨 UI Components

EcoFinds features a clean, modern interface with sustainability at its core:

- **Color Palette:** Earth tones (greens, browns, tans)  
- **Typography:** Rounded, friendly fonts  
- **Icons:** Custom eco-friendly icon set  
- **Layout:** Card-based design for products  

---

# 🗂️ Database Schema

![Database Schema](https://github.com/shrey3108/news-frontend/blob/main/a.png)

# 🔌 API Endpoints

## Authentication
| Method | Endpoint                    | Description                |
|--------|-----------------------------|----------------------------|
| POST   | `/api/auth/signup`          | Company admin registration |
| POST   | `/api/auth/login`           | User login                 |
| POST   | `/api/auth/forgot-password` | Password reset request     |
| POST   | `/api/auth/reset-password`  | Password reset             |

## User Management
| Method | Endpoint                        | Description                |
|--------|---------------------------------|----------------------------|
| GET    | `/api/users`                    | Get all users (Admin only) |
| POST   | `/api/users`                    | Create new user (Admin)    |
| PUT    | `/api/users/:id`                | Update user role/manager   |
| POST   | `/api/users/:id/reset-password` | Reset user password        |

## Expense Management
| Method | Endpoint              | Description             |
|--------|-----------------------|-------------------------|
| POST   | `/api/expenses`       | Submit new expense      |
| GET    | `/api/expenses`       | Get user's expenses     |
| GET    | `/api/expenses/:id`   | Get expense details     |
| PUT    | `/api/expenses/:id`   | Update expense          |
| POST   | `/api/expenses/ocr`   | Process receipt via OCR |

## Approval Workflow
| Method | Endpoint                            | Description        |
|--------|-------------------------------------|--------------------|
| GET    | `/api/approvals/pending`            | Get pending approvals |
| POST   | `/api/approvals/:expenseId/approve` | Approve expense    |
| POST   | `/api/approvals/:expenseId/reject`  | Reject expense     |
| GET    | `/api/approvals/rules`              | Get approval rules |
| POST   | `/api/approvals/rules`              | Set approval rules |

---

# 🚀 Deployment

# 🎯 User Roles & Permissions

## 👑 Admin
- Create and manage company users  
- Define approval rules and workflows  
- View all expenses and approvals  
- Override any approval decision  
- Configure company settings and currency  

## 👨‍💼 Manager
- Approve/Reject team member expenses  
- View team expense reports  
- Escalate approvals as per rules  
- Manage subordinate expenses  

## 👨‍💻 Employee
- Submit expense claims with receipts  
- View personal expense history  
- Track approval status  
- Upload receipts via OCR  

---

# 🔄 Approval Workflow System

## ✅ Sequential Approval Flow

> **[ Employee Submit → Manager 1 → Manager 2 → Finance → Approved ]**
---

## ⚙️ Conditional Rules
- **Percentage-based**: 60% of approvers must approve  
- **Specific Approver**: CFO approval auto-approves entire expense  
- **Hybrid**: 60% OR specific approver approval  

## 💱 Multi-currency Support
- Submit in any currency  
- Real-time conversion to company base currency  
- Accurate financial reporting  

---

# 📱 Key Screens

## 🧑‍💻 Employee Dashboard
- Expense submission form with OCR  
- Personal expense history  
- Approval status tracking  
- Receipt upload interface  

## 👨‍💼 Manager Approval Panel
- Pending approval queue  
- Expense details with conversion  
- Approve/Reject with comments  
- Team expense overview  

## 👑 Admin Configuration
- User management  
- Approval rule setup  
- Company settings  
- Currency configuration  
---




### Backend (Railway)

1. Connect your repository to Railway  
2. Set environment variables in the Railway dashboard  
3. Deploy automatically from the `main` branch  

### Frontend (Expo + Hosting)

```bash
cd frontend
expo build:web
```
# Team Members:

| S.No. | Name | Role | GitHub Username:octocat: |
| --------------- | --------------- | --------------- | --------------- |
| 1. | Nevil sequeira | Frontend Development | [@Nevil1234](https://github.com/Nevil1234) |
| 2. | Harsh Jingar  | Frontend Development | [@Harsh-Jingar-19](https://github.com/Harsh-Jingar-19) |
| 3. | Raj Patel | Backend Development | [@Raj-49](https://github.com/Raj-49)  |
| 4. | Shukla Shrey | Backend Development  | [@shrey3108](https://github.com/shrey3108)  |

# Maintainers ✨

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/Nevil1234">
        <img src="https://avatars.githubusercontent.com/Nevil1234" width="100px;"><br>
        <sub><b>Nevil Sequeira</b></sub>
      </a><br>
      <a href="https://github.com/Nevil1234/Team-dotenv-odoo" title="Code">💻</a>
    </td>
    <td align="center">
      <a href="https://github.com/Harsh-Jingar-19">
        <img src="https://avatars.githubusercontent.com/Harsh-Jingar-19" width="100px;"><br>
        <sub><b>Harsh Jingar</b></sub>
      </a><br>
      <a href="https://github.com/Nevil1234/Team-dotenv-odoo" title="Code">💻</a>
    </td>
    <td align="center">
      <a href="https://github.com/Raj-49">
        <img src="https://avatars.githubusercontent.com/Raj-49" width="100px;"><br>
        <sub><b>Raj Patel</b></sub>
      </a><br>
      <a href="https://github.com/Nevil1234/Team-dotenv-odoo" title="Code">💻</a>
    </td>
    <td align="center">
      <a href="https://github.com/shrey3108">
        <img src="https://avatars.githubusercontent.com/shrey3108" width="100px;"><br>
        <sub><b>Shrey Shukla</b></sub>
      </a><br>
      <a href="https://github.com/Nevil1234/Team-dotenv-odoo" title="Code">💻</a>
    </td>
  </tr>
</table>

# 📝 License

This project is licensed under the MIT License.  
https://opensource.org/licenses/MIT


