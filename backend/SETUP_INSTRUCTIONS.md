# DSA Portal - SQLite Setup Instructions

Complete step-by-step guide to set up the SQLite database for the DSA Portal application.

## Overview

This application has been converted from **Supabase PostgreSQL** to **SQLite**. The setup process is simple and takes about 5 minutes.

---

## Step-by-Step Setup

### ✓ Step 1: Install Python Packages

Open PowerShell in the backend directory and run:

```powershell
pip install -r requirements.txt
```

**Expected output:**
```
Successfully installed fastapi-0.127.0 uvicorn-0.30.1 sqlalchemy-2.x.x bcrypt-4.x.x ...
```

**Packages installed:**
- fastapi - Web framework
- uvicorn - ASGI server
- sqlalchemy - Database ORM
- bcrypt - Password encryption
- python-dotenv - Environment config
- python-multipart - File uploads

---

### ✓ Step 2: Create Environment Configuration

Create a file named `.env` in the backend directory with this content:

```env
DATABASE_URL=sqlite:///./dsa_portal.db
DEBUG=True
HOST=0.0.0.0
PORT=8000
```

Or copy the example:
```powershell
copy .env.example .env
```

---

### ✓ Step 3: Initialize Database

Run the initialization script:

```powershell
python initialize_db.py
```

**Expected output:**
```
============================================================
DSA Portal - Database Initialization
============================================================
Creating database tables...
✓ Database tables created successfully!

Populating roles...
  ✓ Created role: student
  ✓ Created role: faculty
  ✓ Created role: admin
  ✓ Created role: dean

Populating departments...
  ✓ Created department: Computer Science (CS)
  ✓ Created department: Electronics (EC)
  ✓ Created department: Mechanical (ME)
  ✓ Created department: Electrical (EE)
  ✓ Created department: Civil (CV)
  ✓ Created department: Information Science (IS)
  ✓ Created department: Biotechnology (BT)

Populating grievance categories...
  ✓ Created category: Academic
  ✓ Created category: Hostel
  ✓ Created category: Financial
  ✓ Created category: Infrastructure
  ✓ Created category: Health & Wellness
  ✓ Created category: Other

============================================================
✓ Database initialization completed successfully!
============================================================

Next steps:
1. Create admin/faculty users via the API or manually
2. Upload student data via CSV
3. Start the application: python main.py
```

**What was created:**
- `dsa_portal.db` - SQLite database file
- 8 tables with all necessary schemas
- Default roles, departments, and grievance categories

---

### ✓ Step 4: Start the Application

Run the FastAPI server:

```powershell
python main.py
```

**Expected output:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Application startup complete
```

**API is now available at:** `http://localhost:8000`

**Swagger UI documentation:** `http://localhost:8000/docs`

---

## Additional Setup (Optional but Recommended)

### Create Admin User

Open a new PowerShell window and run Python script:

```powershell
python -c "
from database import SessionLocal
from models import Authority, Role
from auth import hash_password
import uuid

db = SessionLocal()

# Find Dean role
dean_role = db.query(Role).filter(Role.name == 'dean').first()

admin = Authority(
    id=str(uuid.uuid4()),
    email='dean.academics@rvce.edu.in',
    password_hash=hash_password('Dean@123'),
    name='Dean Academics',
    role_id=dean_role.id
)

db.add(admin)
db.commit()
print(f'✓ Admin user created!')
print(f'Email: {admin.email}')
print(f'User ID: {admin.id}')
db.close()
"
```

**Output example:**
```
✓ Admin user created!
Email: dean.academics@rvce.edu.in
User ID: 550e8400-e29b-41d4-a716-446655440000
```

### Create Faculty User

```powershell
python -c "
from database import SessionLocal
from models import Authority, Role, Department
from auth import hash_password
import uuid

db = SessionLocal()

# Find Faculty role and department
faculty_role = db.query(Role).filter(Role.name == 'faculty').first()
cs_dept = db.query(Department).filter(Department.code == 'CS').first()

faculty = Authority(
    id=str(uuid.uuid4()),
    email='faculty1@rvce.edu.in',
    password_hash=hash_password('Faculty@123'),
    name='Dr. Faculty One',
    role_id=faculty_role.id,
    department_id=cs_dept.id if cs_dept else None
)

db.add(faculty)
db.commit()
print(f'✓ Faculty user created!')
print(f'Email: {faculty.email}')
print(f'User ID: {faculty.id}')
db.close()
"
```

### Bulk Upload Students

Create a file `students.csv` with this content:

```csv
usn,name,department_id,branch,year
1RV19CS001,Neha Patel,1,CS,19
1RV19CS002,Rahul Kumar,1,CS,19
1RV19CS003,Priya Singh,1,CS,19
1RV19EC001,Amit Sharma,2,EC,19
1RV19EC002,Deepak Kumar,2,EC,19
1RV21IS001,Anjali Verma,6,IS,21
```

Then use the API to upload:

```powershell
# Get admin user ID (from the output above)
$admin_id = "550e8400-e29b-41d4-a716-446655440000"

# Upload CSV
curl -X POST "http://localhost:8000/admin/upload-students" `
  -H "Authorization: Bearer $admin_id" `
  -F "file=@students.csv"
```

**Expected response:**
```json
{
  "success": true,
  "message": "Uploaded 6/6 students",
  "inserted": 6,
  "total": 6,
  "errors": null
}
```

---

## Testing the API

### Test 1: Student Login

