# Expense Tracker - Full Stack Application

A comprehensive, full-stack personal finance management system for tracking expenses, managing budgets, categorizing transactions, and generating detailed financial reports. Built with modern technologies following industry best practices.

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Technology Stack](#technology-stack)
- [Key Features](#key-features)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Configuration](#configuration)
- [Troubleshooting](#troubleshooting)

---

## 📊 Project Overview

**Expense Tracker** is a full-stack web application designed to help individuals and organizations efficiently manage their finances. The platform provides real-time expense tracking, budget management, spending analytics, and multi-currency support. Users can securely authenticate via traditional credentials or Google OAuth, categorize expenses, set budgets, and generate comprehensive financial reports.

### Core Capabilities
- 💰 Multi-currency expense tracking
- 📊 Real-time budget monitoring and alerts
- 📈 Financial analytics and reporting
- 👥 Role-based user management (Admin, Owner, User)
- 🔐 Secure authentication (JWT + OAuth 2.0)
- 📄 Export reports to PDF/Excel
- 🏢 Occupation-based categorization
- 📱 Responsive web interface

---

## 🛠️ Technology Stack

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| **Java** | 17 | Primary programming language |
| **Spring Boot** | 2.7.18 | Web framework & application server |
| **Spring Security** | 2.7.18 | Authentication & authorization |
| **Spring Data JPA** | 2.7.18 | ORM & database abstraction |
| **JWT (JJWT)** | 0.11.5 | Token-based authentication |
| **Google OAuth 2.0** | 2.0.0 | Third-party authentication |
| **MySQL** | 9.0.0 | Production database |
| **H2 Database** | 2.2.224 | In-memory testing database |
| **Apache Tomcat** | Embedded | Application server |
| **Maven** | Latest | Build & dependency management |

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| **React** | 18.2.0 | UI library |
| **Vite** | 7.1.6 | Build tool & dev server |
| **React Router** | 6.20.1 | Client-side routing |
| **Axios** | 1.6.2 | HTTP client for API calls |
| **Tailwind CSS** | 3.3.6 | Utility-first CSS framework |
| **React Hook Form** | 7.48.2 | Form state management |
| **Recharts** | 2.8.0 | Data visualization charts |
| **Framer Motion** | 12.23.26 | Animation library |
| **Date-fns** | 2.30.0 | Date manipulation |
| **jsPDF & jsPDF-AutoTable** | 3.0.4 | PDF export functionality |
| **Google OAuth** | 0.13.4 | Google login integration |
| **React Hot Toast** | 2.4.1 | Notifications |
| **Lucide React** | 0.294.0 | Icon library |

### Development Tools
- **Git** - Version control
- **Visual Studio Code** - IDE (recommended)
- **Postman/Insomnia** - API testing
- **MySQL Workbench** - Database management

---

## ✨ Key Features

### User Management
- User registration with email verification
- JWT-based session management
- Google OAuth 2.0 integration
- Password reset functionality
- Role-based access control (Admin, Owner, User)

### Expense Tracking
- Create, read, update, delete transactions
- Multi-currency support
- Automatic currency conversion
- Transaction categorization
- Recurring transaction setup
- Transaction filtering & search

### Budget Management
- Create and monitor budgets per category
- Real-time budget vs. actual spending
- Budget alerts when thresholds exceeded
- Customizable budget periods

### Financial Analytics
- Dashboard with key metrics
- Spending trends & patterns
- Category-wise expense breakdown
- Monthly/yearly comparison reports
- PDF & Excel export functionality

### Admin Dashboard
- User management and monitoring
- System configuration
- Audit logs
- Performance metrics

---

## 📋 Prerequisites

Before setting up the project, ensure you have the following installed:

### System Requirements
- **Operating System**: Windows, macOS, or Linux
- **RAM**: Minimum 4GB (8GB recommended)
- **Disk Space**: 2GB free space

### Required Software
1. **Java Development Kit (JDK) 17**
   - Download: [Oracle JDK 17](https://www.oracle.com/java/technologies/downloads/#java17) or [OpenJDK 17](https://jdk.java.net/17/)
   - Verify: `java -version` (should show version 17.x.x)

2. **Apache Maven 3.8+**
   - Download: [Maven](https://maven.apache.org/download.cgi)
   - Verify: `mvn -version`

3. **Node.js 18+ and npm**
   - Download: [Node.js LTS](https://nodejs.org/)
   - Verify: `node -v` and `npm -v`

4. **MySQL Server 8.0+**
   - Download: [MySQL Community Server](https://dev.mysql.com/downloads/mysql/)
   - Setup: [MySQL Installation Guide](https://dev.mysql.com/doc/mysql-installation-excerpt/8.0/en/)
   - Verify: `mysql --version`

5. **Git** (optional but recommended)
   - Download: [Git](https://git-scm.com/)

---

## 🚀 Installation & Setup

### Step 1: Clone or Extract the Project

If using Git:
```bash
git clone <repository-url>
cd Expensive-Tracker-Full_Stack
```

Or extract the provided ZIP file.

### Step 2: Configure MySQL Database

**Windows (PowerShell):**
```powershell
# Start MySQL Server
# Usually starts automatically; verify it's running

# Connect to MySQL
mysql -u root -p

# Create database (in MySQL prompt)
CREATE DATABASE expense_tracker_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# Create dedicated user (recommended)
CREATE USER 'expense_tracker'@'localhost' IDENTIFIED BY 'YourSecurePassword123!';
GRANT ALL PRIVILEGES ON expense_tracker_db.* TO 'expense_tracker'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

**macOS/Linux:**
```bash
# Start MySQL
brew services start mysql
# or
sudo systemctl start mysql

# Connect and setup
mysql -u root -p
```

### Step 3: Configure Backend

Navigate to backend directory:
```bash
cd backend
```

Update database configuration in `src/main/resources/application.properties`:
```properties
# Database Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/expense_tracker_db
spring.datasource.username=expense_tracker
spring.datasource.password=YourSecurePassword123!
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA Configuration
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect

# Server Configuration
server.port=8080
server.servlet.context-path=/api

# Mail Configuration (Gmail recommended)
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password

# JWT Configuration
jwt.secret=your-long-secret-key-change-this-in-production
jwt.expiration=86400000

# OAuth Configuration
google.client.id=your-google-client-id
google.client.secret=your-google-client-secret
```

**Note**: For Gmail, use an [App Password](https://support.google.com/accounts/answer/185833), not your account password.

### Step 4: Build Backend

```bash
# From backend directory
mvn clean install
mvn spring-boot:run
```

The backend will start on: `http://localhost:8080/api`

### Step 5: Configure Frontend

Navigate to frontend directory:
```bash
cd ../Frontend
```

Update API base URL in `src/services/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:8080/api';

// Configure axios
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});
```

### Step 6: Install Frontend Dependencies

```bash
# From Frontend directory
npm install
```

### Step 7: Run Frontend

```bash
npm run dev
```

The frontend will start on: `http://localhost:5173`

---

## 🎯 Running the Application

### Development Environment

**Terminal 1 - Backend (PowerShell):**
```powershell
cd backend
mvn spring-boot:run
# Output: Started ExpenseTrackerApplication on http://localhost:8080/api
```

**Terminal 2 - Frontend (PowerShell):**
```powershell
cd Frontend
npm run dev
# Output: ➜  Local:   http://localhost:5173/
```

### Accessing the Application

1. Open your browser
2. Navigate to: **http://localhost:5173**
3. Sign up or login with demo credentials

### Production Build

**Frontend Production Build:**
```bash
cd Frontend
npm run build
# Creates optimized build in 'dist' folder
npm run preview  # Preview production build
```

**Backend WAR Deployment:**
```bash
cd backend
mvn clean package
# Creates ExpenseTrackerApplication.war in target/ directory
# Deploy to any Java application server (Tomcat, Jetty, etc.)
```

---

## 📁 Project Structure

```
Expensive-Tracker-Full_Stack/
│
├── backend/                           # Java/Spring Boot Backend
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/expensetracker/
│   │   │   │   ├── config/           # Spring configuration classes
│   │   │   │   ├── controller/       # REST API endpoints
│   │   │   │   ├── dto/              # Data transfer objects
│   │   │   │   ├── entity/           # JPA entity classes
│   │   │   │   ├── repository/       # Database access layer
│   │   │   │   ├── security/         # JWT & OAuth configuration
│   │   │   │   └── service/          # Business logic layer
│   │   │   └── resources/
│   │   │       ├── application.properties
│   │   │       └── application-mysql.properties
│   │   └── test/                     # Unit tests
│   ├── pom.xml                        # Maven configuration
│   └── target/                        # Compiled output
│
├── Frontend/                          # React Frontend
│   ├── src/
│   │   ├── components/                # Reusable React components
│   │   ├── pages/                     # Page components
│   │   ├── services/                  # API service calls
│   │   ├── contexts/                  # React context (Auth, etc.)
│   │   ├── utils/                     # Utility functions
│   │   ├── App.jsx                    # Main app component
│   │   └── main.jsx                   # Entry point
│   ├── public/                        # Static assets
│   ├── package.json                   # npm dependencies
│   ├── vite.config.js                 # Vite configuration
│   ├── tailwind.config.js             # Tailwind CSS config
│   └── postcss.config.js              # PostCSS config
│
├── Documentation/
│   ├── README.md                      # This file
│   ├── QUICK_START_GUIDE.md           # Quick setup guide
│   ├── GOOGLE_OAUTH_SETUP.md          # OAuth configuration
│   └── USER_GUIDE_COMPLETE.md         # User documentation
│
└── Database Scripts/
    ├── test_occupations.sql           # Test data scripts
    └── database_migration_*.sql       # Schema updates
```

---

## 📡 API Documentation

### Base URL
- **Development**: `http://localhost:8080/api`
- **Production**: `https://your-domain.com/api`

### Authentication Endpoints

**Login**
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response: { "token": "jwt-token", "user": {...} }
```

**Register**
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Google OAuth**
```
POST /api/auth/google
Content-Type: application/json

{
  "token": "google-id-token"
}
```

### Transaction Endpoints

**Get All Transactions**
```
GET /api/transactions
Authorization: Bearer {jwt-token}
```

**Create Transaction**
```
POST /api/transactions
Authorization: Bearer {jwt-token}
Content-Type: application/json

{
  "amount": 100.00,
  "category": "Food",
  "description": "Lunch",
  "transactionDate": "2024-01-15"
}
```

### Test with Postman/Insomnia
1. Import the API collection from `docs/postman-collection.json`
2. Set environment variables for base URL and JWT token
3. Execute requests

---

## ⚙️ Configuration

### Email Configuration (SMTP)

For email notifications and password reset functionality, configure SMTP in `application.properties`:

```properties
# Gmail Configuration (Recommended)
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
spring.mail.properties.mail.smtp.starttls.required=true

# Alternative: Office 365
spring.mail.host=smtp.office365.com
spring.mail.port=587
spring.mail.username=your-email@company.com
spring.mail.password=your-password
```

### Environment Variables

Create a `.env` file in the Frontend directory:
```
VITE_API_BASE_URL=http://localhost:8080/api
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```

### Logging Configuration

Enable debug logging in `application.properties`:
```properties
# Application Logging
logging.level.root=INFO
logging.level.com.expensetracker=DEBUG
logging.level.org.springframework.security=DEBUG

# Log file output
logging.file.name=logs/application.log
logging.file.max-size=10MB
logging.file.max-history=10
```

---

## 🔧 Troubleshooting

### Backend Issues

**Problem: "Cannot connect to database"**
```
Solution:
1. Verify MySQL is running: mysql --version
2. Check database URL and credentials in application.properties
3. Ensure database 'expense_tracker_db' exists: mysql -u root -p -e "SHOW DATABASES;"
4. Check MySQL user permissions: SHOW GRANTS FOR 'expense_tracker'@'localhost';
```

**Problem: "Port 8080 already in use"**
```
Solution:
# Find process using port 8080
netstat -ano | findstr :8080

# Kill the process (Windows)
taskkill /PID <PID> /F

# Or change port in application.properties
server.port=8081
```

**Problem: "JWT token expired" error**
```
Solution:
1. Clear browser local storage
2. Log out and log in again
3. Adjust JWT expiration in application.properties:
   jwt.expiration=604800000  (7 days)
```

### Frontend Issues

**Problem: "Cannot GET /api/transactions" (CORS error)**
```
Solution:
1. Ensure backend is running on port 8080
2. Check CORS configuration in backend security config
3. Verify API_BASE_URL in src/services/api.js is correct
4. Check browser console for exact error message
```

**Problem: "npm packages not found"**
```
Solution:
cd Frontend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

**Problem: Vite dev server not starting**
```
Solution:
# Clear Vite cache
rm -rf Frontend/.vite

# Reinstall dependencies
npm install

# Start again
npm run dev -- --port 5173
```

### Database Issues

**Problem: "Access denied for user"**
```
Solution:
# Verify user exists and has correct privileges
mysql -u root -p

# In MySQL prompt:
SELECT User, Host FROM mysql.user WHERE User='expense_tracker';
SHOW GRANTS FOR 'expense_tracker'@'localhost';
```

---

## 📞 Support & Contribution

For issues, questions, or contributions:
1. Check existing issues in documentation
2. Review logs in `backend/logs/` directory
3. Verify all prerequisites are installed correctly
4. Check configuration files for typos

---

## 📜 License

This project is provided as-is for educational and personal use.

---

**Last Updated**: April 2026
**Version**: 1.0.0
