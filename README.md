# Smart Budget Management System

A real-time, production-quality personal finance web application built with MERN stack.

## 🎯 Project Overview

This system provides comprehensive budget management with real time updates, intelligent alerts, savings goals tracking, and detailed analytics.

### Key Features
- ✅ Real-time transaction tracking (income/expense)
- ✅ Intelligent budgeting with threshold alerts (80%, 90%, 100%)
- ✅ Savings goals with progress tracking
- ✅ Advanced analytics and insights
- ✅ Report generation (CSV/PDF)
- ✅ Dark/Light theme with persistence
- ✅ Secure JWT authentication
- ✅ Mobile-responsive design

---

## 🏗️ Technology Stack

### Backend (✅ COMPLETED)
- **Runtime**: Node.js + Express.js
- **Database**: MongoDB + Mongoose
- **Authentication**: JWT + bcryptjs
- **Validation**: Joi
- **Security**: Helmet, CORS, Rate Limiting
- **File Generation**: PDFKit for PDF reports

### Frontend (🚧 IN PROGRESS)
- **Framework**: React 19 + Vite
- **Routing**: React Router DOM v7
- **Styling**: Tailwind CSS
- **Charts**: Chart.js + react-chartjs-2
- **HTTP Client**: Axios
- **Notifications**: React Toastify
- **State**: Context API

---

## 📁 Project Structure

```
smart-budget-system/
├── server/                 # Backend (✅ COMPLETE)
│   ├── config/            # Database connection
│   ├── controllers/       # Business logic (8 controllers)
│   ├── middleware/        # Auth, validation, errors, rate limiting
│   ├── models/            # Mongoose schemas (7 models)
│   ├── routes/            # API endpoints (8 route modules)
│   ├── utils/             # Helpers, constants, JWT
│   ├── validators/        # Joi validation schemas
│   └── server.js          # Entry point
│
├── client/                # Frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   │   ├── common/    # Reusable UI (Button, Input, Card, etc.)
│   │   │   ├── layout/    # App shell, Sidebar, Topbar
│   │   │   └── features/  # Feature-specific components
│   │   ├── pages/         # Route pages
│   │   ├── context/       # AuthContext ✅, ThemeContext ✅
│   │   ├── services/      # API services ✅ (8 service modules)
│   │   ├── hooks/         # Custom React hooks
│   │   ├── utils/         # Helpers ✅, constants ✅
│   │   └── App.jsx        # Root component
│   └── tailwind.config.js # Theme configuration ✅
│
└── uploads/               # Generated reports storage
    └── reports/           # PDF and CSV files
```

---

## ✅ Completed Backend Features

### 1. Authentication & Authorization
- User registration with auto-creation of system categories
- Login with JWT token generation
- Password hashing with bcrypt (10 rounds)
- Token-based authentication middleware
- Profile management
- Password change functionality

### 2. Categories Management
- System categories (9 predefined: Salary, Food, Rent, Bills, Transport, Shopping, Healthcare, Entertainment, Other)
- Custom category creation
- Category update with uniqueness validation
- Safe deletion with transaction reassignment
- Icon and color customization

### 3. Transactions
- Full CRUD operations
- Advanced filtering (date range, category, type, amount range)
- Search by description
- Pagination (default 20, max 100)
- Automatic category validation
- Population of category details

### 4. Budgets & Alerts
- Period-based budgets (YYYY-MM format)
- Category-specific and overall budgets
- Real-time spending calculation
- Threshold detection (80% warning, 90% critical, 100% exceeded)
- Automatic notification creation
- Status tracking (safe, warning, critical, exceeded)

### 5. Savings Goals
- Goal creation with target amounts
- Monthly contribution tracking
- Automatic progress calculation
- Status management (active, completed)
- Auto-completion detection
- Completion notifications

### 6. Analytics & Insights
- **Summary**: Total income, expense, balance, daily average
- **Trends**: Weekly/monthly patterns over time
- **Category Breakdown**: Spending by category with percentages
- **Comparisons**: Month-over-month analysis
- **Highest Spending**: Top spending category identification
- **MoM Change**: Percentage increase/decrease

### 7. Reports & Export
- **Formats**: CSV and PDF generation
- **Types**: Weekly, Monthly, Yearly
- **CSV**: Transaction list with summary
- **PDF**: Professional report with charts and breakdown
- **Async Processing**: Status tracking (pending, ready, failed)
- **Download API**: Secure file streaming

### 8. Notifications
- Budget alert notifications
- Goal completion notifications
- In-app notification system
- Mark as read/unread functionality
- Auto-deletion after 30 days (TTL index)
- Priority levels (low, medium, high)

---

## 🔐 Security Implementation