```powershell
# Open PowerShell and test login
$response = curl -X POST "http://localhost:8000/auth/login?email=nehap.cs19@rvce.edu.in&password=password" | ConvertFrom-Json
$response | ConvertTo-Json
```

### Test 2: Submit Grievance

```powershell
$token = "<student_user_id_from_login>"

curl -X POST "http://localhost:8000/student/grievance?title=WiFi%20Issue&description=WiFi%20not%20working" `
  -H "Authorization: Bearer $token"
```

### Test 3: View All Grievances (Admin)

```powershell
$admin_token = "<admin_user_id>"

curl -X GET "http://localhost:8000/admin/all-grievances" `
  -H "Authorization: Bearer $admin_token"
```

---

## Database Structure

### Main Tables

| Table | Purpose |
|-------|---------|
| `role` | User roles (student, faculty, admin, dean) |
| `department` | Academic departments |
| `student_master` | All enrolled students |
| `student_profile` | Student auth records |
| `authority` | Faculty, admin, dean accounts |
| `grievance` | Submitted grievances |
| `grievance_category` | Grievance types |
| `grievance_comment` | Comments on grievances |
| `grievance_attachment` | File uploads |

### Database File Location

```
backend/dsa_portal.db
```

This is a single SQLite database file. To backup:

```powershell
Copy-Item dsa_portal.db dsa_portal_backup.db
```

To restore:

```powershell
Copy-Item dsa_portal_backup.db dsa_portal.db
```

---

## API Endpoints Reference

### Authentication
| Method | Endpoint | Body |
|--------|----------|------|
| POST | `/auth/signup` | email, password, name |
| POST | `/auth/login` | email, password |

### Student
| Method | Endpoint | Auth Required |
|--------|----------|---------------|
| GET | `/student/profile` | Yes |
| POST | `/student/grievance` | Yes |
| GET | `/student/grievances` | Yes |

### Faculty
| Method | Endpoint | Auth Required |
|--------|----------|---------------|
| GET | `/faculty/assigned-grievances` | Yes |
| PUT | `/faculty/grievance/{id}/status` | Yes |

### Admin/Dean
| Method | Endpoint | Auth Required |
|--------|----------|---------------|
| GET | `/admin/all-grievances` | Yes |
| GET | `/admin/analytics` | Yes |
| PUT | `/admin/grievance/{id}/assign` | Yes |
| PUT | `/admin/grievance/{id}/reject` | Yes |
| POST | `/admin/upload-students` | Yes |
| GET | `/admin/students` | Yes |
| GET | `/admin/faculty` | Yes |
| GET | `/admin/grievance-categories` | Yes |

---

## Troubleshooting

### Problem: "ModuleNotFoundError: No module named 'fastapi'"

**Solution:** Install requirements
```powershell
pip install -r requirements.txt
```

---

### Problem: "sqlite3.OperationalError: unable to open database file"

**Solution:** Check that `.env` file exists and `DATABASE_URL` is correct
```powershell
cat .env
# Should show: DATABASE_URL=sqlite:///./dsa_portal.db
```

---

### Problem: "No such table: student_profile"

**Solution:** Run initialization script
```powershell
python initialize_db.py
```

---

### Problem: "Invalid authorization" on API calls

**Solution:** Include the token correctly in header
```powershell
# Correct format
curl -X GET "http://localhost:8000/student/profile" `
  -H "Authorization: Bearer <user_id>"

# Wrong format (missing "Bearer")
curl -X GET "http://localhost:8000/student/profile" `
  -H "Authorization: <user_id>"
```

---

### Problem: Login fails with correct email/password

**Solution:** Verify user exists in database
```powershell
python -c "
from database import SessionLocal
from models import StudentProfile, Authority

db = SessionLocal()

student = db.query(StudentProfile).filter(StudentProfile.email == 'nehap.cs19@rvce.edu.in').first()
if student:
    print(f'✓ Student found: {student.email}')
else:
    print('✗ Student not found')

authority = db.query(Authority).filter(Authority.email == 'dean.academics@rvce.edu.in').first()
if authority:
    print(f'✓ Admin found: {authority.email}')
else:
    print('✗ Admin not found')

db.close()
"
```

---

## Performance Notes

SQLite is suitable for:
- ✓ Development and testing
- ✓ Small deployments (< 100 users)
- ✓ Learning and prototyping
- ✓ Local deployments

For production with large scale:
- ✗ Consider migrating to PostgreSQL
- ✗ Same code works, just change `DATABASE_URL` to PostgreSQL connection string

---

## Support & Documentation

- **API Docs** (when running): http://localhost:8000/docs
- **FastAPI Tutorial**: https://fastapi.tiangolo.com/tutorial
- **SQLAlchemy ORM**: https://docs.sqlalchemy.org
- **SQLite**: https://www.sqlite.org

---

## Complete Checklist

- [ ] Python 3.8+ installed
- [ ] `pip install -r requirements.txt` completed
- [ ] `.env` file created
- [ ] `python initialize_db.py` completed
- [ ] `dsa_portal.db` file created
- [ ] `python main.py` running on port 8000
- [ ] API accessible at http://localhost:8000/docs
- [ ] (Optional) Admin user created
- [ ] (Optional) Student data uploaded

---

**You're all set! The SQLite database is ready to use.** 🎉

For detailed information, see:
- [DATABASE_SETUP.md](DATABASE_SETUP.md) - Comprehensive database guide
- [SQLITE_MIGRATION_GUIDE.md](SQLITE_MIGRATION_GUIDE.md) - Migration overview
