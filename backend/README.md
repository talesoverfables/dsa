# DSA Portal - Documentation Index

## 📖 Start Here

**New to this project?** Start with [SETUP_INSTRUCTIONS.md](SETUP_INSTRUCTIONS.md) - it has everything you need to get started in 5 minutes.

---

## 📚 Documentation Files

### Quick Setup (5 minutes)
- **[SETUP_INSTRUCTIONS.md](SETUP_INSTRUCTIONS.md)** ⭐ **START HERE**
  - Step-by-step setup guide
  - Copy-paste commands
  - Troubleshooting section
  - Testing the API

### Quick Reference (Cheatsheet)
- **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)** 📋 **API CHEATSHEET**
  - API endpoints reference
  - Database table structure
  - Common workflows
  - One-liner commands

### Detailed Guides
- **[DATABASE_SETUP.md](DATABASE_SETUP.md)** 🗄️ **DATABASE DETAILS**
  - Complete table descriptions
  - Schema information
  - Advanced setup options
  - Performance tips

- **[SQLITE_MIGRATION_GUIDE.md](SQLITE_MIGRATION_GUIDE.md)** 🔄 **MIGRATION DETAILS**
  - What changed from Supabase
  - File structure overview
  - User management guide
  - Feature differences

### Summary Documents
- **[MIGRATION_SUMMARY.md](MIGRATION_SUMMARY.md)** ✓ **OVERVIEW**
  - What was changed
  - Migration status
  - Quick reference table
  - Next steps

---

## 🚀 Quick Start (90 seconds)

```bash
# 1. Install packages
pip install -r requirements.txt

# 2. Create config
copy .env.example .env

# 3. Initialize database
python initialize_db.py

# 4. Start server
python main.py
```

**API Documentation:** http://localhost:8000/docs

---

## 🎯 Common Tasks

### "I just want to get started"
→ Read [SETUP_INSTRUCTIONS.md](SETUP_INSTRUCTIONS.md)

### "I need API examples"
→ Check [QUICK_REFERENCE.md](QUICK_REFERENCE.md)

### "I want to understand the database"
→ See [DATABASE_SETUP.md](DATABASE_SETUP.md)

### "I want to know what changed"
→ Review [SQLITE_MIGRATION_GUIDE.md](SQLITE_MIGRATION_GUIDE.md)

### "I need a quick overview"
→ Read [MIGRATION_SUMMARY.md](MIGRATION_SUMMARY.md)

