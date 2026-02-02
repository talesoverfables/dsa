# DSA Portal - SQLite Quick Reference Card

## 🚀 Quick Start (Copy & Paste)

```bash
# Terminal 1: Setup
pip install -r requirements.txt
copy .env.example .env
python initialize_db.py
python main.py

# Terminal 2: Test API
curl http://localhost:8000/docs
```

**Done!** API running at: http://localhost:8000/docs

---

## 📋 API Endpoints Cheatsheet

### Authentication
```bash
# Sign up student
POST /auth/signup?email=name.cs19@rvce.edu.in&password=pwd&name=Name

# Login
POST /auth/login?email=name.cs19@rvce.edu.in&password=pwd
# Returns: { access_token: "user_id", user_id: "..." }
```

### Student Operations
```bash
# Get your profile
GET /student/profile
Authorization: Bearer <user_id>

# Submit grievance
POST /student/grievance?title=WiFi&description=Not%20working
Authorization: Bearer <user_id>

# View your grievances
GET /student/grievances
Authorization: Bearer <user_id>
```

### Faculty/Admin Operations
```bash
# View assigned grievances (faculty)
GET /faculty/assigned-grievances
Authorization: Bearer <faculty_id>

# View all grievances (admin)
GET /admin/all-grievances
Authorization: Bearer <admin_id>

# Get analytics
GET /admin/analytics
Authorization: Bearer <admin_id>

# Upload students CSV
POST /admin/upload-students
Authorization: Bearer <admin_id>
File: students.csv

# Get all students
GET /admin/students
Authorization: Bearer <admin_id>
```

---

## 🗄️ Database Tables at a Glance

```
role
├─ id (PK)
├─ name (student/faculty/admin/dean)
└─ created_at

department
├─ id (PK)
├─ name (unique)
├─ code
└─ created_at

student_master (bulk uploaded)
├─ id (PK)
├─ usn (unique)
├─ name
├─ email
├─ department_id (FK)
├─ branch
├─ year
├─ created_at
└─ updated_at

student_profile (linked to auth)
├─ id (PK, auth user id)
├─ usn (FK)
├─ email (unique)
├─ password_hash
├─ created_at
└─ updated_at

authority (faculty/admin/dean)
├─ id (PK, auth user id)
├─ email (unique)
├─ password_hash
├─ name
├─ role_id (FK)
├─ department_id (FK)
├─ created_at
└─ updated_at

grievance
├─ id (PK)
├─ student_id (FK)
├─ title
├─ description
├─ category_id (FK)
├─ status
├─ assigned_to (FK)
├─ priority
├─ created_at
├─ updated_at
├─ resolved_at
└─ resolution_notes

grievance_category
├─ id (PK)
├─ name (unique)
├─ description
└─ created_at

grievance_comment
├─ id (PK)
├─ grievance_id (FK)
├─ user_id
├─ comment
├─ is_internal
└─ created_at

grievance_attachment
├─ id (PK)
├─ grievance_id (FK)
├─ file_name
├─ file_path
├─ file_size
├─ uploaded_by
└─ created_at
```

---

## 🔐 User Credentials Format

### Create Admin (Python)
```python
from database import SessionLocal
from models import Authority, Role
from auth import hash_password
import uuid

db = SessionLocal()
dean_role = db.query(Role).filter(Role.name == "dean").first()
admin = Authority(
    id=str(uuid.uuid4()),
    email="dean.academics@rvce.edu.in",
    password_hash=hash_password("SecurePassword123"),
    name="Dean Academics",
    role_id=dean_role.id
)
db.add(admin)
db.commit()
print(f"User ID: {admin.id}")
db.close()
```

### CSV Format for Bulk Upload
```csv
usn,name,department_id,branch,year
1RV19CS001,John Doe,1,CS,19
1RV19CS002,Jane Smith,1,CS,19
1RV19EC001,Amit Patel,2,EC,19
```

---

## 💾 Database Backup/Restore

```bash
# Backup
cp dsa_portal.db dsa_portal_backup.db

# Restore
cp dsa_portal_backup.db dsa_portal.db
```

---

## 🛠️ Troubleshooting One-Liners

```bash
# Install packages
pip install -r requirements.txt

# Initialize database
python initialize_db.py

# Check if database file exists
ls -la dsa_portal.db

# List all students
python -c "from database import SessionLocal; from models import StudentProfile; db = SessionLocal(); print([s.email for s in db.query(StudentProfile).all()]); db.close()"

# Check database size
ls -lh dsa_portal.db

# Verify roles created
python -c "from database import SessionLocal; from models import Role; db = SessionLocal(); roles = db.query(Role).all(); print([r.name for r in roles]); db.close()"
```

---

## 📁 Important Files

| File | Purpose |
|------|---------|
| `dsa_portal.db` | SQLite database (created by init_db.py) |
| `.env` | Configuration (create from .env.example) |
| `main.py` | FastAPI application |
| `models.py` | Database models (ORM) |
| `auth.py` | Authentication & password handling |
| `database.py` | Database connection setup |
| `initialize_db.py` | Setup script |

