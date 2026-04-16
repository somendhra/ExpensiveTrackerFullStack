# 🔧 Quick Fix for "Failed to load occupations" Error

## The Issue
The backend is running but occupations are not seeded in the database.

## Solution - Follow These Steps:

### Step 1: Run Database Migration

Open MySQL Workbench or command line and run:

```sql
-- Connect to your database
USE expense_tracker;

-- Run the migration script
SOURCE backend/database_migration_occupation.sql;

-- OR manually run these commands:

-- Create Occupations Table
CREATE TABLE IF NOT EXISTS occupations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    occupation_type VARCHAR(50) NOT NULL,
    description VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_occupation_type (occupation_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Create Occupation Category Templates Table
CREATE TABLE IF NOT EXISTS occupation_category_templates (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    occupation_id BIGINT NOT NULL,
    category_name VARCHAR(100) NOT NULL,
    description VARCHAR(500),
    color VARCHAR(7),
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (occupation_id) REFERENCES occupations(id) ON DELETE CASCADE,
    INDEX idx_template_occupation (occupation_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Add occupation_id to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS occupation_id BIGINT,
ADD INDEX IF NOT EXISTS idx_user_occupation (occupation_id),
ADD CONSTRAINT fk_user_occupation 
    FOREIGN KEY (occupation_id) REFERENCES occupations(id) ON DELETE SET NULL;

-- Add is_occupation_generated to categories table
ALTER TABLE categories 
ADD COLUMN IF NOT EXISTS is_occupation_generated BOOLEAN DEFAULT FALSE;
```

### Step 2: Restart the Backend

The backend is already running, so you need to restart it:

1. Press `Ctrl+C` in the Java terminal to stop the backend
2. Run:
```bash
cd backend
mvn spring-boot:run
```

This time, the `OccupationDataInitializer` will see the tables exist and seed the data!

### Step 3: Test the API

```bash
curl http://localhost:8086/expense-tracker-api/api/occupations
```

You should see 8 occupations in the response!

### Step 4: Test the Frontend

Go to:
```
http://localhost:5173/register
```

Fill in Step 1, click "Next: Choose Occupation" and you should see the occupation cards!

---

## Why Did This Happen?

The `OccupationDataInitializer` bean checks if occupations exist using `occupationRepository.count()`. But if the tables don't exist in the database (because JPA `ddl-auto` is set to `validate` or `none`), the repository query fails silently and the initialization doesn't run.

---

## ✅ Quick Verification

After restart, check the backend logs. You should see:
```
Hibernate: insert into occupations ...
```

This confirms the data is being seeded!

---

Need help? The backend is running on http://localhost:8086 and frontend on http://localhost:5173
