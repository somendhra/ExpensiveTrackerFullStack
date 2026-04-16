# 🚀 Quick Start Guide - Occupation Feature

## Get Your Smart Expense Tracker Running in 5 Minutes!

---

## ⚡ Prerequisites

- ✅ Java 11 or higher installed
- ✅ Maven installed
- ✅ Node.js (v16+) and npm installed
- ✅ MySQL running
- ✅ Your database credentials ready

---

## 📝 Step-by-Step Setup

### 1️⃣ Database Setup (2 minutes)

```bash
# Connect to MySQL
mysql -u root -p

# Create database (if not exists)
CREATE DATABASE expense_tracker;

# Use the database
USE expense_tracker;

# Run migration script
SOURCE backend/database_migration_occupation.sql;

# Verify tables created
SHOW TABLES;
# You should see: occupations, occupation_category_templates

# Exit MySQL
EXIT;
```

---

### 2️⃣ Backend Setup (2 minutes)

```bash
# Navigate to backend folder
cd backend

# Install dependencies and build
mvn clean install

# Run the application
mvn spring-boot:run

# Wait for this message:
# "Started ExpenseTrackerApplication in X seconds"

# Backend will run on: http://localhost:8086
```

**What happens automatically:**
- ✅ Database tables created (if using JPA auto-create)
- ✅ 8 occupations seeded
- ✅ 50+ category templates created
- ✅ REST APIs available

---

### 3️⃣ Frontend Setup (1 minute)

```bash
# Open new terminal
# Navigate to Frontend folder
cd Frontend

# Install dependencies (first time only)
npm install

# Start development server
npm run dev

# Frontend will run on: http://localhost:5173
```

---

## 🎯 Test the Feature

### Register a New User

1. **Open browser:**
   ```
   http://localhost:5173/register
   ```

2. **Fill Step 1 (Personal Info):**
   - Username: `testuser`
   - Email: `test@example.com`
   - Password: `test123`
   - First Name: `Test`
   - Last Name: `User`
   - Country: `India`
   - Click **"Next: Choose Occupation"**

3. **Fill Step 2 (Occupation):**
   - Click **"Student"** occupation card
   - Preview the 8 auto-generated categories
   - Click **"Create Account"**

4. **Verify:**
   - ✅ You should be redirected to dashboard
   - ✅ Check Categories page - you'll see 8 student-specific categories!

---

## 🔍 Verify Backend

### Test API Endpoints

```bash
# Get all occupations
curl http://localhost:8086/expense-tracker-api/api/occupations

# Expected response:
[
  {
    "id": 1,
    "name": "Student",
    "occupationType": "STUDENT",
    "description": "For students in school, college, or university"
  },
  ...
]

# Get occupation with categories
curl http://localhost:8086/expense-tracker-api/api/occupations/1

# Expected response:
{
  "id": 1,
  "name": "Student",
  "categories": [
    {
      "categoryName": "Tuition & Fees",
      "description": "College/school fees, exam fees",
      "color": "#FF5722"
    },
    ...
  ]
}
```

---

## 🗄️ Verify Database

```sql
-- Check occupations
SELECT * FROM occupations;
-- Should show 8 rows

-- Check templates
SELECT COUNT(*) FROM occupation_category_templates;
-- Should show 50+ rows

-- Check user occupation (after registration)
SELECT u.username, o.name as occupation 
FROM users u 
LEFT JOIN occupations o ON u.occupation_id = o.id
WHERE u.username = 'testuser';
-- Should show: testuser | Student

-- Check auto-generated categories
SELECT c.name, c.description, c.is_occupation_generated
FROM categories c
JOIN users u ON c.user_id = u.id
WHERE u.username = 'testuser'
ORDER BY c.name;
-- Should show 8 categories with is_occupation_generated = 1
```

---

## 🎨 Visual Guide

### Registration Flow:

```
┌─────────────────────┐
│   Step 1: Personal  │
│   ┌───────────┐    │
│   │ Username  │    │
│   │ Email     │    │
│   │ Password  │    │
│   │ Country   │    │
│   └───────────┘    │
│   [Next →]         │
└─────────────────────┘
         ↓
┌─────────────────────┐
│ Step 2: Occupation  │
│  ┌────┐ ┌────┐     │
│  │📚│ │💼│    │
│  │Student│Tech│     │
│  └────┘ └────┘     │
│  ┌────┐ ┌────┐     │
│  │🏪│ │🏍️│    │
│  │Shop│Driver│     │
│  └────┘ └────┘     │
│  [← Back] [Create] │
└─────────────────────┘
         ↓
┌─────────────────────┐
│   🎉 Dashboard      │
│   with 8 categories │
│   ready to use!     │
└─────────────────────┘
```

