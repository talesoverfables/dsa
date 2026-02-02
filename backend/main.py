from fastapi import FastAPI, HTTPException, Header, Query, File, UploadFile, Depends
from typing import Optional, Dict, List
import uvicorn
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_, not_
import os
from dotenv import load_dotenv
import csv
import io
from datetime import datetime
import re
from fastapi.middleware.cors import CORSMiddleware
import uuid
from models import (
    Role, Department, StudentMaster, StudentProfile, Authority,
    GrievanceCategory, Grievance, GrievanceComment, GrievanceAttachment
)
from database import engine, Base, get_db, init_db
from auth import get_current_user, hash_password, verify_password, authenticate_user
from roles import get_user_role

load_dotenv()

# Initialize database
init_db()

app = FastAPI(
    title="Dean Student Affairs + AIML Portal",
    version="1.0.0",
    description="AI-powered grievance management system for RVCE"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ======================== PUBLIC ENDPOINTS ========================
# ======================== AUTHENTICATION & SIGNUP ========================

@app.post("/auth/signup")
def signup(email: str = Query(...), password: str = Query(...), usn: str = Query(...), name: Optional[str] = Query(None), year: Optional[int] = Query(None), db: Session = Depends(get_db)):
    """Register a new student with @rvce.edu.in email."""
    
    # Validate email format
    if not email.endswith("@rvce.edu.in"):
        raise HTTPException(status_code=400, detail="Only @rvce.edu.in email addresses are allowed")
    
    # Validate email pattern for students: name.branch+year@rvce.edu.in
    student_pattern = r"^[a-z]+\.[a-z]{2,3}\d{2}@rvce\.edu\.in$"
    if not re.match(student_pattern, email.lower()):
        raise HTTPException(status_code=400, detail="Invalid student email format. Expected: name.branch+year@rvce.edu.in (e.g., nehap.cs23@rvce.edu.in)")
    
    try:
        # Check if user already exists
        existing_student = db.query(StudentProfile).filter(StudentProfile.email == email).first()
        if existing_student:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        user_id = str(uuid.uuid4())
        password_hash = hash_password(password)
        
        # Extract info from email: name.branch+year@rvce.edu.in
        usn_match = re.match(r"([a-z]+)\.([a-z]{2,3})(\d{2})@rvce\.edu\.in", email.lower())
        if usn_match:
            dept_code = usn_match.group(2).upper()  # Extract department code (e.g., "IS", "CS", "ME")
            email_year = int(usn_match.group(3))  # Extract year from email (e.g., 23 from is23)
            email_year = 2000 + email_year  # Convert to full year (e.g., 2023)
            
            # Use provided year if given, otherwise use extracted year from email
            if not year:
                year = email_year
            
            # Look up or create department
            department_id = None
            existing_dept = db.query(Department).filter(Department.code == dept_code).first()
            
            if existing_dept:
                # Department exists, use its ID
                department_id = existing_dept.id
            else:
                # Department doesn't exist, create a new one
                new_dept = Department(name=f"Department {dept_code}", code=dept_code)
                db.add(new_dept)
                db.flush()  # Flush to get the ID without committing
                department_id = new_dept.id
            
            # Create or update StudentMaster with provided info
            student_master = db.query(StudentMaster).filter(StudentMaster.usn == usn).first()
            if not student_master:
                # Create new StudentMaster record with department
                student_master = StudentMaster(
                    usn=usn,
                    name=name,
                    email=email,
                    department_id=department_id,
                    year=year
                )
                db.add(student_master)
                db.flush()
            else:
                # Update existing StudentMaster with provided info
                if name and not student_master.name:
                    student_master.name = name
                if not student_master.department_id:
                    student_master.department_id = department_id
                if not student_master.email:
                    student_master.email = email
                if not student_master.year:
                    student_master.year = year
                db.flush()
            
            # Create student profile
            student_profile = StudentProfile(
                id=user_id,
                usn=usn,
                email=email,
                password_hash=password_hash
            )
            db.add(student_profile)
            db.commit()
            db.refresh(student_profile)
            
            return {
                "success": True,
                "message": "Student account created successfully",
                "user_id": user_id,
                "email": email,
                "usn": usn,
                "name": name,
                "year": year,
                "department_code": dept_code,
                "department_id": department_id
            }
        
        raise HTTPException(status_code=400, detail="Invalid email format")
    
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Signup failed: {str(e)}")


@app.post("/auth/login")
def login(email: str = Query(...), password: str = Query(...), db: Session = Depends(get_db)):
    """Login endpoint."""
    print(f"Login attempt - Email: {email}")  # Debug log
    
    if not email.endswith("@rvce.edu.in"):
        raise HTTPException(status_code=400, detail="Only @rvce.edu.in email addresses are allowed")
    
    try:
        user = authenticate_user(db, email, password)
        
        if not user:
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        # Create JWT token with user data
        token_data = {
            "id": user.get("id"),
            "email": user.get("email"),
            "type": user.get("type"),
            "name": user.get("name"),
            "role": user.get("role"),
            "department": user.get("department")
        }
        
        from auth import create_jwt_token
        access_token = create_jwt_token(token_data)
        
        return {
            "success": True,
            "access_token": access_token,
            "token_type": "bearer",
            "user_id": user.get("id"),
            "email": user.get("email"),
            "name": user.get("name"),
            "role": user.get("role"),
            "department": user.get("department"),
            "type": user.get("type")
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"Login error: {str(e)}")  # Debug log
        raise HTTPException(status_code=401, detail=f"Login failed: {str(e)}")



# ======================== PUBLIC ENDPOINTS ========================

@app.get("/")
def welcome():
    """Welcome endpoint."""
    return {
        "message": "Welcome to Dean Student Affairs + AIML Portal!",
        "status": "running",
        "version": "1.0.0"
    }


@app.get("/health")
def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}