✅ **Password Security**
- Bcrypt hashing with salt rounds
- Passwords never stored in plain text

✅ **JWT Authentication**
- 24-hour token expiry
- Bearer token authorization
- Auto-logout on token expiry

✅ **API Security**
- Helmet for security headers
- CORS with allowlisted origins
- Rate limiting on auth endpoints (5 login attempts/15min, 3 registrations/hour)
- Input validation with Joi
- User scoping on all queries

✅ **Error Handling**
- Centralized error middleware
- Consistent error response format
- No stack traces in production
- Graceful error messages

---

## 📊 Database Schema

### Collections
1. **users** - Authentication, preferences, theme
2. **categories** - System + custom categories
3. **transactions** - Income/expense records
4. **budgets** - Period-based budget limits
5. **goals** - Savings targets
6. **reports** - Export history
7. **notifications** - Alert history (30-day TTL)

### Key Indexes
- `users.email` (unique)
- `categories.{userId, name}` (compound unique)
- `transactions.{userId, timestamp}` (for queries)
- `transactions.{userId, categoryId, timestamp}`
- `budgets.{userId, period, scope, categoryId}` (compound unique)
- `goals.{userId, status}`
- `notifications.{userId, createdAt}` with TTL

---

## 🔄 API Endpoints

### Auth (6 endpoints)
- `POST /api/auth/register` - Create new user
- `POST /api/auth/login` - Authenticate user
- `GET /api/auth/me` - Get current user
- `PATCH /api/auth/me` - Update profile
- `POST /api/auth/change-password` - Change password
- `POST /api/auth/logout` - Logout

### Categories (4 endpoints)
- `GET /api/categories` - List all
- `POST /api/categories` - Create
- `PATCH /api/categories/:id` - Update
- `DELETE /api/categories/:id?reassignTo=` - Delete with reassignment

### Transactions (4 endpoints)
- `GET /api/transactions` - List with filters & pagination
- `POST /api/transactions` - Create
- `PATCH /api/transactions/:id` - Update
- `DELETE /api/transactions/:id` - Delete

### Budgets (5 endpoints)
- `GET /api/budgets?period=` - List for period
- `POST /api/budgets` - Create
- `PATCH /api/budgets/:id` - Update
- `DELETE /api/budgets/:id` - Delete
- `POST /api/budgets/check-alerts` - Check threshold alerts

### Goals (4 endpoints)
- `GET /api/goals?status=` - List goals
- `POST /api/goals` - Create
- `PATCH /api/goals/:id` - Update
- `DELETE /api/goals/:id` - Delete

### Analytics (4 endpoints)
- `GET /api/analytics/summary?period=` - Get summary
- `GET /api/analytics/trends?range=&months=` - Get trends
- `GET /api/analytics/categories?period=&type=` - Category breakdown
- `GET /api/analytics/comparison?startPeriod=&endPeriod=` - Compare periods

### Reports (4 endpoints)
- `POST /api/reports/generate` - Generate report
- `GET /api/reports` - List reports
- `GET /api/reports/:id/download` - Download
- `DELETE /api/reports/:id` - Delete

### Notifications (4 endpoints)
- `GET /api/notifications?unreadOnly=` - List notifications
- `PATCH /api/notifications/:id` - Mark as read
- `PATCH /api/notifications/mark-all-read` - Mark all read
- `DELETE /api/notifications/:id` - Delete

**Total: 39 API Endpoints**

---

## ✅ Completed Frontend Infrastructure

### Core Setup
- ✅ Tailwind configured with light/dark theme tokens
- ✅ API service layer with Axios
- ✅ Request/response interceptors
- ✅ Auto-logout on 401 errors
- ✅ ThemeContext with localStorage persistence
- ✅ AuthContext with login/register/logout
- ✅ 8 Service modules (auth, category, transaction, budget, goal, analytics, report, notification)
- ✅ Utility helpers (currency, date, percentage, validation)
- ✅ Constants (thresholds, types, colors)

### What Remains for Frontend

#### 🔴 Critical Components (Required for MVP)
1. **Common Components**
   - Button (primary, secondary, danger variants)
   - Input (text, number, date, select)
   - Card component
   - Modal/Dialog
   - Badge/Chip
   - Table component
   - Loading spinner/skeleton

2. **Layout Components**
   - AppShell (main container)
   - Sidebar navigation
   - Topbar (user menu, theme toggle, notifications)
   - Protected route wrapper

3. **Auth Pages**
   - Login page
   - Register page
   - Protected route logic

4. **Dashboard Page**
   - Balance cards (income, expense, balance)
   - Expense vs Income chart
   - Category pie chart
   - Recent transactions list
   - Insights section

5. **Transactions Page**
   - Transaction table
   - Add/Edit modal
   - Filters and search
   - Pagination