---

## 🌐 Common URLs

| URL | Purpose |
|-----|---------|
| `http://localhost:8000` | API root |
| `http://localhost:8000/docs` | Swagger UI (interactive docs) |
| `http://localhost:8000/redoc` | ReDoc (alternative docs) |
| `http://localhost:8000/health` | Health check |

---

## 📝 File Upload Example

```bash
# Create CSV file
cat > students.csv << EOF
usn,name,department_id,branch,year
1RV19CS001,Student One,1,CS,19
1RV19CS002,Student Two,1,CS,19
EOF

# Upload
curl -X POST "http://localhost:8000/admin/upload-students" \
  -H "Authorization: Bearer <admin_user_id>" \
  -F "file=@students.csv"
```

---

## ⚙️ Configuration (.env)

```env
# Required
DATABASE_URL=sqlite:///./dsa_portal.db

# Optional
DEBUG=True
HOST=0.0.0.0
PORT=8000
LOG_LEVEL=INFO
```

---

## 🔄 Common Workflows

### Workflow 1: Setup New System
```bash
pip install -r requirements.txt
cp .env.example .env
python initialize_db.py
python main.py
# → Create admin user → Upload students → Ready!
```

### Workflow 2: User Login → Submit Grievance
```bash
# 1. Login
curl -X POST "http://localhost:8000/auth/login?email=student@rvce.edu.in&password=pwd"
# Get: user_id

# 2. Submit grievance
curl -X POST "http://localhost:8000/student/grievance?title=Grievance&description=Details" \
  -H "Authorization: Bearer <user_id>"

# 3. View grievance
curl -X GET "http://localhost:8000/student/grievances" \
  -H "Authorization: Bearer <user_id>"
```

### Workflow 3: Admin Review → Assign → Resolve
```bash
# 1. Get all grievances
curl -X GET "http://localhost:8000/admin/all-grievances" \
  -H "Authorization: Bearer <admin_id>"

# 2. Assign to faculty
curl -X PUT "http://localhost:8000/admin/grievance/1/assign?faculty_id=<faculty_id>" \
  -H "Authorization: Bearer <admin_id>"

# 3. Faculty updates status
curl -X PUT "http://localhost:8000/faculty/grievance/1/status?status=resolved" \
  -H "Authorization: Bearer <faculty_id>"
```

---

## 🐛 Error Messages Quick Fix

| Error | Fix |
|-------|-----|
| `No module named 'sqlalchemy'` | `pip install -r requirements.txt` |
| `No such table: student_profile` | `python initialize_db.py` |
| `unable to open database file` | Check `.env`, run `initialize_db.py` |
| `Invalid authorization` | Add header: `Authorization: Bearer <user_id>` |
| `Unauthorized: User not found` | Create user first, or use correct user_id |

---

## 📊 Status Values

Grievance statuses:
- `submitted` - Initial state
- `assigned` - Assigned to faculty
- `in-progress` - Being handled
- `resolved` - Issue resolved
- `rejected` - Grievance rejected

---

## 👥 Role Permissions

| Action | Student | Faculty | Admin | Dean |
|--------|---------|---------|-------|------|
| View own grievances | ✓ | - | - | - |
| Submit grievance | ✓ | - | - | - |
| View assigned grievances | - | ✓ | - | - |
| Update status | - | ✓ | - | - |
| View all grievances | - | - | ✓ | ✓ |
| Assign grievance | - | - | - | ✓ |
| Reject grievance | - | - | - | ✓ |
| Upload students | - | - | - | ✓ |

---

## 💡 Tips & Tricks

1. **Auto-reload during development:**
   ```bash
   uvicorn main:app --reload
   ```

2. **View all tables:**
   ```python
   from models import Base
   for table in Base.metadata.tables:
       print(table)
   ```

3. **Count records:**
   ```python
   from database import SessionLocal
   from models import Grievance
   db = SessionLocal()
   print(f"Total grievances: {db.query(Grievance).count()}")
   db.close()
   ```

4. **Reset database:**
   ```bash
   rm dsa_portal.db
   python initialize_db.py
   ```

5. **Run in production:**
   ```bash
   gunicorn main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker
   ```

---

## 📚 Documentation Links

- **[SETUP_INSTRUCTIONS.md](SETUP_INSTRUCTIONS.md)** - Step-by-step setup
- **[DATABASE_SETUP.md](DATABASE_SETUP.md)** - Database details
- **[SQLITE_MIGRATION_GUIDE.md](SQLITE_MIGRATION_GUIDE.md)** - Migration overview
- **[MIGRATION_SUMMARY.md](MIGRATION_SUMMARY.md)** - Summary of changes
- **[API Docs](http://localhost:8000/docs)** - Interactive API documentation

---

**Need help?** Check the troubleshooting section or API docs at http://localhost:8000/docs

**Last Updated:** December 23, 2025  
**Status:** ✓ Ready to Deploy
