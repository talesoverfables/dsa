# SQLite Database Setup Guide

This document provides step-by-step instructions to set up the SQLite database for the DSA Portal application.

## Prerequisites

- Python 3.8+
- SQLite3 (usually comes with Python)
- All required packages installed: `pip install -r requirements.txt`

## Database Setup Steps

### Step 1: Install Dependencies

```bash
pip install -r requirements.txt
```

**Required packages:**
- `fastapi` - Web framework
- `uvicorn` - ASGI server
- `python-dotenv` - Environment variable management
- `sqlalchemy` - ORM and database toolkit
- `bcrypt` - Password hashing
- `python-multipart` - File upload support

### Step 2: Configure Environment Variables

Create a `.env` file in the backend directory with the following content:

```env
# Database configuration
DATABASE_URL=sqlite:///./dsa_portal.db

# Server configuration (optional)
DEBUG=True
```

### Step 3: Initialize Database Tables

The database tables will be automatically created when the FastAPI application starts for the first time. The `init_db()` function in `database.py` will create all tables defined in `models.py`.

Alternatively, you can manually initialize the database using Python:

```bash
python -c "from database import init_db; init_db(); print('Database tables created successfully!')"
```

### Step 4: Populate Initial Data

#### Create Departments (Required)

```python
from database import SessionLocal
from models import Department

db = SessionLocal()

departments = [
    Department(name="Computer Science", code="CS"),
    Department(name="Electronics", code="EC"),
    Department(name="Mechanical", code="ME"),
    Department(name="Electrical", code="EE"),
    Department(name="Civil", code="CV"),
    Department(name="Information Science", code="IS"),
    Department(name="Biotechnology", code="BT")
]

for dept in departments:
    db.add(dept)

db.commit()
db.close()
print("Departments created successfully!")
```

#### Create User Roles (Required)

```python
from database import SessionLocal
from models import Role

db = SessionLocal()

roles = [
    Role(name="student"),
    Role(name="faculty"),
    Role(name="admin"),
    Role(name="dean")
]

for role in roles:
    db.add(role)

db.commit()
db.close()
print("Roles created successfully!")
```

#### Create Grievance Categories (Required)

```python
from database import SessionLocal
from models import GrievanceCategory

db = SessionLocal()

categories = [
    GrievanceCategory(name="Academic", description="Issues related to academics, grades, courses"),
    GrievanceCategory(name="Hostel", description="Issues related to hostel and accommodation"),
    GrievanceCategory(name="Financial", description="Fees, refunds, and financial matters"),
    GrievanceCategory(name="Infrastructure", description="Building, WiFi, campus facilities"),
    GrievanceCategory(name="Other", description="Other grievances")
]

for cat in categories:
    db.add(cat)

db.commit()
db.close()
print("Grievance categories created successfully!")
```

#### Bulk Upload Students (CSV Import)

Create a CSV file with the following columns:

```csv
usn,name,department_id,branch,year
1RV19CS001,John Doe,1,CS,19
1RV19CS002,Jane Smith,1,CS,19
1RV19EC001,Bob Johnson,2,EC,19
```

Then use the API endpoint:

```bash
curl -X POST "http://localhost:8000/admin/upload-students" \
  -H "Authorization: Bearer <admin_user_id>" \
  -F "file=@students.csv"
```

### Step 5: Create Admin/Faculty Users

```python
from database import SessionLocal
from models import Authority
from auth import hash_password
import uuid

db = SessionLocal()

admin = Authority(
    id=str(uuid.uuid4()),
    email="dean.academics@rvce.edu.in",
    password_hash=hash_password("secure_password"),
    name="Dean Academics",
    role_id=4  # Dean role (assuming role_id 4 for dean)
)

faculty = Authority(
    id=str(uuid.uuid4()),
    email="faculty1@rvce.edu.in",
    password_hash=hash_password("secure_password"),
    name="Faculty One",
    role_id=2  # Faculty role (assuming role_id 2 for faculty)
)

db.add(admin)
db.add(faculty)
db.commit()
db.close()
print("Admin and faculty users created successfully!")
```

## Database Schema

### Tables Created

#### 1. **role**
- `id` (Integer, Primary Key)
- `name` (String, Unique) - e.g., "student", "faculty", "admin", "dean"
- `created_at` (DateTime)