### "I'm stuck/have questions"
→ Check [SETUP_INSTRUCTIONS.md#troubleshooting](SETUP_INSTRUCTIONS.md#troubleshooting)

---

## 📂 File Structure

```
backend/
│
├── 📄 Core Application Files
│   ├── main.py                    # FastAPI application
│   ├── auth.py                    # Authentication & passwords
│   ├── roles.py                   # Role-based access control
│   ├── database.py                # Database configuration
│   └── models.py                  # Database models (ORM)
│
├── 🔧 Setup & Configuration
│   ├── initialize_db.py           # Database initialization
│   ├── requirements.txt           # Python dependencies
│   ├── .env.example              # Configuration template
│   └── .env                      # (Create from template)
│
├── 📚 Documentation
│   ├── README.md                 # This file (INDEX)
│   ├── SETUP_INSTRUCTIONS.md     # ⭐ START HERE
│   ├── QUICK_REFERENCE.md        # API cheatsheet
│   ├── DATABASE_SETUP.md         # Database details
│   ├── SQLITE_MIGRATION_GUIDE.md # Migration overview
│   └── MIGRATION_SUMMARY.md      # Summary
│
├── 💾 Database (Created by init)
│   └── dsa_portal.db             # SQLite database file
│
└── 🏗️ Other
    ├── __pycache__/              # Python cache
    └── repo/                      # Virtual environment
```

---

## 🔍 Documentation Hierarchy

```
You are here: README.md (INDEX)
    ↓
Choose your path:
    ├─ New to project? → SETUP_INSTRUCTIONS.md ⭐
    ├─ Need API examples? → QUICK_REFERENCE.md
    ├─ Want database info? → DATABASE_SETUP.md
    ├─ Want migration details? → SQLITE_MIGRATION_GUIDE.md
    └─ Want overview? → MIGRATION_SUMMARY.md
```

---

## 📊 Comparison: Supabase → SQLite

| Aspect | Before (Supabase) | After (SQLite) |
|--------|-------------------|----------------|
| Database | Remote PostgreSQL | Local SQLite |
| Auth | Supabase Auth API | bcrypt hashing |
| Cost | Paid service | Free |
| Setup | API keys required | Just run script |
| Scale | High | Medium (good for dev/test) |
| Deployment | Cloud-based | Anywhere (single file) |
| **Best for** | Production | Development & Testing |

---

## ✅ Verification Checklist

After setup, verify everything works:

- [ ] Python packages installed (`pip install -r requirements.txt`)
- [ ] `.env` file created
- [ ] Database initialized (`python initialize_db.py`)
- [ ] Server runs (`python main.py`)
- [ ] API accessible (http://localhost:8000/docs)
- [ ] Can see Swagger UI
- [ ] Database file exists (`dsa_portal.db`)

---

## 🆘 Troubleshooting Guide

| Problem | Solution | Details |
|---------|----------|---------|
| Missing modules | Install requirements | [SETUP_INSTRUCTIONS.md#step-1](SETUP_INSTRUCTIONS.md#step-1-install-python-packages) |
| No database | Run init script | [SETUP_INSTRUCTIONS.md#step-3](SETUP_INSTRUCTIONS.md#step-3-initialize-database) |
| API not working | Check auth headers | [QUICK_REFERENCE.md](QUICK_REFERENCE.md#-common-urls) |
| Can't login | Create user first | [SETUP_INSTRUCTIONS.md#create-admin-user](SETUP_INSTRUCTIONS.md#create-admin-user) |
| More issues | Full troubleshooting | [SETUP_INSTRUCTIONS.md#troubleshooting](SETUP_INSTRUCTIONS.md#troubleshooting) |

---

## 🎓 Learning Path

### Level 1: Basic Setup (5 min)
1. Read: [SETUP_INSTRUCTIONS.md](SETUP_INSTRUCTIONS.md)
2. Run: 4 commands from quick start
3. Test: Swagger UI at http://localhost:8000/docs

### Level 2: Using the API (10 min)
1. Read: [QUICK_REFERENCE.md](QUICK_REFERENCE.md)
2. Try: 3-4 API endpoints
3. Understand: Request/response format

### Level 3: Database Understanding (15 min)
1. Read: [DATABASE_SETUP.md](DATABASE_SETUP.md)
2. Check: Table structures
3. Try: Query examples with Python

### Level 4: Full System Understanding (30 min)
1. Read: [SQLITE_MIGRATION_GUIDE.md](SQLITE_MIGRATION_GUIDE.md)
2. Review: Code in models.py, main.py
3. Understand: How it all connects

---

## 💻 System Requirements

- Python 3.8+
- SQLite3 (comes with Python)
- ~200MB disk space (for packages)
- ~10MB for database (grows with data)

---

## 📞 Support Resources

### Documentation
- [FastAPI Docs](https://fastapi.tiangolo.com)
- [SQLAlchemy Docs](https://docs.sqlalchemy.org)
- [SQLite Reference](https://www.sqlite.org/docs.html)
- [Bcrypt Usage](https://pypi.org/project/bcrypt)

### Internal Docs
- [QUICK_REFERENCE.md](QUICK_REFERENCE.md) - Copy-paste commands
- [DATABASE_SETUP.md](DATABASE_SETUP.md) - Database details
- [SETUP_INSTRUCTIONS.md](SETUP_INSTRUCTIONS.md) - Step-by-step guide

---

## 📋 Files Overview

### Application Code (Don't modify unless you know what you're doing)
- `main.py` - API endpoints
- `auth.py` - User authentication
- `roles.py` - Permission checking
- `models.py` - Database structure
- `database.py` - Database connection

### Configuration (Modify as needed)
- `.env` - Environment settings
- `requirements.txt` - Package versions

### Setup (Run once)
- `initialize_db.py` - Creates tables and initial data

### Data (Generated)
- `dsa_portal.db` - Your database file (backup this!)

### Documentation (Read before using)
- `SETUP_INSTRUCTIONS.md` - How to set up
- `QUICK_REFERENCE.md` - API commands
- `DATABASE_SETUP.md` - Database info
- `*.md` files - Various guides

---

## 🎯 Next Steps

1. **First time?** → Go to [SETUP_INSTRUCTIONS.md](SETUP_INSTRUCTIONS.md)
2. **Ready to test API?** → Check [QUICK_REFERENCE.md](QUICK_REFERENCE.md)
3. **Want details?** → Read [DATABASE_SETUP.md](DATABASE_SETUP.md)
4. **Troubleshooting?** → See [SETUP_INSTRUCTIONS.md#troubleshooting](SETUP_INSTRUCTIONS.md#troubleshooting)

---

## 📝 Quick Commands Reference

```bash
# Setup (one time)
pip install -r requirements.txt
copy .env.example .env
python initialize_db.py

# Run application
python main.py

# API access
http://localhost:8000/docs     # Interactive docs
http://localhost:8000/redoc    # Alternative docs
http://localhost:8000/         # API root

# Backup database
cp dsa_portal.db dsa_portal_backup.db

# Reset database
rm dsa_portal.db
python initialize_db.py
```

---

## ✨ Key Features

✅ **SQLite Database** - No external services needed  
✅ **FastAPI Framework** - Modern Python web framework  
✅ **SQLAlchemy ORM** - Type-safe database operations  
✅ **Bcrypt Security** - Industry-standard password hashing  
✅ **Swagger UI** - Interactive API documentation  
✅ **Role-Based Access** - Student, Faculty, Admin, Dean  
✅ **File Uploads** - CSV student imports  
✅ **Analytics** - Grievance metrics and reporting  

---

## 🚀 Status

✅ **Migration Complete**  
✅ **All Features Working**  
✅ **Ready for Development**  
✅ **Production Ready** (with considerations)  

**Last Updated:** December 23, 2025

---

## Quick Navigation

- 📖 **Getting Started** → [SETUP_INSTRUCTIONS.md](SETUP_INSTRUCTIONS.md)
- 📋 **API Reference** → [QUICK_REFERENCE.md](QUICK_REFERENCE.md)
- 🗄️ **Database Info** → [DATABASE_SETUP.md](DATABASE_SETUP.md)
- 🔄 **Migration Details** → [SQLITE_MIGRATION_GUIDE.md](SQLITE_MIGRATION_GUIDE.md)
- ✓ **Summary** → [MIGRATION_SUMMARY.md](MIGRATION_SUMMARY.md)

**👉 Start with [SETUP_INSTRUCTIONS.md](SETUP_INSTRUCTIONS.md) if this is your first time!**
