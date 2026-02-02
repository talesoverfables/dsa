# 🚀 Quick Start Visual Guide

## 30-Second Setup

```
┌─────────────────────────────────────────────┐
│  START HERE - 30 Second Setup               │
└─────────────────────────────────────────────┘

Step 1: Install packages
  $ pip install -r requirements.txt
  ✓ Takes ~1 minute

Step 2: Create config file
  $ copy .env.example .env
  ✓ Takes ~10 seconds

Step 3: Initialize database
  $ python initialize_db.py
  ✓ Takes ~1 minute
  ✓ Creates dsa_portal.db

Step 4: Start server
  $ python main.py
  ✓ Server runs on port 8000

✅ DONE! Open http://localhost:8000/docs
```

---

## 📊 How Everything Connects

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│   FastAPI Application (main.py)                        │
│   ├─ Student Endpoints                                 │
│   ├─ Faculty Endpoints                                 │
│   ├─ Admin Endpoints                                   │
│   └─ Auth Endpoints                                    │
│           │                                             │
│           ↓                                             │
│   Authentication (auth.py)                             │
│   ├─ Bcrypt Password Hashing                           │
│   ├─ User Lookup in Database                           │
│   └─ Token Verification                                │
│           │                                             │
│           ↓                                             │
│   Role Management (roles.py)                           │
│   ├─ Check User Role                                   │
│   ├─ Verify Permissions                                │
│   └─ Allow/Deny Access                                 │
│           │                                             │
│           ↓                                             │
│   SQLAlchemy ORM (models.py)                           │
│   ├─ StudentProfile Model                              │
│   ├─ Grievance Model                                   │
│   ├─ Authority Model                                   │
│   └─ Other Models                                      │
│           │                                             │
│           ↓                                             │
│   Database Connection (database.py)                    │
│   └─ SQLite File (dsa_portal.db)                       │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 👥 User Flow Diagram

```
NEW USER WORKFLOW:
──────────────────

1. Student Signs Up
   ├─ Provide: email, password, name
   ├─ System: Hash password with bcrypt
   ├─ System: Create StudentProfile in database
   └─ Result: Account created ✓

2. Student Logs In
   ├─ Provide: email, password
   ├─ System: Verify password with bcrypt
   ├─ System: Return user_id as token
   └─ Result: Login successful ✓

3. Student Submits Grievance
   ├─ Header: Authorization: Bearer <user_id>
   ├─ Provide: title, description
   ├─ System: Verify token, check role
   ├─ System: Save grievance to database
   └─ Result: Grievance submitted ✓

4. Admin/Dean Reviews
   ├─ View: All grievances
   ├─ Assign: To faculty member
   └─ Track: Status updates

5. Faculty Updates Status
   ├─ View: Assigned grievances
   ├─ Update: Status (submitted → resolved)
   └─ Add: Resolution notes
```

---

## 🗄️ Database Architecture

```
┌─────────────────────────────────────────────┐
│         SQLite Database                    │
│         (dsa_portal.db)                    │
└─────────────────────────────────────────────┘

Users & Accounts:
├─ role                   [dean, faculty, admin, student]
├─ department             [CS, EC, ME, EE, CV, IS, BT]
├─ student_master        [USN, name, email, department]
├─ student_profile       [auth users for students]
└─ authority             [auth users for faculty/admin]

Grievances:
├─ grievance_category    [Academic, Hostel, Financial, etc.]
├─ grievance             [submitted grievances]
├─ grievance_comment     [comments & notes]
└─ grievance_attachment  [file uploads]
```

---

## 📋 API Usage Flow

```
Client Request:
┌────────────────────────┐
│  HTTP Request          │
│  GET /endpoint         │
│  Header: Bearer <id>   │
└───────────┬────────────┘
            │
            ↓
┌────────────────────────────────────────┐
│  FastAPI Route Handler                 │
│  1. Get current user (auth.py)         │
│  2. Check role/permissions (roles.py)  │
│  3. Execute business logic             │
│  4. Query database (models.py)         │
└───────────┬────────────────────────────┘
            │
            ↓
┌────────────────────────────────────────┐
│  Database Operation                    │
│  1. Build SQLAlchemy query             │
│  2. Execute on SQLite                  │
│  3. Return results                     │
└───────────┬────────────────────────────┘
            │
            ↓
┌────────────────────────────────────────┐
│  JSON Response                         │
│  {                                     │
│    "success": true,                    │
│    "data": {...}                       │
│  }                                     │
└────────────────────────────────────────┘
```

---

## 🔐 Authentication Flow

```
User Provides Email & Password
        │
        ↓
Password Hashing Function (bcrypt)
        │
        ├─ Generate salt
        ├─ Hash password
        └─ Compare with stored hash
        │
        ↓
Lookup User in Database
        │
        ├─ Check student_profile table
        └─ Check authority table
        │
        ↓
Verify Credentials
        │
        ├─ IF match: Generate token (user_id)
        └─ IF no match: Return error
        │
        ↓
Return Token to Client
        │
        └─ Client stores token
           Client sends in Authorization header
           for future requests
```

---

## 🏗️ Project Structure