#### 2. **department**
- `id` (Integer, Primary Key)
- `name` (String, Unique) - Department name
- `code` (String, Unique) - Department code (CS, EC, etc.)
- `created_at` (DateTime)

#### 3. **student_master**
- `id` (Integer, Primary Key)
- `usn` (String, Unique) - Unique Student Number
- `name` (String) - Student name
- `email` (String) - Student email
- `department_id` (Integer, FK) - Reference to department
- `branch` (String) - Branch abbreviation
- `year` (Integer) - Academic year
- `created_at` (DateTime)
- `updated_at` (DateTime)

#### 4. **student_profile**
- `id` (String, Primary Key) - Auth user ID
- `usn` (String, FK) - Reference to student_master
- `email` (String, Unique) - Student email
- `password_hash` (String) - Hashed password
- `created_at` (DateTime)
- `updated_at` (DateTime)

#### 5. **authority**
- `id` (String, Primary Key) - Auth user ID
- `email` (String, Unique) - Email address
- `password_hash` (String) - Hashed password
- `name` (String) - Full name
- `role_id` (Integer, FK) - Reference to role
- `department_id` (Integer, FK) - Reference to department
- `created_at` (DateTime)
- `updated_at` (DateTime)

#### 6. **grievance_category**
- `id` (Integer, Primary Key)
- `name` (String, Unique) - Category name
- `description` (Text) - Category description
- `created_at` (DateTime)

#### 7. **grievance**
- `id` (Integer, Primary Key)
- `student_id` (String, FK) - Reference to student_profile
- `title` (String) - Grievance title
- `description` (Text) - Grievance description
- `category_id` (Integer, FK) - Reference to grievance_category
- `status` (String) - submitted, assigned, in-progress, resolved, rejected
- `assigned_to` (String, FK) - Reference to authority (faculty)
- `priority` (String) - low, medium, high
- `created_at` (DateTime)
- `updated_at` (DateTime)
- `resolved_at` (DateTime, Nullable) - When resolved
- `resolution_notes` (Text, Nullable) - Resolution/rejection notes

#### 8. **grievance_comment**
- `id` (Integer, Primary Key)
- `grievance_id` (Integer, FK) - Reference to grievance
- `user_id` (String, FK) - Comment author ID
- `comment` (Text) - Comment content
- `is_internal` (Boolean) - Internal note flag
- `created_at` (DateTime)

#### 9. **grievance_attachment**
- `id` (Integer, Primary Key)
- `grievance_id` (Integer, FK) - Reference to grievance
- `file_name` (String) - Original file name
- `file_path` (String) - Stored file path
- `file_size` (Integer) - File size in bytes
- `uploaded_by` (String, FK) - Uploader user ID
- `created_at` (DateTime)

## Starting the Application

Once the database is set up and initialized, start the FastAPI server:

```bash
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Or run using:

```bash
python main.py
```

The API will be available at: `http://localhost:8000`

API documentation (Swagger UI): `http://localhost:8000/docs`

## Database File Location

The SQLite database file will be created in the backend directory as `dsa_portal.db`. This is a single file that contains the entire database.

## Backup and Restore

To backup the database:
```bash
cp dsa_portal.db dsa_portal_backup.db
```

To restore from backup:
```bash
cp dsa_portal_backup.db dsa_portal.db
```

## Troubleshooting

### Database Not Found
If you get an error about the database file not being found, ensure the `DATABASE_URL` in `.env` is correctly set to `sqlite:///./dsa_portal.db`

### Foreign Key Constraints
SQLite has foreign key support disabled by default. It's handled by SQLAlchemy ORM, so you shouldn't encounter constraint issues.

### Password Reset
To reset an admin password:

```python
from database import SessionLocal
from models import Authority
from auth import hash_password

db = SessionLocal()
admin = db.query(Authority).filter(Authority.email == "dean.academics@rvce.edu.in").first()
if admin:
    admin.password_hash = hash_password("new_password")
    db.commit()
    print("Password updated!")
```

## Performance Optimization

For production use with many records:

1. Add indexes to frequently queried columns (already defined in models)
2. Consider migrating to PostgreSQL for better performance
3. Enable WAL mode in SQLite:

```python
from sqlalchemy import event, create_engine
from sqlalchemy.pool import StaticPool

@event.listens_for(create_engine("sqlite:///./dsa_portal.db"), "connect")
def set_sqlite_pragma(dbapi_connection, connection_record):
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA journal_mode=WAL")
    cursor.close()
```