6. **Categories Page**
   - Category list
   - Add/Edit modal
   - Delete with reassignment

7. **Budgets Page**
   - Budget cards with progress bars
   - Alert indicators
   - Add/Edit budget modal

8. **Goals Page**
   - Goal cards with progress
   - Add/Edit goal modal

9. **Settings Page**
   - Profile editor
   - Password change
   - Theme toggle

#### 🟡 Nice-to-Have
- Analytics page with advanced charts
- Reports page
- Notification center
- Dark mode animations
- Responsive mobile menu

---

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18
- MongoDB Atlas account (or local MongoDB)
- npm or yarn

### Backend Setup
```bash
cd server
npm install
# Configure .env file with your MongoDB URI
npm run dev  # Server runs on port 5001
```

### Frontend Setup
```bash
cd client
npm install
npm run dev  # Client runs on port 5173
```

### Environment Variables

**Server (.env)**
```env
PORT=5001
NODE_ENV=development
MONGO_URI=mongodb+srv://your-connection-string
JWT_SECRET=your-super-secret-key
JWT_EXPIRE=24h
CLIENT_URL=http://localhost:5173
```

**Client (.env)**
```env
VITE_API_BASE_URL=http://localhost:5001
```

---

## 📝 Implementation Notes

### Design Decisions
1. **Currency**: PKR (Pakistani Rupee)
2. **Amounts**: Stored as numbers (not cents) for simplicity
3. **Dates**: UTC storage, client-side timezone formatting
4. **Periods**: YYYY-MM format for monthly budgets
5. **Real-time**: Optimistic updates + periodic refresh
6. **File Storage**: Local filesystem in `/uploads` folder
7. **Notifications**: In-app only (no emails)
8. **Cleanup**: Manual user deletion (no auto-cleanup)

### Budget Alert Thresholds
- **80%** → Warning (Yellow)
- **90%** → Critical (Orange)
- **100%** → Exceeded (Red)

### System Categories
Pre-created for each new user:
- Salary (Income)
- Food (Expense)
- Rent (Expense)
- Bills (Expense)
- Transport (Expense)
- Shopping (Expense)
- Healthcare (Expense)
- Entertainment (Expense)
- Other (Both)

---

## 🧪 Testing the Backend

### Health Check
```bash
curl http://localhost:5001/health
```

### Register User
```bash
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'
```

### Login
```bash
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

---

## 📦 Dependencies

### Backend
- express - Web framework
- mongoose - MongoDB ODM
- bcryptjs - Password hashing
- jsonwebtoken - JWT authentication
- joi - Request validation
- cors - Cross-origin support
- helmet - Security headers
- dotenv - Environment variables
- pdfkit - PDF generation
- cookie-parser - Cookie handling

### Frontend
- react - UI library
- react-router-dom - Routing
- axios - HTTP client
- tailwindcss - Styling
- chart.js + react-chartjs-2 - Charts
- react-toastify - Notifications
- react-icons - Icon library
- clsx + tailwind-merge - Utility classes

---

## 🎨 Theme Colors

### Light Mode
- Page BG: `#F7F9FB`
- Card BG: `#FFFFFF`
- Primary: `#2563EB` (Blue)
- Success: `#16A34A` (Green)
- Warning: `#F59E0B` (Amber)
- Danger: `#DC2626` (Red)
- Text Primary: `#0F172A`
- Text Secondary: `#475569`

### Dark Mode
- Page BG: `#0B1220`
- Card BG: `#111827`
- Primary: `#60A5FA` (Light Blue)
- Success: `#22C55E` (Light Green)
- Warning: `#FBBF24` (Light Amber)
- Danger: `#F87171` (Light Red)
- Text Primary: `#E5E7EB`
- Text Secondary: `#94A3B8`

---

## 🐛 Known Issues

1. ⚠️ Mongoose duplicate index warning (minor, doesn't affect functionality)
2. Frontend UI components not yet implemented
3. No unit tests yet
4. No deployment configuration

---

## 🔜 Next Steps

1. ✅ Backend API - **COMPLETE**
2. ✅ Database Models - **COMPLETE**
3. ✅ Authentication System - **COMPLETE**
4. ✅ Service Layer - **COMPLETE**
5. 🚧 UI Components - **IN PROGRESS**
6. 🔴 Pages Implementation - **PENDING**
7. 🔴 Charts Integration - **PENDING**
8. 🔴 Testing - **PENDING**
9. 🔴 Deployment - **PENDING**

---

## 📄 License

This project is for educational purposes.

## 👨‍💻 Author

Built for WE Lab Project - University

---

**Status**: Backend fully functional ✅ | Frontend infrastructure ready ✅ | UI components pending 🔴