# ======================== STUDENT ENDPOINTS ========================

@app.get("/student/profile")
def get_student_profile(user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get logged-in student's profile."""
    if user.get("type") != "student":
        raise HTTPException(status_code=403, detail="Only students can access this")
    
    try:
        # Get student profile
        student_profile = db.query(StudentProfile).filter(StudentProfile.id == user.get("id")).first()
        
        if not student_profile:
            raise HTTPException(status_code=404, detail="Student profile not found")
        
        # Get student master details
        student_master = db.query(StudentMaster).filter(StudentMaster.usn == student_profile.usn).first()
        
        if not student_master:
            raise HTTPException(status_code=404, detail="Student master record not found")
        
        dept_name = None
        dept_code = None
        if student_master.department_id:
            dept = db.query(Department).filter(Department.id == student_master.department_id).first()
            if dept:
                dept_name = dept.name
                dept_code = dept.code
        
        return {
            "success": True,
            "user_id": user.get("id"),
            "email": student_master.email,
            "name": student_master.name,
            "usn": student_master.usn,
            "year": student_master.year,
            "department": dept_name,
            "department_code": dept_code,
            "created_at": student_profile.created_at
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/student/grievance")
def submit_grievance(title: str = Query(...), description: str = Query(...), complaint: Optional[str] = Query(None), category: Optional[str] = Query(None), 
                     user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """Submit a new grievance."""
    if user.get("type") != "student":
        raise HTTPException(status_code=403, detail="Only students can submit grievances")
    
    try:
        student_id = user.get("id")
        
        # Get dean authority to assign grievance to
        dean_role = db.query(Role).filter(Role.name == "dean").first()
        assigned_to = None
        
        if dean_role:
            dean = db.query(Authority).filter(Authority.role_id == dean_role.id).first()
            if dean:
                assigned_to = dean.id
        
        # Create grievance
        grievance = Grievance(
            student_id=student_id,
            title=title,
            description=description,
            complaint=complaint,
            status="submitted",
            assigned_to=assigned_to
        )
        
        if category:
            # Get category ID if category name is provided
            cat = db.query(GrievanceCategory).filter(GrievanceCategory.name == category).first()
            if cat:
                grievance.category_id = cat.id
        
        db.add(grievance)
        db.commit()
        db.refresh(grievance)
        
        return {
            "success": True,
            "message": "Grievance submitted successfully",
            "grievance_id": grievance.id
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/student/grievances")
def view_own_grievances(user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """View student's own grievances."""
    if user.get("type") != "student":
        raise HTTPException(status_code=403, detail="Only students can access this")
    
    try:
        student_id = user.get("id")
        
        grievances = db.query(Grievance).filter(Grievance.student_id == student_id).all()
        
        return {
            "success": True,
            "count": len(grievances),
            "grievances": [
                {
                    "id": g.id,
                    "title": g.title,
                    "description": g.description,
                    "complaint": g.complaint,
                    "status": g.status,
                    "category_id": g.category_id,
                    "created_at": g.created_at,
                    "dean_feedback": g.dean_feedback
                }
                for g in grievances
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# ======================== FACULTY ENDPOINTS ========================

# ======================== FACULTY ENDPOINTS ========================

@app.get("/faculty/assigned-grievances")
def view_assigned_grievances(user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """View grievances assigned to faculty."""
    role = user.get("role")
    if role not in ["faculty", "dean"]:
        raise HTTPException(status_code=403, detail="Only faculty can access this")
    
    try:
        grievances = db.query(Grievance).filter(Grievance.assigned_to == user.get("id")).all()
        
        grievances_list = []
        for g in grievances:
            # Get student name from StudentProfile and StudentMaster
            student_profile = db.query(StudentProfile).filter(StudentProfile.id == g.student_id).first()
            student_name = None
            if student_profile:
                student_master = db.query(StudentMaster).filter(StudentMaster.usn == student_profile.usn).first()
                if student_master:
                    student_name = student_master.name
            
            grievances_list.append({
                "id": g.id,
                "title": g.title,
                "description": g.description,
                "complaint": g.complaint,
                "status": g.status,
                "created_at": g.created_at,
                "student_id": g.student_id,
                "student_name": student_name
            })
        
        return {
            "success": True,
            "count": len(grievances_list),
            "grievances": grievances_list
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.put("/faculty/grievance/{grievance_id}/status")
def update_grievance_status(grievance_id: int, status: str = Query(...), user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """Update grievance status."""
    role = user.get("role")
    if role not in ["faculty", "dean"]:
        raise HTTPException(status_code=403, detail="Only faculty can update grievances")
    
    try:
        grievance = db.query(Grievance).filter(Grievance.id == grievance_id).first()
        
        if not grievance:
            raise HTTPException(status_code=404, detail="Grievance not found")
        
        grievance.status = status
        if status == "resolved":
            grievance.resolved_at = datetime.utcnow()
        
        db.commit()
        
        return {
            "success": True,
            "message": "Grievance status updated",
            "new_status": status
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


# ======================== DEAN/ADMIN ENDPOINTS ========================

# ======================== DEAN/ADMIN ENDPOINTS ========================

@app.get("/admin/all-grievances")
def view_all_grievances(user: Dict = Depends(get_current_user), status: Optional[str] = Query(None), complaint_type: Optional[str] = Query(None, alias="type"), db: Session = Depends(get_db)):
    """View all grievances (admin only). Supports filtering by status and complaint category via ?type=wifiissue etc."""
    role = user.get("role")
    if role != "dean":
        raise HTTPException(status_code=403, detail="Only dean/admin can access this")
    
    try:
        query = db.query(Grievance)
        # Filter by status if provided
        if status:
            query = query.filter(Grievance.status == status)

        # Filter by complaint category if provided (supports: wifiissue, feesissue, hostelissue, hostelfoodissue, other)
        if complaint_type:
            # Normalize the incoming type to letters/digits only for matching
            ct = re.sub(r'[^a-z0-9]', '', complaint_type.lower())

            # Predefine conditions
            wifi_cond = Grievance.complaint.ilike('%wifi%')
            fee_cond = Grievance.complaint.ilike('%fee%')
            hostel_cond = Grievance.complaint.ilike('%hostel%')
            food_cond = Grievance.complaint.ilike('%food%')

            if ct in ('wifiissue', 'wifi'):
                query = query.filter(wifi_cond)
            elif ct in ('feesissue', 'fees', 'fee'):
                query = query.filter(fee_cond)
            elif ct in ('hostelfoodissue', 'hostelfood', 'hostelfood','foodissue'):
                # Both hostel AND food should be present
                # query = query.filter(and_(hostel_cond, food_cond))
                query = query.filter(food_cond)
            elif ct in ('hostelissue', 'hostel'):
                # Hostel issues excluding hostel-food which are handled separately
                query = query.filter(and_(hostel_cond, not_(food_cond)))
            elif ct in ('other',):
                # Anything that doesn't match the known categories
                query = query.filter(not_(or_(wifi_cond, fee_cond, hostel_cond, food_cond)))
            else:
                # Fallback: do a simple substring match
                query = query.filter(Grievance.complaint.ilike(f'%{complaint_type}%'))

        grievances = query.all()
        
        grievances_list = []
        for g in grievances:
            # Get student name from StudentProfile and StudentMaster
            student_profile = db.query(StudentProfile).filter(StudentProfile.id == g.student_id).first()
            student_name = None
            if student_profile:
                student_master = db.query(StudentMaster).filter(StudentMaster.usn == student_profile.usn).first()
                if student_master:
                    student_name = student_master.name
            
            grievances_list.append({
                "id": g.id,
                "title": g.title,
                "description": g.description,
                "complaint": g.complaint,
                "status": g.status,
                "student_id": g.student_id,
                "student_usn": student_profile.usn if student_profile else None,
                "student_name": student_name,
                "created_at": g.created_at,
                "assigned_to": g.assigned_to,
                "dean_feedback": g.dean_feedback
            })
        
        return {
            "success": True,
            "count": len(grievances_list),
            "grievances": grievances_list
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.put("/admin/grievance/{grievance_id}/assign")
def assign_grievance(grievance_id: int, faculty_id: str = Query(...), user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """Assign grievance to faculty."""
    role = user.get("role")
    if role != "dean":
        raise HTTPException(status_code=403, detail="Only dean/admin can assign grievances")
    
    try:
        grievance = db.query(Grievance).filter(Grievance.id == grievance_id).first()
        
        if not grievance:
            raise HTTPException(status_code=404, detail="Grievance not found")
        
        grievance.assigned_to = faculty_id
        grievance.status = "assigned"
        db.commit()
        
        return {
            "success": True,
            "message": "Grievance assigned successfully"
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/admin/grievance-categories")
def get_grievance_categories(user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get all grievance categories."""
    role = user.get("role")
    if role != "dean":
        raise HTTPException(status_code=403, detail="Only dean/admin can access this")
    
    try:
        categories = db.query(GrievanceCategory).all()
        return {
            "success": True,
            "count": len(categories),
            "categories": [{"id": c.id, "name": c.name} for c in categories]
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/admin/analytics")
def get_grievance_analytics(user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get grievance analytics and metrics."""
    role = user.get("role")
    if role != "dean":
        raise HTTPException(status_code=403, detail="Only dean/admin can access this")
    
    try:
        # Total grievances
        total = db.query(Grievance).count()
        
        # By status
        submitted = db.query(Grievance).filter(Grievance.status == "submitted").count()
        assigned = db.query(Grievance).filter(Grievance.status == "assigned").count()
        resolved = db.query(Grievance).filter(Grievance.status == "resolved").count()
        rejected = db.query(Grievance).filter(Grievance.status == "rejected").count()
        
        return {
            "success": True,
            "total_grievances": total,
            "status_breakdown": {
                "submitted": submitted,
                "assigned": assigned,
                "resolved": resolved,
                "rejected": rejected
            },
            "resolved_count": resolved,
            "rejected_count": rejected,
            "resolution_rate": f"{(resolved / total * 100) if total > 0 else 0:.2f}%"
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/admin/category-counts")
def get_category_counts(user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get grievance counts by category."""
    role = user.get("role")
    if role != "dean":
        raise HTTPException(status_code=403, detail="Only dean/admin can access this")
    
    try:
        # Define category conditions (same logic as in /admin/all-grievances)
        wifi_cond = Grievance.complaint.ilike('%wifi%')
        fee_cond = Grievance.complaint.ilike('%fee%')
        hostel_cond = Grievance.complaint.ilike('%hostel%')
        food_cond = Grievance.complaint.ilike('%food%')
        
        # Count WiFi issues
        wifi_count = db.query(Grievance).filter(wifi_cond).count()
        
        # Count Fee issues
        fees_count = db.query(Grievance).filter(fee_cond).count()
        
        # Count Hostel issues (excluding food)
        hostel_count = db.query(Grievance).filter(and_(hostel_cond, not_(food_cond))).count()
        
        # Count Food issues
        food_count = db.query(Grievance).filter(food_cond).count()
        
        # Count Other (anything that doesn't match the known categories)
        other_count = db.query(Grievance).filter(
            not_(or_(wifi_cond, fee_cond, hostel_cond, food_cond))
        ).count()
        
        return {
            "success": True,
            "category_counts": {
                "wifi issue": wifi_count,
                "fees issue": fees_count,
                "hostel issue": hostel_count,
                "hostel food issue": food_count,
                "other": other_count
            }
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))



@app.get("/admin/students")
def get_all_students(user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get all students."""
    role = user.get("role")
    if role != "dean":
        raise HTTPException(status_code=403, detail="Only dean/admin can access this")
    
    try:
        students = db.query(StudentMaster).all()
        return {
            "success": True,
            "count": len(students),
            "students": [
                {
                    "usn": s.usn,
                    "name": s.name,
                    "department_id": s.department_id
                }
                for s in students
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/admin/faculty")
def get_all_faculty(user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get all faculty members."""
    role = user.get("role")
    if role != "dean":
        raise HTTPException(status_code=403, detail="Only dean/admin can access this")
    
    try:
        faculty = db.query(Authority).all()
        return {
            "success": True,
            "count": len(faculty),
            "faculty": [
                {
                    "id": f.id,
                    "email": f.email,
                    "name": f.name,
                    "role_id": f.role_id,
                    "department_id": f.department_id
                }
                for f in faculty
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))




# ======================== BULK CSV UPLOAD ========================

@app.post("/admin/upload-students")
async def upload_students_csv(file: UploadFile = File(...), user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """Bulk upload students via CSV file."""
    role = user.get("role")
    if role != "dean":
        raise HTTPException(status_code=403, detail="Only dean/admin can upload students")
    
    if not file.filename.endswith(('.csv', '.xlsx')):
        raise HTTPException(status_code=400, detail="Only CSV or Excel files are supported")
    
    try:
        contents = await file.read()
        
        if file.filename.endswith('.csv'):
            # Parse CSV
            stream = io.StringIO(contents.decode('utf-8'))
            reader = csv.DictReader(stream)
            rows = list(reader)
        else:
            raise HTTPException(status_code=400, detail="Excel support coming soon. Use CSV for now.")
        
        if not rows:
            raise HTTPException(status_code=400, detail="CSV is empty")
        
        # Expected columns: usn, name, department_id, branch, year
        required_columns = ['usn', 'name', 'department_id']
        
        for row in rows:
            if not all(col in row for col in required_columns):
                raise HTTPException(status_code=400, detail=f"Missing required columns: {required_columns}")
        
        # Insert students into student_master
        inserted_count = 0
        errors = []
        
        for idx, row in enumerate(rows):
            try:
                student_data = StudentMaster(
                    usn=row['usn'].strip(),
                    name=row['name'].strip(),
                    department_id=int(row['department_id'].strip()),
                    branch=row.get('branch', '').strip() or None,
                    year=int(row['year'].strip()) if row.get('year') else None
                )
                
                db.add(student_data)
                inserted_count += 1
            except Exception as e:
                errors.append(f"Row {idx + 1}: {str(e)}")
        
        db.commit()
        
        return {
            "success": True,
            "message": f"Uploaded {inserted_count}/{len(rows)} students",
            "inserted": inserted_count,
            "total": len(rows),
            "errors": errors if errors else None
        }
    
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Upload failed: {str(e)}")




# ======================== GRIEVANCE REJECTION ========================

@app.put("/admin/grievance/{grievance_id}/reject")
def reject_grievance(grievance_id: int, rejection_reason: str = Query(...), user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """Reject a grievance with feedback."""
    role = user.get("role")
    if role != "dean":
        raise HTTPException(status_code=403, detail="Only dean/admin can reject grievances")
    
    try:
        grievance = db.query(Grievance).filter(Grievance.id == grievance_id).first()
        
        if not grievance:
            raise HTTPException(status_code=404, detail="Grievance not found")
        
        grievance.status = "rejected"
        grievance.resolution_notes = rejection_reason
        db.commit()
        
        return {
            "success": True,
            "message": "Grievance rejected",
            "rejection_reason": rejection_reason
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@app.put("/admin/grievance/{grievance_id}/feedback")
def submit_dean_feedback(grievance_id: int, feedback: str = Query(...), user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """Submit dean feedback without changing grievance status."""
    role = user.get("role")
    if role != "dean":
        raise HTTPException(status_code=403, detail="Only dean/admin can submit feedback")
    
    try:
        grievance = db.query(Grievance).filter(Grievance.id == grievance_id).first()
        
        if not grievance:
            raise HTTPException(status_code=404, detail="Grievance not found")
        
        # Update only the dean_feedback field, do NOT change status
        grievance.dean_feedback = feedback
        db.commit()
        
        return {
            "success": True,
            "message": "Feedback submitted successfully",
            "feedback": feedback
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))





# ======================== AI/ML GRIEVANCE CATEGORIZATION ========================

@app.post("/admin/categorize-grievance/{grievance_id}")
def categorize_grievance(grievance_id: int, category_id: Optional[int] = None, auto_categorize: bool = True, 
                        user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """
    Categorize a grievance.
    - If category_id provided: assign manually
    - If auto_categorize=True: use ML model (placeholder for now)
    """
    role = user.get("role")
    if role != "dean":
        raise HTTPException(status_code=403, detail="Only dean/admin can categorize grievances")
    
    try:
        grievance = db.query(Grievance).filter(Grievance.id == grievance_id).first()
        
        if not grievance:
            raise HTTPException(status_code=404, detail="Grievance not found")
        
        if category_id:
            # Manual categorization
            assigned_category = category_id
        elif auto_categorize:
            # ML-based categorization (PLACEHOLDER)
            assigned_category = ml_categorize_grievance(grievance.title, grievance.description)
        else:
            raise HTTPException(status_code=400, detail="Either category_id or auto_categorize must be provided")
        
        # Update grievance with category
        grievance.category_id = assigned_category
        db.commit()
        
        return {
            "success": True,
            "message": "Grievance categorized",
            "grievance_id": grievance_id,
            "category_id": assigned_category,
            "method": "manual" if category_id else "auto"
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


def ml_categorize_grievance(title: str, description: str) -> int:
    """
    Placeholder ML function for grievance categorization.
    
    RECOMMENDATION FOR REAL ML MODEL:
    1. Train a text classification model using grievance examples
    2. Use: sklearn.naive_bayes, sklearn.svm, or transformers (DistilBERT)
    3. Implement options:
       - Option A: TF-IDF + Naive Bayes (lightweight, good for MVP)
       - Option B: BERT embeddings + neural network (more accurate)
       - Option C: Fine-tune Hugging Face models
    4. Store model as pickle/joblib and load on startup
    """
    
    text = (title + " " + description).lower()
    
    # Hardcoded placeholder logic (replace with real model)
    if any(word in text for word in ["wifi", "internet", "network", "connection"]):
        return 1  # WiFi Issue
    elif any(word in text for word in ["fee", "payment", "tuition", "bill", "refund"]):
        return 2  # Fee Issue
    elif any(word in text for word in ["hostel", "room", "accommodation", "dorm"]):
        return 3  # Hostel Issue
    elif any(word in text for word in ["food", "canteen", "mess", "meal"]):
        return 4  # Food Issue
    else:
        return 5  # General/Other Issue


# ======================== SERVER STARTUP ========================

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