```
backend/
│
├── RUNNING CODE:
│   ├── main.py ................... [1000+ lines, FastAPI app]
│   ├── auth.py ................... [100+ lines, auth functions]
│   ├── roles.py .................. [80+ lines, role checks]
│   ├── database.py ............... [30+ lines, DB setup]
│   └── models.py ................. [200+ lines, ORM models]
│
├── SETUP & CONFIG:
│   ├── initialize_db.py .......... [150+ lines, auto setup]
│   ├── requirements.txt .......... [6 packages]
│   └── .env ...................... [configuration]
│
├── DOCUMENTATION:
│   ├── README.md ................. [Index of all docs]
│   ├── SETUP_INSTRUCTIONS.md ..... [⭐ START HERE]
│   ├── QUICK_REFERENCE.md ........ [API cheatsheet]
│   ├── DATABASE_SETUP.md ......... [Database details]
│   ├── SQLITE_MIGRATION_GUIDE.md . [What changed]
│   ├── MIGRATION_SUMMARY.md ...... [Overview]
│   └── COMPLETE_SUMMARY.md ....... [Everything]
│
└── DATABASE:
    └── dsa_portal.db ............ [SQLite file, ~50KB]
```

---

## ⏱️ Timeline

```
0:00 - 0:30   Install packages
              $ pip install -r requirements.txt

0:30 - 1:00   Create config & init database
              $ copy .env.example .env
              $ python initialize_db.py

1:00 - 1:30   Start server
              $ python main.py

1:30 ✅       READY TO USE!
              http://localhost:8000/docs
```

---

## 🎯 Common Actions

```
SETUP:
  pip install -r requirements.txt
  copy .env.example .env
  python initialize_db.py
  python main.py

TESTING:
  Open: http://localhost:8000/docs
  Click: "Try it out"
  Execute: Any endpoint

BACKUP:
  cp dsa_portal.db dsa_portal_backup.db

RESET:
  rm dsa_portal.db
  python initialize_db.py

TROUBLESHOOT:
  See: SETUP_INSTRUCTIONS.md#troubleshooting
```

---

## 📊 Endpoints Overview

```
ENDPOINTS:
──────────

PUBLIC:
  GET  /           Welcome message
  GET  /health     Health check

AUTH:
  POST /auth/signup    Register student
  POST /auth/login     Login

STUDENT:
  GET  /student/profile           Your profile
  POST /student/grievance         Submit grievance
  GET  /student/grievances        View your grievances

FACULTY:
  GET  /faculty/assigned-grievances      View assigned
  PUT  /faculty/grievance/{id}/status    Update status

ADMIN/DEAN:
  GET  /admin/all-grievances             View all
  GET  /admin/analytics                  Get metrics
  PUT  /admin/grievance/{id}/assign      Assign grievance
  PUT  /admin/grievance/{id}/reject      Reject grievance
  POST /admin/upload-students            Bulk upload
  GET  /admin/students                   Get all students
  GET  /admin/faculty                    Get all faculty
  GET  /admin/grievance-categories       Get categories
```

---

## 📈 Data Growth Estimate

```
Database Size Growth:

Starting: ~50 KB (empty)
+ 100 students: ~75 KB
+ 500 grievances: ~150 KB
+ 1000 comments: ~250 KB
+ 10,000 records: ~500 KB

SQLite limit: 280 TB theoretical
Practical limit: GB range for this app
```

---

## 🎓 Learning Path

```
DAY 1 - BASICS (1 hour)
├─ Read: SETUP_INSTRUCTIONS.md
├─ Do: Run 4 setup commands
└─ Test: API at http://localhost:8000/docs

DAY 2 - USAGE (1 hour)
├─ Read: QUICK_REFERENCE.md
├─ Test: 5-10 API endpoints
└─ Create: Admin & test users

DAY 3 - UNDERSTANDING (2 hours)
├─ Read: DATABASE_SETUP.md
├─ Review: models.py code
└─ Study: Database structure

DAY 4+ - DEVELOPMENT (ongoing)
├─ Add features
├─ Deploy
└─ Maintain
```

---

## ✅ Success Checklist

```
SETUP COMPLETE WHEN:
  ✅ Packages installed
  ✅ .env file created
  ✅ Database initialized
  ✅ Server running on port 8000
  ✅ API accessible at http://localhost:8000/docs
  ✅ dsa_portal.db file exists
  ✅ Can see Swagger UI documentation

FIRST USER CREATED WHEN:
  ✅ Admin account exists
  ✅ Can login with credentials
  ✅ Can see profile

READY FOR DEPLOYMENT WHEN:
  ✅ All above completed
  ✅ Student data uploaded
  ✅ Faculty accounts created
  ✅ API tested and working
  ✅ Database backed up
```

---

## 🚀 Next Steps

```
IMMEDIATE:
  → Go to: SETUP_INSTRUCTIONS.md
  → Run: 4 setup commands
  → Test: API at /docs

SHORT TERM (1-2 days):
  → Create admin user
  → Upload student data
  → Test all endpoints
  → Backup database

MEDIUM TERM (1-2 weeks):
  → Add missing features
  → Test with real data
  → Performance tuning
  → User training

LONG TERM (ongoing):
  → Monitor usage
  → Backup regularly
  → Add enhancements
  → Consider PostgreSQL migration
```

---

## 📞 Help Resources

```
STUCK? Check here:
  1. SETUP_INSTRUCTIONS.md (Troubleshooting section)
  2. QUICK_REFERENCE.md (Quick commands)
  3. http://localhost:8000/docs (API docs)
  4. DATABASE_SETUP.md (Database info)

EXTERNAL HELP:
  - FastAPI: https://fastapi.tiangolo.com
  - SQLAlchemy: https://docs.sqlalchemy.org
  - SQLite: https://www.sqlite.org
```

---

## 🎉 You're All Set!

**Status:** ✅ Everything Ready  
**Setup Time:** ~5 minutes  
**Next:** Read SETUP_INSTRUCTIONS.md  
**Questions?** Check documentation  

**Let's go! 🚀**

---

*Last Updated: December 23, 2025*
