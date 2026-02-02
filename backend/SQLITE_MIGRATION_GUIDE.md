# SQLite Migration Complete ✓

This guide explains how to set up and use the SQLite database for the DSA Portal application.

## What Changed

The application has been converted from **Supabase (PostgreSQL)** to **SQLite** with the following updates:

### Modified Files:
1. **database.py** - Changed to SQLite configuration
2. **auth.py** - Updated authentication to use SQLite with bcrypt password hashing
3. **roles.py** - Updated role management to use SQLite queries
4. **main.py** - Replaced all Supabase API calls with SQLAlchemy ORM queries
5. **models.py** - Complete rewrite with SQLAlchemy ORM models
6. **requirements.txt** - Removed Supabase, added bcrypt and python-multipart

### New Files:
1. **initialize_db.py** - Automated database initialization script
2. **DATABASE_SETUP.md** - Detailed setup documentation
3. **.env.example** - Example environment configuration

## Quick Start (4 Steps)

### Step 1: Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

**Installed packages:**
- `fastapi` - Web framework
- `uvicorn` - ASGI server
- `sqlalchemy` - ORM
- `bcrypt` - Password hashing
- `python-dotenv` - Environment variables
- `python-multipart` - File uploads

### Step 2: Create Environment File

Copy the example file:

```bash
cp .env.example .env
```

The `.env` file should contain:

```env
DATABASE_URL=sqlite:///./dsa_portal.db
DEBUG=True
```

### Step 3: Initialize Database

Run the initialization script:

```bash
python initialize_db.py
```

This will:
- ✓ Create all database tables
- ✓ Create default user roles (student, faculty, admin, dean)
- ✓ Create departments (CS, EC, ME, EE, CV, IS, BT)
- ✓ Create grievance categories (Academic, Hostel, Financial, etc.)

### Step 4: Start the Application

```bash
python main.py
```

Or with uvicorn directly:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

API Documentation: http://localhost:8000/docs

---

## Database Structure

### Core Tables

#### **student_master**
Contains all enrolled students. Populated via CSV bulk upload.

```
Columns: id, usn (Unique Student Number), name, email, department_id, branch, year
```

#### **student_profile**
Links authentication with student records.

```
Columns: id (auth user), usn (FK), email, password_hash
```

#### **authority**
Faculty, admin, and dean accounts.

```
Columns: id (auth user), email, password_hash, name, role_id (FK), department_id (FK)
```

#### **grievance**
Main grievance records submitted by students.

```
Columns: id, student_id (FK), title, description, category_id (FK), status, 
assigned_to (FK), priority, created_at, updated_at, resolved_at, resolution_notes
```

#### **grievance_category**
Categories for grievance classification.

```
Columns: id, name (Unique), description
```

#### **role**
User roles in the system.

```
Columns: id, name (student/faculty/admin/dean)
```

#### **department**
Academic departments.

```
Columns: id, name (Unique), code
```

#### **grievance_comment**
Comments and notes on grievances.

```
Columns: id, grievance_id (FK), user_id, comment, is_internal, created_at
```

#### **grievance_attachment**
File attachments for grievances.

```
Columns: id, grievance_id (FK), file_name, file_path, file_size, uploaded_by, created_at
```

---

## API Endpoints

### Authentication
- `POST /auth/signup` - Register new student
- `POST /auth/login` - Login with credentials

### Student Endpoints
- `GET /student/profile` - Get student profile
- `POST /student/grievance` - Submit grievance
- `GET /student/grievances` - View own grievances

### Faculty Endpoints
- `GET /faculty/assigned-grievances` - View assigned grievances
- `PUT /faculty/grievance/{id}/status` - Update grievance status

### Admin/Dean Endpoints
- `GET /admin/all-grievances` - View all grievances
- `GET /admin/analytics` - Get analytics
- `PUT /admin/grievance/{id}/assign` - Assign grievance
- `PUT /admin/grievance/{id}/reject` - Reject grievance
- `POST /admin/upload-students` - Bulk upload students
- `GET /admin/students` - Get all students
- `GET /admin/faculty` - Get all faculty
- `GET /admin/grievance-categories` - Get categories

---

## Bulk Upload Students

Create a CSV file (`students.csv`):

```csv
usn,name,department_id,branch,year
1RV19CS001,Neha Patel,1,CS,19
1RV19CS002,Rahul Kumar,1,CS,19
1RV19EC001,Priya Sharma,2,EC,19
1RV21IS001,Amit Singh,6,IS,21
```

Upload via API:

```bash
curl -X POST "http://localhost:8000/admin/upload-students" \
  -H "Authorization: Bearer <admin_user_id>" \
  -F "file=@students.csv"
```

---

## User Management

### Create Admin User (Python)

```python
from database import SessionLocal
from models import Authority, Role
from auth import hash_password
import uuid

db = SessionLocal()

# Find Dean role
dean_role = db.query(Role).filter(Role.name == "dean").first()

admin = Authority(
    id=str(uuid.uuid4()),
    email="dean.academics@rvce.edu.in",
    password_hash=hash_password("secure_password"),
    name="Dean Academics",
    role_id=dean_role.id
)

db.add(admin)
db.commit()
print(f"Admin created! User ID: {admin.id}")
db.close()
```