---

## 🐛 Troubleshooting

### Issue: "Failed to load occupations"

**Solution 1:** Backend not running
```bash
cd backend
mvn spring-boot:run
```

**Solution 2:** CORS error
- Check `application.properties` has CORS enabled
- Verify frontend URL in CORS config

**Solution 3:** Database not initialized
```bash
mysql -u root -p expense_tracker < backend/database_migration_occupation.sql
```

---

### Issue: Categories not generated after registration

**Check:**
1. Backend logs for errors:
   ```bash
   tail -f backend/logs/spring.log
   ```

2. Database has occupation data:
   ```sql
   SELECT COUNT(*) FROM occupations;
   # Should return 8
   ```

3. User has occupation linked:
   ```sql
   SELECT occupation_id FROM users WHERE username = 'testuser';
   # Should not be NULL
   ```

---

### Issue: Port already in use

**Backend (8086):**
```bash
# Find process
lsof -i :8086  # Mac/Linux
netstat -ano | findstr :8086  # Windows

# Kill process
kill -9 <PID>  # Mac/Linux
taskkill /PID <PID> /F  # Windows
```

**Frontend (5173):**
```bash
# Change port in vite.config.js
export default {
  server: {
    port: 3000  // Use different port
  }
}
```

---

## 📱 Test Different Occupations

### Quick Test Matrix

| Occupation | Categories Count | Special Category |
|------------|-----------------|------------------|
| Student | 8 | Tuition & Fees |
| Software Engineer | 9 | Subscriptions |
| Business Owner | 9 | Inventory / Stock |
| Delivery Driver | 8 | Fuel |
| Freelancer | 8 | Software & Tools |
| Homemaker | 8 | Groceries |
| Salaried Employee | 8 | Savings & Investments |
| Other | 7 | Miscellaneous |

Test each by registering different users!

---

## ✅ Success Checklist

After setup, verify:

- [ ] Backend running on port 8086
- [ ] Frontend running on port 5173
- [ ] MySQL database has 3 new tables
- [ ] GET /api/occupations returns 8 occupations
- [ ] Registration shows 2 steps
- [ ] Selecting occupation shows category preview
- [ ] After registration, categories visible in dashboard
- [ ] Can create expense with auto-generated category
- [ ] Can edit/delete generated categories

---

## 🎓 Demo Script (For Presentation)

### 1. Introduction (30 seconds)
> "Our Smart Expense Tracker automatically generates relevant expense categories based on your occupation, reducing setup time from minutes to seconds."

### 2. Registration Demo (1 minute)
> "Let me show you how it works. I'll register as a Student..."
- Show 2-step registration
- Highlight occupation cards
- Preview categories before selection
- Complete registration

### 3. Dashboard (30 seconds)
> "Notice that 8 student-specific categories are already created - Tuition, Books, Food, Transport, etc."
- Show categories list
- Highlight color-coded categories
- Show one category in action

### 4. Create Expense (30 seconds)
> "Now I can immediately start tracking expenses using these pre-configured categories."
- Create a sample expense
- Select occupation-generated category
- Show in transactions list

### 5. Flexibility (30 seconds)
> "Users can still add, edit, or delete any category. The system is flexible while saving setup time."
- Add custom category
- Edit existing category
- Show it works seamlessly

**Total Demo Time: 3 minutes** ⏱️

---

## 📚 Next Steps

### For Development:

1. **Add Tests:**
   ```bash
   cd backend
   mvn test
   ```

2. **Build Production:**
   ```bash
   # Backend
   mvn clean package

   # Frontend
   npm run build
   ```

3. **Deploy:**
   - Backend WAR → Tomcat/Cloud
   - Frontend build → Nginx/Vercel/Netlify

### For Enhancement:

1. Add occupation update in Profile page
2. Implement category usage analytics
3. Add occupation-based insights
4. Create admin panel for managing occupations

---

## 🎉 You're All Set!

Your Smart Expense Tracker with occupation-based categories is now running!

**Key Files to Show Your Professor:**

1. `PRD_TO_CODE_MAPPING.md` - Shows complete implementation
2. `OCCUPATION_FEATURE_IMPLEMENTATION_GUIDE.md` - Technical details
3. `database_migration_occupation.sql` - Database schema
4. `OccupationDataInitializer.java` - Seed data logic
5. `Register.jsx` - User interface

**Ready to Present! 🎓**

---

Need help? Check the main implementation guide or create an issue in your repository.

**Happy Coding! 🚀**