### Create Faculty User (Python)

```python
from database import SessionLocal
from models import Authority, Role, Department
from auth import hash_password
import uuid

db = SessionLocal()

# Find Faculty role and department
faculty_role = db.query(Role).filter(Role.name == "faculty").first()
cs_dept = db.query(Department).filter(Department.code == "CS").first()

faculty = Authority(
    id=str(uuid.uuid4()),
    email="faculty1@rvce.edu.in",
    password_hash=hash_password("secure_password"),
    name="Dr. Faculty One",
    role_id=faculty_role.id,
    department_id=cs_dept.id if cs_dept else None
)

db.add(faculty)
db.commit()
print(f"Faculty created! User ID: {faculty.id}")
db.close()
```

---

## Authentication Flow

The application uses **token-based authentication** with bcrypt password hashing:

1. **Signup**: User registers with email and password
   - Password is hashed using bcrypt
   - User ID (UUID) is generated
   - Student record is linked via USN

2. **Login**: User submits email and password
   - Password is verified against stored hash
   - User ID is returned as access token
   - Send `Authorization: Bearer <user_id>` header in requests

3. **Authorization**: Check user role and permissions
   - Token (user ID) is used to look up user in database
   - User type (student/faculty/admin/dean) is determined
   - Endpoints check role-based access control

---

## Database File Location

The SQLite database is stored as a single file:

```
backend/dsa_portal.db
```

### Backup Database

```bash
cp dsa_portal.db dsa_portal_backup.db
```

### Restore Database

```bash
cp dsa_portal_backup.db dsa_portal.db
```

---

## Troubleshooting

### Issue: "No module named 'sqlalchemy'"

**Solution**: Install dependencies
```bash
pip install -r requirements.txt
```

### Issue: "Database file not found"

**Solution**: Run initialization
```bash
python initialize_db.py
```

### Issue: "Foreign key constraint failed"

**Solution**: This shouldn't occur with SQLAlchemy ORM. Check that referenced records exist before inserting.

### Issue: "Invalid authorization token"

**Solution**: Ensure the token (user ID) is correctly passed in the `Authorization: Bearer` header.

### Issue: Login fails with correct credentials

**Solution**: Check that the user exists in the database and password was set correctly. Verify using Python:

```python
from database import SessionLocal
from models import StudentProfile
from auth import verify_password

db = SessionLocal()
user = db.query(StudentProfile).filter(StudentProfile.email == "email@rvce.edu.in").first()
if user:
    print(f"User found: {user.email}")
    print(f"Password matches: {verify_password('password', user.password_hash)}")
else:
    print("User not found")
db.close()
```

---

## Performance Optimization

For production deployments with large datasets:

1. **Add Database Indexes** (already included in models)
2. **Enable SQLite WAL Mode**:

```python
from sqlalchemy import event, create_engine

engine = create_engine("sqlite:///./dsa_portal.db")

@event.listens_for(engine, "connect")
def set_sqlite_pragma(dbapi_conn, connection_record):
    cursor = dbapi_conn.cursor()
    cursor.execute("PRAGMA journal_mode=WAL")
    cursor.close()
```

3. **Consider PostgreSQL for Better Scalability**:
   - For production, migrate to PostgreSQL
   - Change `DATABASE_URL` in `.env` to PostgreSQL connection string
   - All SQLAlchemy code remains the same

---

## File Structure

```
backend/
├── main.py                    # FastAPI application
├── auth.py                    # Authentication functions
├── roles.py                   # Role-based access control
├── database.py                # Database configuration
├── models.py                  # SQLAlchemy ORM models
├── initialize_db.py           # Database initialization script
├── requirements.txt           # Python dependencies
├── DATABASE_SETUP.md          # Detailed setup guide
├── .env.example               # Environment file template
├── .env                       # Environment configuration (create from .env.example)
├── dsa_portal.db              # SQLite database (created automatically)
└── __pycache__/               # Python cache

repo/                         # Virtual environment (from workspace structure)
```

---

## Key Differences from Supabase

| Feature | Supabase | SQLite |
|---------|----------|--------|
| **Auth** | Supabase Auth API | bcrypt + password_hash in database |
| **Database** | PostgreSQL (remote) | SQLite (local file) |
| **Queries** | REST API | SQLAlchemy ORM |
| **Password** | Managed by Supabase | bcrypt hashing |
| **Scalability** | High (cloud) | Limited (local) |
| **Cost** | Paid tier needed | Free (local) |
| **Setup Time** | Minutes | Minutes |
| **Best For** | Production apps | Development, testing, small deployments |

---

## Support & Documentation

- **FastAPI Docs**: https://fastapi.tiangolo.com
- **SQLAlchemy Docs**: https://docs.sqlalchemy.org
- **SQLite Docs**: https://www.sqlite.org/docs.html
- **Bcrypt**: https://pypi.org/project/bcrypt/

---

## Next Steps

1. ✓ Install dependencies
2. ✓ Create `.env` file
3. ✓ Run `initialize_db.py`
4. ✓ Start application
5. Create admin/faculty accounts
6. Upload student data
7. Test API endpoints

Enjoy your SQLite-based DSA Portal!
