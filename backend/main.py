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
    GrievanceCategory, Grievance, GrievanceComment, GrievanceAttachment,
    ActivityCategory, Activity, StudentParticipation, StudentActivitySummary,
    Club, ClubStudent, ClubActivityRequest, ClubEvent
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


@app.get("/debug/grievances")
def debug_grievances(db: Session = Depends(get_db)):
    """DEBUG: View all grievances with student_id info."""
    grievances = db.query(Grievance).all()
    return {
        "total_count": len(grievances),
        "grievances": [
            {
                "id": g.id,
                "student_id": g.student_id,
                "title": g.title,
                "status": g.status,
                "created_at": str(g.created_at)
            }
            for g in grievances
        ]
    }


@app.get("/debug/my-token")
def debug_my_token(user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """DEBUG: See what's in your current token."""
    # Get student profile if user is a student
    student_profile = None
    if user.get("type") == "student":
        student_profile = db.query(StudentProfile).filter(StudentProfile.id == user.get("id")).first()
    
    # Get grievances for this student
    grievances = []
    if user.get("type") == "student":
        grievances = db.query(Grievance).filter(Grievance.student_id == user.get("id")).all()
    
    # Get all grievances to check
    all_grievances = db.query(Grievance).limit(5).all()
    
    return {
        "user_data": user,
        "student_id": user.get("id"),
        "type": user.get("type"),
        "student_profile_found": student_profile is not None,
        "student_profile_id": student_profile.id if student_profile else None,
        "student_profile_usn": student_profile.usn if student_profile else None,
        "grievances_count": len(grievances),
        "grievances_ids": [g.id for g in grievances],
        "sample_all_grievances": [
            {
                "id": g.id,
                "student_id": g.student_id,
                "student_id_type": str(type(g.student_id)),
                "title": g.title[:30]
            }
            for g in all_grievances
        ]
    }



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
        print(f"DEBUG: Submitting grievance for student_id: {student_id}")
        print(f"DEBUG: User data: {user}")
        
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
        
        print(f"DEBUG: Created grievance with ID: {grievance.id}, student_id: {grievance.student_id}")
        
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
        if not student_id:
            raise HTTPException(status_code=400, detail="Student ID not found in token")
            
        # Strip whitespace and ensure string type
        student_id = str(student_id).strip()
        
        print(f"DEBUG: Fetching grievances for student_id: '{student_id}'")
        print(f"DEBUG: User data: {user}")
        print(f"DEBUG: Student ID type: {type(student_id)}, length: {len(student_id)}")
        
        # Query all grievances for debugging
        all_grievances = db.query(Grievance).all()
        print(f"DEBUG: Total grievances in database: {len(all_grievances)}")
        if len(all_grievances) > 0:
            print(f"DEBUG: Sample grievance student_id: '{all_grievances[0].student_id}' (type: {type(all_grievances[0].student_id)}, length: {len(all_grievances[0].student_id)})")
        
        # Try exact match first
        grievances = db.query(Grievance).filter(Grievance.student_id == student_id).all()
        print(f"DEBUG: Found {len(grievances)} grievances with exact match for student '{student_id}'")
        
        # If no results, try case-insensitive and stripped match
        if len(grievances) == 0:
            from sqlalchemy import func
            grievances = db.query(Grievance).filter(
                func.lower(func.trim(Grievance.student_id)) == student_id.lower()
            ).all()
            print(f"DEBUG: Found {len(grievances)} grievances with case-insensitive match")
        
        # Check if there are any grievances with similar IDs
        if len(grievances) == 0:
            similar = db.query(Grievance).filter(Grievance.student_id.like(f"%{student_id[:10]}%")).all()
            print(f"DEBUG: Found {len(similar)} grievances with similar IDs (first 10 chars)")
            if len(similar) > 0:
                print(f"DEBUG: Similar student_ids: {[g.student_id for g in similar[:3]]}")
        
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
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        print(f"DEBUG: Exception occurred: {str(e)}")
        print(f"DEBUG: Traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/student/clubs")
def get_student_club_memberships(user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get club memberships for the logged-in student."""
    if user.get("type") != "student":
        raise HTTPException(status_code=403, detail="Only students can access this")
    
    try:
        student_usn = user.get("usn")
        if not student_usn:
            # Try to get USN from student profile
            student_profile = db.query(StudentProfile).filter(StudentProfile.id == user.get("id")).first()
            if student_profile:
                student_usn = student_profile.usn
        
        if not student_usn:
            return {
                "success": True,
                "count": 0,
                "memberships": []
            }
        
        # Get club memberships
        memberships = db.query(ClubStudent).filter(ClubStudent.student_usn == student_usn).all()
        
        memberships_list = []
        for membership in memberships:
            club = db.query(Club).filter(Club.id == membership.club_id).first()
            if club:
                memberships_list.append({
                    "id": membership.id,
                    "club_id": club.id,
                    "club_name": club.name,
                    "club_code": club.code,
                    "club_description": club.description if hasattr(club, 'description') else None,
                    "role": membership.role,
                    "joined_date": membership.joined_date,
                    "is_active": membership.is_active
                })
        
        return {
            "success": True,
            "count": len(memberships_list),
            "memberships": memberships_list
        }
    except Exception as e:
        print(f"Error fetching club memberships: {str(e)}")
        # Return empty list instead of error to not break the dashboard
        return {
            "success": True,
            "count": 0,
            "memberships": []
        }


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


# ======================== AICTE ACTIVITY POINTS SYSTEM ========================

@app.get("/activities/categories")
def get_activity_categories(db: Session = Depends(get_db)):
    """Get all AICTE activity categories."""
    try:
        categories = db.query(ActivityCategory).all()
        return {
            "success": True,
            "categories": [
                {
                    "id": cat.id,
                    "name": cat.name,
                    "description": cat.description,
                    "max_points": cat.max_points,
                    "min_hours": cat.min_hours
                }
                for cat in categories
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/activities/list")
def get_activities(
    category_id: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    """Get all activities, optionally filtered by category."""
    try:
        query = db.query(Activity).filter(Activity.is_active == True)
        
        if category_id:
            query = query.filter(Activity.category_id == category_id)
        
        activities = query.all()
        
        # Get category names
        categories = {cat.id: cat.name for cat in db.query(ActivityCategory).all()}
        
        return {
            "success": True,
            "activities": [
                {
                    "id": act.id,
                    "category_id": act.category_id,
                    "category_name": categories.get(act.category_id, "Unknown"),
                    "title": act.title,
                    "description": act.description,
                    "points": act.points,
                    "duration_hours": act.duration_hours
                }
                for act in activities
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/activities/participate")
def submit_activity_participation(
    activity_id: int = Query(...),
    hours_spent: int = Query(...),
    description: str = Query(None),
    proof_url: str = Query(None),
    participation_date: str = Query(None),
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Submit activity participation for approval."""
    user = get_current_user(authorization, db)
    if not user or user.get("type") != "student":
        raise HTTPException(status_code=401, detail="Only students can submit activity participation")
    
    try:
        # Get student profile
        student_profile = db.query(StudentProfile).filter(StudentProfile.id == user.get("id")).first()
        if not student_profile:
            raise HTTPException(status_code=404, detail="Student profile not found")
        
        # Verify activity exists
        activity = db.query(Activity).filter(Activity.id == activity_id).first()
        if not activity:
            raise HTTPException(status_code=404, detail="Activity not found")
        
        # Parse date if provided
        parsed_date = None
        if participation_date:
            try:
                parsed_date = datetime.strptime(participation_date, "%Y-%m-%d")
            except:
                parsed_date = datetime.utcnow()
        
        # Create participation record
        participation = StudentParticipation(
            student_id=student_profile.id,
            usn=student_profile.usn,
            activity_id=activity_id,
            hours_spent=hours_spent,
            description=description,
            proof_url=proof_url,
            participation_date=parsed_date,
            status="pending"
        )
        db.add(participation)
        db.commit()
        db.refresh(participation)
        
        return {
            "success": True,
            "message": "Activity participation submitted for approval",
            "participation_id": participation.id,
            "status": "pending"
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/activities/my-participations")
def get_my_participations(
    status: Optional[str] = Query(None),
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Get current student's activity participations."""
    user = get_current_user(authorization, db)
    if not user or user.get("type") != "student":
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        query = db.query(StudentParticipation).filter(
            StudentParticipation.student_id == user.get("id")
        )
        
        if status:
            query = query.filter(StudentParticipation.status == status)
        
        participations = query.order_by(StudentParticipation.created_at.desc()).all()
        
        # Get activities and categories for joining
        activities = {act.id: act for act in db.query(Activity).all()}
        categories = {cat.id: cat for cat in db.query(ActivityCategory).all()}
        
        return {
            "success": True,
            "participations": [
                {
                    "id": p.id,
                    "activity_id": p.activity_id,
                    "activity_title": activities.get(p.activity_id).title if p.activity_id in activities else "Unknown",
                    "category_name": categories.get(activities.get(p.activity_id).category_id).name if p.activity_id in activities else "Unknown",
                    "hours_spent": p.hours_spent,
                    "description": p.description,
                    "proof_url": p.proof_url,
                    "participation_date": p.participation_date.isoformat() if p.participation_date else None,
                    "status": p.status,
                    "points_awarded": p.points_awarded,
                    "mentor_remarks": p.mentor_remarks,
                    "coordinator_remarks": p.coordinator_remarks,
                    "dean_remarks": p.dean_remarks,
                    "created_at": p.created_at.isoformat()
                }
                for p in participations
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/activities/my-summary")
def get_my_activity_summary(
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Get current student's activity points summary."""
    user = get_current_user(authorization, db)
    if not user or user.get("type") != "student":
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        # Get or create summary
        summary = db.query(StudentActivitySummary).filter(
            StudentActivitySummary.student_id == user.get("id")
        ).first()
        
        if not summary:
            # Create a new summary with zeros
            student_profile = db.query(StudentProfile).filter(StudentProfile.id == user.get("id")).first()
            summary = StudentActivitySummary(
                student_id=user.get("id"),
                usn=student_profile.usn if student_profile else "",
                total_points=0,
                target_points=100
            )
            db.add(summary)
            db.commit()
            db.refresh(summary)
        
        # Calculate actual points from approved participations
        approved = db.query(StudentParticipation).filter(
            StudentParticipation.student_id == user.get("id"),
            StudentParticipation.status == "dean_approved"
        ).all()
        
        total_points = sum(p.points_awarded or 0 for p in approved)
        
        # Get category breakdown
        activities = {act.id: act for act in db.query(Activity).all()}
        categories = {cat.id: cat.name for cat in db.query(ActivityCategory).all()}
        
        category_points = {}
        for p in approved:
            if p.activity_id in activities:
                cat_id = activities[p.activity_id].category_id
                cat_name = categories.get(cat_id, "Unknown")
                category_points[cat_name] = category_points.get(cat_name, 0) + (p.points_awarded or 0)
        
        return {
            "success": True,
            "summary": {
                "usn": summary.usn,
                "total_points": total_points,
                "target_points": summary.target_points,
                "student_category": summary.student_category,
                "is_complete": total_points >= summary.target_points,
                "category_breakdown": category_points,
                "progress_percentage": min(100, round((total_points / summary.target_points) * 100, 1)) if summary.target_points > 0 else 0
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/activities/pending-approvals")
def get_pending_approvals(
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Get pending activity approvals for faculty/admin/dean."""
    user = get_current_user(authorization, db)
    if not user or user.get("type") != "authority":
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    role = user.get("role", "").lower()
    
    try:
        # Filter by role
        if role == "faculty":
            # Faculty can approve pending -> mentor_approved
            query = db.query(StudentParticipation).filter(StudentParticipation.status == "pending")
        elif role == "admin":
            # Admin/Coordinator can approve mentor_approved -> coordinator_approved
            query = db.query(StudentParticipation).filter(StudentParticipation.status == "mentor_approved")
        elif role == "dean":
            # Dean can approve coordinator_approved -> dean_approved (final)
            query = db.query(StudentParticipation).filter(StudentParticipation.status == "coordinator_approved")
        else:
            # Show all pending for other roles
            query = db.query(StudentParticipation).filter(
                StudentParticipation.status.in_(["pending", "mentor_approved", "coordinator_approved"])
            )
        
        participations = query.order_by(StudentParticipation.created_at.asc()).all()
        
        # Get related data
        activities = {act.id: act for act in db.query(Activity).all()}
        categories = {cat.id: cat.name for cat in db.query(ActivityCategory).all()}
        students = {s.usn: s.name for s in db.query(StudentMaster).all()}
        
        return {
            "success": True,
            "pending_count": len(participations),
            "participations": [
                {
                    "id": p.id,
                    "usn": p.usn,
                    "student_name": students.get(p.usn, "Unknown"),
                    "activity_id": p.activity_id,
                    "activity_title": activities.get(p.activity_id).title if p.activity_id in activities else "Unknown",
                    "category_name": categories.get(activities.get(p.activity_id).category_id) if p.activity_id in activities else "Unknown",
                    "hours_spent": p.hours_spent,
                    "description": p.description,
                    "proof_url": p.proof_url,
                    "participation_date": p.participation_date.isoformat() if p.participation_date else None,
                    "status": p.status,
                    "created_at": p.created_at.isoformat()
                }
                for p in participations
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/activities/approve")
def approve_activity(
    participation_id: int = Query(...),
    action: str = Query(...),  # "approve" or "reject"
    remarks: str = Query(None),
    points: int = Query(None),
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Approve or reject activity participation."""
    user = get_current_user(authorization, db)
    if not user or user.get("type") != "authority":
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    role = user.get("role", "").lower()
    
    try:
        participation = db.query(StudentParticipation).filter(
            StudentParticipation.id == participation_id
        ).first()
        
        if not participation:
            raise HTTPException(status_code=404, detail="Participation not found")
        
        if action == "reject":
            participation.status = "rejected"
            if role == "faculty":
                participation.mentor_remarks = remarks or "Rejected by mentor"
            elif role == "admin":
                participation.coordinator_remarks = remarks or "Rejected by coordinator"
            elif role == "dean":
                participation.dean_remarks = remarks or "Rejected by dean"
        
        elif action == "approve":
            if role == "faculty" and participation.status == "pending":
                participation.status = "mentor_approved"
                participation.mentor_id = user.get("id")
                participation.mentor_approved_at = datetime.utcnow()
                participation.mentor_remarks = remarks
            
            elif role == "admin" and participation.status == "mentor_approved":
                participation.status = "coordinator_approved"
                participation.coordinator_id = user.get("id")
                participation.coordinator_approved_at = datetime.utcnow()
                participation.coordinator_remarks = remarks
            
            elif role == "dean" and participation.status == "coordinator_approved":
                participation.status = "dean_approved"
                participation.dean_approved_at = datetime.utcnow()
                participation.dean_remarks = remarks
                
                # Award points on final approval
                activity = db.query(Activity).filter(Activity.id == participation.activity_id).first()
                participation.points_awarded = points or (activity.points if activity else 0)
            
            else:
                raise HTTPException(
                    status_code=400, 
                    detail=f"Invalid approval action for role {role} and status {participation.status}"
                )
        
        else:
            raise HTTPException(status_code=400, detail="Action must be 'approve' or 'reject'")
        
        db.commit()
        
        return {
            "success": True,
            "message": f"Participation {action}d successfully",
            "new_status": participation.status,
            "points_awarded": participation.points_awarded
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/activities/department-stats")
def get_department_activity_stats(
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Get department-wise activity completion stats (for Dean/Admin dashboard)."""
    user = get_current_user(authorization, db)
    if not user or user.get("type") != "authority":
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        # Get all students with their departments
        students = db.query(StudentMaster).all()
        
        # Get all approved participations
        approved = db.query(StudentParticipation).filter(
            StudentParticipation.status == "dean_approved"
        ).all()
        
        # Group by student
        student_points = {}
        for p in approved:
            student_points[p.usn] = student_points.get(p.usn, 0) + (p.points_awarded or 0)
        
        # Group by department
        departments = {dept.id: dept.name for dept in db.query(Department).all()}
        dept_stats = {}
        
        for student in students:
            dept_name = departments.get(student.department_id, "Unknown")
            if dept_name not in dept_stats:
                dept_stats[dept_name] = {
                    "total_students": 0,
                    "students_with_points": 0,
                    "total_points": 0,
                    "completed_students": 0  # 100+ points
                }
            
            dept_stats[dept_name]["total_students"] += 1
            points = student_points.get(student.usn, 0)
            if points > 0:
                dept_stats[dept_name]["students_with_points"] += 1
                dept_stats[dept_name]["total_points"] += points
            if points >= 100:
                dept_stats[dept_name]["completed_students"] += 1
        
        # Calculate completion rates
        for dept_name, stats in dept_stats.items():
            if stats["total_students"] > 0:
                stats["completion_rate"] = round(
                    (stats["completed_students"] / stats["total_students"]) * 100, 1
                )
                stats["avg_points"] = round(
                    stats["total_points"] / stats["total_students"], 1
                )
            else:
                stats["completion_rate"] = 0
                stats["avg_points"] = 0
        
        return {
            "success": True,
            "department_stats": dept_stats
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ======================== DEAN ENHANCED ACTIVITY MANAGEMENT ========================

@app.get("/activities/student/{usn}")
def get_student_activity_details(
    usn: str,
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Get detailed activity information for a specific student (Dean/Admin view)."""
    user = get_current_user(authorization, db)
    if not user or user.get("type") != "authority":
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        # Get student master record
        student = db.query(StudentMaster).filter(StudentMaster.usn == usn).first()
        if not student:
            raise HTTPException(status_code=404, detail="Student not found")
        
        # Get department
        department = db.query(Department).filter(Department.id == student.department_id).first()
        
        # Get all participations
        participations = db.query(StudentParticipation).filter(
            StudentParticipation.usn == usn
        ).order_by(StudentParticipation.created_at.desc()).all()
        
        # Get activities and categories
        activities = {act.id: act for act in db.query(Activity).all()}
        categories = {cat.id: cat for cat in db.query(ActivityCategory).all()}
        
        # Calculate points by category
        category_points = {cat.name: 0 for cat in categories.values()}
        total_points = 0
        
        for p in participations:
            if p.status == "dean_approved" and p.activity_id in activities:
                cat_id = activities[p.activity_id].category_id
                cat_name = categories.get(cat_id).name if cat_id in categories else "Unknown"
                points = p.points_awarded or 0
                category_points[cat_name] = category_points.get(cat_name, 0) + points
                total_points += points
        
        # Count by status
        status_counts = {}
        for p in participations:
            status_counts[p.status] = status_counts.get(p.status, 0) + 1
        
        return {
            "success": True,
            "student": {
                "usn": student.usn,
                "name": student.name,
                "email": student.email,
                "department": department.name if department else "Unknown",
                "department_code": department.code if department else None,
                "year": student.year,
                "branch": student.branch
            },
            "points_summary": {
                "total_points": total_points,
                "target_points": 100,
                "progress_percentage": min(100, round((total_points / 100) * 100, 1)),
                "is_complete": total_points >= 100,
                "category_breakdown": category_points
            },
            "status_counts": status_counts,
            "participations": [
                {
                    "id": p.id,
                    "activity_id": p.activity_id,
                    "activity_title": activities.get(p.activity_id).title if p.activity_id in activities else "Unknown",
                    "category_name": categories.get(activities.get(p.activity_id).category_id).name if p.activity_id in activities else "Unknown",
                    "hours_spent": p.hours_spent,
                    "description": p.description,
                    "proof_url": p.proof_url,
                    "participation_date": p.participation_date.isoformat() if p.participation_date else None,
                    "status": p.status,
                    "points_awarded": p.points_awarded,
                    "mentor_remarks": p.mentor_remarks,
                    "coordinator_remarks": p.coordinator_remarks,
                    "dean_remarks": p.dean_remarks,
                    "created_at": p.created_at.isoformat()
                }
                for p in participations
            ]
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/activities/assign-points")
def assign_activity_points(
    usn: str = Query(...),
    activity_id: int = Query(...),
    points: int = Query(...),
    hours_spent: int = Query(None),
    description: str = Query(None),
    remarks: str = Query(None),
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Dean directly assigns activity points to a student (bypasses approval workflow)."""
    user = get_current_user(authorization, db)
    if not user or user.get("type") != "authority":
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    role = user.get("role", "").lower()
    if role != "dean" and role != "admin":
        raise HTTPException(status_code=403, detail="Only Dean or Admin can directly assign points")
    
    try:
        # Verify student exists
        student = db.query(StudentMaster).filter(StudentMaster.usn == usn).first()
        if not student:
            raise HTTPException(status_code=404, detail="Student not found")
        
        # Get student profile
        student_profile = db.query(StudentProfile).filter(StudentProfile.usn == usn).first()
        if not student_profile:
            raise HTTPException(status_code=404, detail="Student profile not found")
        
        # Verify activity exists
        activity = db.query(Activity).filter(Activity.id == activity_id).first()
        if not activity:
            raise HTTPException(status_code=404, detail="Activity not found")
        
        # Create pre-approved participation record
        participation = StudentParticipation(
            student_id=student_profile.id,
            usn=usn,
            activity_id=activity_id,
            hours_spent=hours_spent or activity.duration_hours,
            description=description or f"Points assigned by {role.title()}",
            participation_date=datetime.utcnow(),
            status="dean_approved",
            dean_approved_at=datetime.utcnow(),
            dean_remarks=remarks or f"Directly assigned by {user.get('name', role.title())}",
            points_awarded=points
        )
        db.add(participation)
        db.commit()
        db.refresh(participation)
        
        return {
            "success": True,
            "message": f"Successfully assigned {points} points to {student.name}",
            "participation_id": participation.id,
            "student_usn": usn,
            "activity": activity.title,
            "points_awarded": points
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/activities/modify-points")
def modify_student_points(
    participation_id: int = Query(...),
    new_points: int = Query(...),
    remarks: str = Query(None),
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Dean modifies points for an existing approved participation."""
    user = get_current_user(authorization, db)
    if not user or user.get("type") != "authority":
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    role = user.get("role", "").lower()
    if role != "dean":
        raise HTTPException(status_code=403, detail="Only Dean can modify approved points")
    
    try:
        participation = db.query(StudentParticipation).filter(
            StudentParticipation.id == participation_id
        ).first()
        
        if not participation:
            raise HTTPException(status_code=404, detail="Participation not found")
        
        old_points = participation.points_awarded or 0
        participation.points_awarded = new_points
        participation.dean_remarks = f"{participation.dean_remarks or ''}\n[Modified: {old_points} -> {new_points}] {remarks or ''}"
        participation.updated_at = datetime.utcnow()
        
        db.commit()
        
        return {
            "success": True,
            "message": f"Points modified from {old_points} to {new_points}",
            "participation_id": participation_id,
            "old_points": old_points,
            "new_points": new_points
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/activities/batch-submit")
def batch_submit_activities(
    activity_ids: str = Query(..., description="Comma-separated activity IDs"),
    hours_per_activity: str = Query(None, description="Comma-separated hours (optional)"),
    description: str = Query(None),
    proof_url: str = Query(None),
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Student submits multiple activities at once for batch approval."""
    user = get_current_user(authorization, db)
    if not user or user.get("type") != "student":
        raise HTTPException(status_code=401, detail="Only students can submit activities")
    
    try:
        # Parse activity IDs
        activity_id_list = [int(x.strip()) for x in activity_ids.split(",") if x.strip()]
        
        # Parse hours if provided
        hours_list = []
        if hours_per_activity:
            hours_list = [int(x.strip()) for x in hours_per_activity.split(",") if x.strip()]
        
        # Get student profile
        student_profile = db.query(StudentProfile).filter(StudentProfile.id == user.get("id")).first()
        if not student_profile:
            raise HTTPException(status_code=404, detail="Student profile not found")
        
        # Verify all activities exist
        activities = db.query(Activity).filter(Activity.id.in_(activity_id_list)).all()
        if len(activities) != len(activity_id_list):
            raise HTTPException(status_code=400, detail="Some activities not found")
        
        activity_map = {act.id: act for act in activities}
        
        created_participations = []
        for i, activity_id in enumerate(activity_id_list):
            activity = activity_map.get(activity_id)
            hours = hours_list[i] if i < len(hours_list) else (activity.duration_hours if activity else 0)
            
            participation = StudentParticipation(
                student_id=student_profile.id,
                usn=student_profile.usn,
                activity_id=activity_id,
                hours_spent=hours,
                description=description,
                proof_url=proof_url,
                participation_date=datetime.utcnow(),
                status="pending"
            )
            db.add(participation)
            created_participations.append({
                "activity_id": activity_id,
                "activity_title": activity.title if activity else "Unknown",
                "hours": hours
            })
        
        db.commit()
        
        return {
            "success": True,
            "message": f"Successfully submitted {len(created_participations)} activities for approval",
            "submitted_activities": created_participations
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/activities/batch-approve")
def batch_approve_activities(
    participation_ids: str = Query(..., description="Comma-separated participation IDs"),
    action: str = Query(...),  # "approve" or "reject"
    remarks: str = Query(None),
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Dean/Admin batch approves multiple participations at once."""
    user = get_current_user(authorization, db)
    if not user or user.get("type") != "authority":
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    role = user.get("role", "").lower()
    
    try:
        # Parse participation IDs
        id_list = [int(x.strip()) for x in participation_ids.split(",") if x.strip()]
        
        participations = db.query(StudentParticipation).filter(
            StudentParticipation.id.in_(id_list)
        ).all()
        
        if not participations:
            raise HTTPException(status_code=404, detail="No participations found")
        
        approved_count = 0
        rejected_count = 0
        skipped_count = 0
        
        for p in participations:
            if action == "reject":
                p.status = "rejected"
                p.dean_remarks = remarks or f"Batch rejected by {role}"
                rejected_count += 1
            elif action == "approve":
                # Determine appropriate status transition
                if role == "dean":
                    if p.status in ["pending", "mentor_approved", "coordinator_approved"]:
                        p.status = "dean_approved"
                        p.dean_approved_at = datetime.utcnow()
                        p.dean_remarks = remarks or "Batch approved"
                        # Award points
                        activity = db.query(Activity).filter(Activity.id == p.activity_id).first()
                        p.points_awarded = activity.points if activity else 0
                        approved_count += 1
                    else:
                        skipped_count += 1
                elif role == "admin":
                    if p.status in ["pending", "mentor_approved"]:
                        p.status = "coordinator_approved"
                        p.coordinator_approved_at = datetime.utcnow()
                        p.coordinator_remarks = remarks or "Batch approved"
                        approved_count += 1
                    else:
                        skipped_count += 1
                elif role == "faculty":
                    if p.status == "pending":
                        p.status = "mentor_approved"
                        p.mentor_approved_at = datetime.utcnow()
                        p.mentor_remarks = remarks or "Batch approved"
                        approved_count += 1
                    else:
                        skipped_count += 1
        
        db.commit()
        
        return {
            "success": True,
            "message": f"Batch operation completed",
            "approved": approved_count,
            "rejected": rejected_count,
            "skipped": skipped_count,
            "total_processed": len(participations)
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


# ======================== ANALYTICS & DASHBOARD VIEWS ========================

@app.get("/activities/analytics/year-wise")
def get_year_wise_stats(
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Get activity completion stats grouped by year."""
    user = get_current_user(authorization, db)
    if not user or user.get("type") != "authority":
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        students = db.query(StudentMaster).all()
        
        # Get all approved participations
        approved = db.query(StudentParticipation).filter(
            StudentParticipation.status == "dean_approved"
        ).all()
        
        # Calculate points per student
        student_points = {}
        for p in approved:
            student_points[p.usn] = student_points.get(p.usn, 0) + (p.points_awarded or 0)
        
        # Group by year
        year_stats = {}
        for student in students:
            year = student.year or 0
            if year not in year_stats:
                year_stats[year] = {
                    "year": year,
                    "total_students": 0,
                    "students_with_points": 0,
                    "total_points": 0,
                    "completed_students": 0,
                    "avg_points": 0,
                    "completion_rate": 0
                }
            
            year_stats[year]["total_students"] += 1
            points = student_points.get(student.usn, 0)
            if points > 0:
                year_stats[year]["students_with_points"] += 1
                year_stats[year]["total_points"] += points
            if points >= 100:
                year_stats[year]["completed_students"] += 1
        
        # Calculate rates
        for year, stats in year_stats.items():
            if stats["total_students"] > 0:
                stats["avg_points"] = round(stats["total_points"] / stats["total_students"], 1)
                stats["completion_rate"] = round(
                    (stats["completed_students"] / stats["total_students"]) * 100, 1
                )
        
        return {
            "success": True,
            "year_stats": sorted(year_stats.values(), key=lambda x: x["year"])
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/activities/analytics/branch-wise")
def get_branch_wise_stats(
    year: Optional[int] = Query(None),
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Get activity completion stats grouped by branch/department."""
    user = get_current_user(authorization, db)
    if not user or user.get("type") != "authority":
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        query = db.query(StudentMaster)
        if year:
            query = query.filter(StudentMaster.year == year)
        students = query.all()
        
        # Get all approved participations
        approved = db.query(StudentParticipation).filter(
            StudentParticipation.status == "dean_approved"
        ).all()
        
        student_points = {}
        for p in approved:
            student_points[p.usn] = student_points.get(p.usn, 0) + (p.points_awarded or 0)
        
        departments = {dept.id: dept for dept in db.query(Department).all()}
        
        branch_stats = {}
        for student in students:
            dept = departments.get(student.department_id)
            dept_code = dept.code if dept else "UNK"
            dept_name = dept.name if dept else "Unknown"
            
            if dept_code not in branch_stats:
                branch_stats[dept_code] = {
                    "code": dept_code,
                    "name": dept_name,
                    "total_students": 0,
                    "students_with_points": 0,
                    "total_points": 0,
                    "completed_students": 0,
                    "avg_points": 0,
                    "completion_rate": 0
                }
            
            branch_stats[dept_code]["total_students"] += 1
            points = student_points.get(student.usn, 0)
            if points > 0:
                branch_stats[dept_code]["students_with_points"] += 1
                branch_stats[dept_code]["total_points"] += points
            if points >= 100:
                branch_stats[dept_code]["completed_students"] += 1
        
        # Calculate rates
        for code, stats in branch_stats.items():
            if stats["total_students"] > 0:
                stats["avg_points"] = round(stats["total_points"] / stats["total_students"], 1)
                stats["completion_rate"] = round(
                    (stats["completed_students"] / stats["total_students"]) * 100, 1
                )
        
        # Sort by completion rate descending
        sorted_stats = sorted(branch_stats.values(), key=lambda x: x["completion_rate"], reverse=True)
        
        return {
            "success": True,
            "filter_year": year,
            "branch_stats": sorted_stats
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/activities/analytics/leaderboard")
def get_activity_leaderboard(
    year: Optional[int] = Query(None),
    department_code: Optional[str] = Query(None),
    limit: int = Query(50),
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Get top students by activity points."""
    user = get_current_user(authorization, db)
    if not user or user.get("type") != "authority":
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        # Build student query with filters
        query = db.query(StudentMaster)
        if year:
            query = query.filter(StudentMaster.year == year)
        if department_code:
            dept = db.query(Department).filter(Department.code == department_code).first()
            if dept:
                query = query.filter(StudentMaster.department_id == dept.id)
        
        students = query.all()
        student_map = {s.usn: s for s in students}
        
        # Get all approved participations for these students
        approved = db.query(StudentParticipation).filter(
            StudentParticipation.status == "dean_approved",
            StudentParticipation.usn.in_([s.usn for s in students])
        ).all()
        
        # Calculate points per student
        student_points = {}
        student_activities = {}
        for p in approved:
            student_points[p.usn] = student_points.get(p.usn, 0) + (p.points_awarded or 0)
            student_activities[p.usn] = student_activities.get(p.usn, 0) + 1
        
        departments = {dept.id: dept for dept in db.query(Department).all()}
        
        # Build leaderboard
        leaderboard = []
        for usn, points in student_points.items():
            student = student_map.get(usn)
            if student:
                dept = departments.get(student.department_id)
                leaderboard.append({
                    "usn": usn,
                    "name": student.name,
                    "department": dept.name if dept else "Unknown",
                    "department_code": dept.code if dept else None,
                    "year": student.year,
                    "total_points": points,
                    "activities_completed": student_activities.get(usn, 0),
                    "is_complete": points >= 100
                })
        
        # Sort by points descending
        leaderboard.sort(key=lambda x: x["total_points"], reverse=True)
        
        # Add ranks
        for i, entry in enumerate(leaderboard[:limit]):
            entry["rank"] = i + 1
        
        return {
            "success": True,
            "filters": {
                "year": year,
                "department_code": department_code
            },
            "total_ranked": len(leaderboard),
            "leaderboard": leaderboard[:limit]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/activities/analytics/activity-wise")
def get_activity_wise_stats(
    category_id: Optional[int] = Query(None),
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Get statistics for each activity (participation counts, approval rates)."""
    user = get_current_user(authorization, db)
    if not user or user.get("type") != "authority":
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        # Get all activities
        query = db.query(Activity)
        if category_id:
            query = query.filter(Activity.category_id == category_id)
        activities = query.all()
        
        categories = {cat.id: cat.name for cat in db.query(ActivityCategory).all()}
        
        # Get all participations
        all_participations = db.query(StudentParticipation).all()
        
        # Group by activity
        activity_stats = {}
        for p in all_participations:
            if p.activity_id not in activity_stats:
                activity_stats[p.activity_id] = {
                    "total": 0,
                    "pending": 0,
                    "mentor_approved": 0,
                    "coordinator_approved": 0,
                    "dean_approved": 0,
                    "rejected": 0,
                    "total_points_awarded": 0
                }
            
            activity_stats[p.activity_id]["total"] += 1
            activity_stats[p.activity_id][p.status] = activity_stats[p.activity_id].get(p.status, 0) + 1
            if p.status == "dean_approved":
                activity_stats[p.activity_id]["total_points_awarded"] += (p.points_awarded or 0)
        
        result = []
        for activity in activities:
            stats = activity_stats.get(activity.id, {
                "total": 0, "pending": 0, "mentor_approved": 0,
                "coordinator_approved": 0, "dean_approved": 0, "rejected": 0,
                "total_points_awarded": 0
            })
            
            approval_rate = 0
            if stats["total"] > 0:
                approval_rate = round((stats["dean_approved"] / stats["total"]) * 100, 1)
            
            result.append({
                "activity_id": activity.id,
                "title": activity.title,
                "category_id": activity.category_id,
                "category_name": categories.get(activity.category_id, "Unknown"),
                "points_per_completion": activity.points,
                "duration_hours": activity.duration_hours,
                "total_submissions": stats["total"],
                "pending": stats["pending"],
                "in_progress": stats["mentor_approved"] + stats["coordinator_approved"],
                "approved": stats["dean_approved"],
                "rejected": stats["rejected"],
                "approval_rate": approval_rate,
                "total_points_awarded": stats["total_points_awarded"]
            })
        
        # Sort by total submissions descending
        result.sort(key=lambda x: x["total_submissions"], reverse=True)
        
        return {
            "success": True,
            "filter_category_id": category_id,
            "activity_stats": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/activities/analytics/overview")
def get_activity_overview(
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Get overall activity system statistics for the Dean dashboard."""
    user = get_current_user(authorization, db)
    if not user or user.get("type") != "authority":
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        # Total counts
        total_students = db.query(StudentMaster).count()
        total_activities = db.query(Activity).filter(Activity.is_active == True).count()
        total_categories = db.query(ActivityCategory).count()
        
        # Participation stats
        all_participations = db.query(StudentParticipation).all()
        status_counts = {}
        for p in all_participations:
            status_counts[p.status] = status_counts.get(p.status, 0) + 1
        
        # Students with approved points
        approved = db.query(StudentParticipation).filter(
            StudentParticipation.status == "dean_approved"
        ).all()
        
        students_with_points = len(set(p.usn for p in approved))
        total_points_awarded = sum(p.points_awarded or 0 for p in approved)
        
        # Calculate points per student
        student_points = {}
        for p in approved:
            student_points[p.usn] = student_points.get(p.usn, 0) + (p.points_awarded or 0)
        
        completed_students = len([usn for usn, pts in student_points.items() if pts >= 100])
        
        # Category distribution
        activities = {act.id: act for act in db.query(Activity).all()}
        categories = {cat.id: cat.name for cat in db.query(ActivityCategory).all()}
        
        category_distribution = {cat_name: 0 for cat_name in categories.values()}
        for p in approved:
            if p.activity_id in activities:
                cat_id = activities[p.activity_id].category_id
                cat_name = categories.get(cat_id, "Unknown")
                category_distribution[cat_name] += (p.points_awarded or 0)
        
        return {
            "success": True,
            "overview": {
                "total_students": total_students,
                "students_with_points": students_with_points,
                "students_without_points": total_students - students_with_points,
                "completed_students": completed_students,
                "completion_percentage": round((completed_students / total_students) * 100, 1) if total_students > 0 else 0,
                "total_activities": total_activities,
                "total_categories": total_categories,
                "total_participations": len(all_participations),
                "total_points_awarded": total_points_awarded,
                "avg_points_per_student": round(total_points_awarded / students_with_points, 1) if students_with_points > 0 else 0
            },
            "status_breakdown": status_counts,
            "category_distribution": category_distribution,
            "pending_actions": {
                "pending_mentor_review": status_counts.get("pending", 0),
                "pending_coordinator_review": status_counts.get("mentor_approved", 0),
                "pending_dean_review": status_counts.get("coordinator_approved", 0)
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/activities/search-students")
def search_students_for_activity(
    query: str = Query(None, min_length=2),
    year: Optional[int] = Query(None),
    department_code: Optional[str] = Query(None),
    has_points: Optional[bool] = Query(None),
    limit: int = Query(50),
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Search students for activity management (Dean view)."""
    user = get_current_user(authorization, db)
    if not user or user.get("type") != "authority":
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        # Build query
        student_query = db.query(StudentMaster)
        
        if query:
            search_term = f"%{query}%"
            student_query = student_query.filter(
                or_(
                    StudentMaster.usn.ilike(search_term),
                    StudentMaster.name.ilike(search_term),
                    StudentMaster.email.ilike(search_term)
                )
            )
        
        if year:
            student_query = student_query.filter(StudentMaster.year == year)
        
        if department_code:
            dept = db.query(Department).filter(Department.code == department_code).first()
            if dept:
                student_query = student_query.filter(StudentMaster.department_id == dept.id)
        
        students = student_query.limit(limit * 2).all()  # Get more to filter later
        
        # Get points for each student
        approved = db.query(StudentParticipation).filter(
            StudentParticipation.status == "dean_approved",
            StudentParticipation.usn.in_([s.usn for s in students])
        ).all()
        
        student_points = {}
        for p in approved:
            student_points[p.usn] = student_points.get(p.usn, 0) + (p.points_awarded or 0)
        
        departments = {dept.id: dept for dept in db.query(Department).all()}
        
        result = []
        for student in students:
            points = student_points.get(student.usn, 0)
            
            # Filter by has_points
            if has_points is True and points == 0:
                continue
            if has_points is False and points > 0:
                continue
            
            dept = departments.get(student.department_id)
            result.append({
                "usn": student.usn,
                "name": student.name,
                "email": student.email,
                "department": dept.name if dept else "Unknown",
                "department_code": dept.code if dept else None,
                "year": student.year,
                "total_points": points,
                "is_complete": points >= 100
            })
            
            if len(result) >= limit:
                break
        
        return {
            "success": True,
            "count": len(result),
            "students": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/activities/at-risk-students")
def get_at_risk_students(
    year: Optional[int] = Query(None),
    min_threshold: int = Query(25, description="Minimum expected points threshold"),
    authorization: str = Header(None),
    db: Session = Depends(get_db)
):
    """Get students with low/no activity points (for proactive counseling)."""
    user = get_current_user(authorization, db)
    if not user or user.get("type") != "authority":
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    try:
        # Get students
        query = db.query(StudentMaster)
        if year:
            query = query.filter(StudentMaster.year == year)
        students = query.all()
        
        # Get approved points
        approved = db.query(StudentParticipation).filter(
            StudentParticipation.status == "dean_approved"
        ).all()
        
        student_points = {}
        for p in approved:
            student_points[p.usn] = student_points.get(p.usn, 0) + (p.points_awarded or 0)
        
        departments = {dept.id: dept for dept in db.query(Department).all()}
        
        # Find at-risk students
        at_risk = []
        for student in students:
            points = student_points.get(student.usn, 0)
            if points < min_threshold:
                dept = departments.get(student.department_id)
                at_risk.append({
                    "usn": student.usn,
                    "name": student.name,
                    "email": student.email,
                    "department": dept.name if dept else "Unknown",
                    "department_code": dept.code if dept else None,
                    "year": student.year,
                    "current_points": points,
                    "deficit": 100 - points,
                    "risk_level": "critical" if points == 0 else ("high" if points < 25 else "medium")
                })
        
        # Sort by points ascending (most at-risk first)
        at_risk.sort(key=lambda x: x["current_points"])
        
        # Group by risk level
        critical = [s for s in at_risk if s["risk_level"] == "critical"]
        high = [s for s in at_risk if s["risk_level"] == "high"]
        medium = [s for s in at_risk if s["risk_level"] == "medium"]
        
        return {
            "success": True,
            "filter_year": year,
            "threshold": min_threshold,
            "summary": {
                "total_at_risk": len(at_risk),
                "critical_count": len(critical),
                "high_risk_count": len(high),
                "medium_risk_count": len(medium)
            },
            "at_risk_students": at_risk[:100]  # Limit to top 100
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ======================== CLUB ENDPOINTS ========================

@app.get("/club/profile")
def get_club_profile(user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get club profile information."""
    if user.get("type") != "club":
        raise HTTPException(status_code=403, detail="Only clubs can access this")
    
    try:
        club_id = int(user.get("id"))
        club = db.query(Club).filter(Club.id == club_id).first()
        
        if not club:
            raise HTTPException(status_code=404, detail="Club not found")
        
        # Get member count
        member_count = db.query(ClubStudent).filter(
            ClubStudent.club_id == club_id,
            ClubStudent.is_active == True
        ).count()
        
        # Get department name
        dept_name = None
        if club.department_id:
            dept = db.query(Department).filter(Department.id == club.department_id).first()
            if dept:
                dept_name = dept.name
        
        # Get faculty advisor name
        advisor_name = None
        if club.faculty_advisor_id:
            advisor = db.query(Authority).filter(Authority.id == club.faculty_advisor_id).first()
            if advisor:
                advisor_name = advisor.name
        
        # Calculate total activity points of all members
        member_ids = [m.student_id for m in db.query(ClubStudent).filter(
            ClubStudent.club_id == club_id,
            ClubStudent.is_active == True
        ).all()]
        
        total_points = 0
        if member_ids:
            summaries = db.query(StudentActivitySummary).filter(
                StudentActivitySummary.student_id.in_(member_ids)
            ).all()
            total_points = sum(s.total_points for s in summaries)
        
        return {
            "success": True,
            "club": {
                "id": club.id,
                "name": club.name,
                "code": club.code,
                "email": club.email,
                "focus_area": club.focus_area,
                "description": club.description,
                "category": club.category,
                "department": dept_name,
                "faculty_advisor": advisor_name,
                "logo_url": club.logo_url,
                "founded_year": club.founded_year,
                "is_active": club.is_active,
                "member_count": member_count,
                "total_member_points": total_points
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/club/members")
def get_club_members(user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get all members of the club with their activity points."""
    if user.get("type") != "club":
        raise HTTPException(status_code=403, detail="Only clubs can access this")
    
    try:
        club_id = int(user.get("id"))
        
        # Get all club memberships
        memberships = db.query(ClubStudent).filter(
            ClubStudent.club_id == club_id
        ).all()
        
        members = []
        for m in memberships:
            # Get student details
            student = db.query(StudentMaster).filter(StudentMaster.usn == m.usn).first()
            
            # Get activity summary
            summary = db.query(StudentActivitySummary).filter(
                StudentActivitySummary.student_id == m.student_id
            ).first()
            
            # Get department
            dept_name = None
            if student and student.department_id:
                dept = db.query(Department).filter(Department.id == student.department_id).first()
                if dept:
                    dept_name = dept.name
            
            members.append({
                "student_id": m.student_id,
                "usn": m.usn,
                "name": student.name if student else None,
                "email": student.email if student else None,
                "department": dept_name,
                "year": student.year if student else None,
                "club_role": m.role,
                "joined_at": m.joined_at,
                "is_active": m.is_active,
                "events_participated": m.events_participated,
                "events_organized": m.events_organized,
                "activity_points": summary.total_points if summary else 0,
                "is_complete": summary.is_complete if summary else False
            })
        
        # Sort by role priority then by points
        role_order = {"president": 0, "vice_president": 1, "secretary": 2, "treasurer": 3, "coordinator": 4, "core_team": 5, "member": 6}
        members.sort(key=lambda x: (role_order.get(x["club_role"], 99), -x["activity_points"]))
        
        return {
            "success": True,
            "club_id": club_id,
            "total_members": len(members),
            "active_members": len([m for m in members if m["is_active"]]),
            "members": members
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/club/leaderboard")
def get_club_member_leaderboard(user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get leaderboard of club members by activity points."""
    if user.get("type") != "club":
        raise HTTPException(status_code=403, detail="Only clubs can access this")
    
    try:
        club_id = int(user.get("id"))
        
        # Get active members
        memberships = db.query(ClubStudent).filter(
            ClubStudent.club_id == club_id,
            ClubStudent.is_active == True
        ).all()
        
        member_data = []
        for m in memberships:
            student = db.query(StudentMaster).filter(StudentMaster.usn == m.usn).first()
            summary = db.query(StudentActivitySummary).filter(
                StudentActivitySummary.student_id == m.student_id
            ).first()
            
            member_data.append({
                "rank": 0,
                "usn": m.usn,
                "name": student.name if student else None,
                "club_role": m.role,
                "total_points": summary.total_points if summary else 0,
                "rural_outreach": summary.rural_outreach_points if summary else 0,
                "social_service": summary.social_service_points if summary else 0,
                "sustainability": summary.sustainability_points if summary else 0,
                "technical_skills": summary.technical_skills_points if summary else 0,
                "entrepreneurship": summary.entrepreneurship_points if summary else 0,
                "is_complete": summary.is_complete if summary else False,
                "certificate_generated": summary.certificate_generated if summary else False
            })
        
        # Sort by total points descending
        member_data.sort(key=lambda x: -x["total_points"])
        
        # Add ranks
        for i, m in enumerate(member_data, 1):
            m["rank"] = i
        
        # Calculate club stats
        total_points = sum(m["total_points"] for m in member_data)
        avg_points = total_points / len(member_data) if member_data else 0
        completed = len([m for m in member_data if m["is_complete"]])
        
        return {
            "success": True,
            "club_id": club_id,
            "stats": {
                "total_members": len(member_data),
                "total_points": total_points,
                "average_points": round(avg_points, 1),
                "members_completed": completed,
                "completion_rate": round(completed / len(member_data) * 100, 1) if member_data else 0
            },
            "leaderboard": member_data
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/club/activity-request")
def create_club_activity_request(
    title: str = Query(...),
    description: str = Query(...),
    category_id: Optional[int] = Query(None),
    proposed_points: int = Query(5),
    proposed_hours: Optional[int] = Query(None),
    event_date: Optional[str] = Query(None),
    venue: Optional[str] = Query(None),
    expected_participants: Optional[int] = Query(None),
    user: Dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Submit a request to organize an activity that can award points."""
    if user.get("type") != "club":
        raise HTTPException(status_code=403, detail="Only clubs can submit activity requests")
    
    try:
        club_id = int(user.get("id"))
        
        # Parse event date if provided
        parsed_date = None
        if event_date:
            try:
                parsed_date = datetime.strptime(event_date, "%Y-%m-%d")
            except:
                pass
        
        request = ClubActivityRequest(
            club_id=club_id,
            title=title,
            description=description,
            activity_category_id=category_id,
            proposed_points=proposed_points,
            proposed_hours=proposed_hours,
            event_date=parsed_date,
            venue=venue,
            expected_participants=expected_participants,
            status="pending"
        )
        
        db.add(request)
        db.commit()
        db.refresh(request)
        
        return {
            "success": True,
            "message": "Activity request submitted successfully",
            "request_id": request.id
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/club/activity-requests")
def get_club_activity_requests(user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get all activity requests made by the club."""
    if user.get("type") != "club":
        raise HTTPException(status_code=403, detail="Only clubs can access this")
    
    try:
        club_id = int(user.get("id"))
        
        requests = db.query(ClubActivityRequest).filter(
            ClubActivityRequest.club_id == club_id
        ).order_by(ClubActivityRequest.created_at.desc()).all()
        
        # Get category names
        categories = {cat.id: cat.name for cat in db.query(ActivityCategory).all()}
        
        return {
            "success": True,
            "count": len(requests),
            "requests": [
                {
                    "id": r.id,
                    "title": r.title,
                    "description": r.description,
                    "category": categories.get(r.activity_category_id),
                    "proposed_points": r.proposed_points,
                    "proposed_hours": r.proposed_hours,
                    "event_date": r.event_date,
                    "venue": r.venue,
                    "expected_participants": r.expected_participants,
                    "status": r.status,
                    "approval_remarks": r.approval_remarks,
                    "approved_at": r.approved_at,
                    "created_at": r.created_at
                }
                for r in requests
            ]
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/club/add-member")
def add_club_member(
    usn: str = Query(...),
    role: str = Query("member"),
    user: Dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Add a student to the club."""
    if user.get("type") != "club":
        raise HTTPException(status_code=403, detail="Only clubs can add members")
    
    try:
        club_id = int(user.get("id"))
        
        # Find the student
        student_profile = db.query(StudentProfile).filter(StudentProfile.usn == usn).first()
        if not student_profile:
            raise HTTPException(status_code=404, detail=f"Student with USN {usn} not found")
        
        # Check if already a member
        existing = db.query(ClubStudent).filter(
            ClubStudent.club_id == club_id,
            ClubStudent.student_id == student_profile.id
        ).first()
        
        if existing:
            if existing.is_active:
                raise HTTPException(status_code=400, detail="Student is already a member")
            else:
                # Reactivate membership
                existing.is_active = True
                existing.role = role
                db.commit()
                return {
                    "success": True,
                    "message": f"Student {usn} membership reactivated"
                }
        
        # Add new membership
        membership = ClubStudent(
            club_id=club_id,
            student_id=student_profile.id,
            usn=usn,
            role=role,
            is_active=True
        )
        
        db.add(membership)
        db.commit()
        
        return {
            "success": True,
            "message": f"Student {usn} added to club successfully"
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/clubs")
def list_all_clubs(db: Session = Depends(get_db)):
    """Public endpoint to list all active clubs."""
    try:
        clubs = db.query(Club).filter(Club.is_active == True).all()
        
        club_list = []
        for club in clubs:
            # Get member count
            member_count = db.query(ClubStudent).filter(
                ClubStudent.club_id == club.id,
                ClubStudent.is_active == True
            ).count()
            
            # Get department
            dept_name = None
            if club.department_id:
                dept = db.query(Department).filter(Department.id == club.department_id).first()
                if dept:
                    dept_name = dept.name
            
            club_list.append({
                "id": club.id,
                "name": club.name,
                "code": club.code,
                "category": club.category,
                "focus_area": club.focus_area,
                "department": dept_name,
                "description": club.description,
                "logo_url": club.logo_url,
                "member_count": member_count,
                "founded_year": club.founded_year
            })
        
        return {
            "success": True,
            "count": len(club_list),
            "clubs": club_list
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/clubs/leaderboard")
def get_clubs_leaderboard(db: Session = Depends(get_db)):
    """Get leaderboard of all clubs by total member activity points."""
    try:
        clubs = db.query(Club).filter(Club.is_active == True).all()
        
        club_stats = []
        for club in clubs:
            # Get active members
            memberships = db.query(ClubStudent).filter(
                ClubStudent.club_id == club.id,
                ClubStudent.is_active == True
            ).all()
            
            member_ids = [m.student_id for m in memberships]
            
            # Calculate total points
            total_points = 0
            completed_count = 0
            if member_ids:
                summaries = db.query(StudentActivitySummary).filter(
                    StudentActivitySummary.student_id.in_(member_ids)
                ).all()
                total_points = sum(s.total_points for s in summaries)
                completed_count = len([s for s in summaries if s.is_complete])
            
            member_count = len(memberships)
            avg_points = total_points / member_count if member_count > 0 else 0
            
            club_stats.append({
                "rank": 0,
                "club_id": club.id,
                "name": club.name,
                "code": club.code,
                "category": club.category,
                "focus_area": club.focus_area,
                "member_count": member_count,
                "total_points": total_points,
                "average_points": round(avg_points, 1),
                "members_completed": completed_count,
                "completion_rate": round(completed_count / member_count * 100, 1) if member_count > 0 else 0
            })
        
        # Sort by total points descending
        club_stats.sort(key=lambda x: -x["total_points"])
        
        # Add ranks
        for i, c in enumerate(club_stats, 1):
            c["rank"] = i
        
        return {
            "success": True,
            "count": len(club_stats),
            "leaderboard": club_stats
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/admin/club-requests")
def get_all_club_activity_requests(user: Dict = Depends(get_current_user), db: Session = Depends(get_db)):
    """Admin/Dean endpoint to view all club activity requests."""
    role = user.get("role")
    if role not in ["admin", "dean"]:
        raise HTTPException(status_code=403, detail="Only admin or dean can access this")
    
    try:
        requests = db.query(ClubActivityRequest).order_by(
            ClubActivityRequest.created_at.desc()
        ).all()
        
        # Get club names
        clubs = {c.id: c for c in db.query(Club).all()}
        categories = {cat.id: cat.name for cat in db.query(ActivityCategory).all()}
        
        return {
            "success": True,
            "count": len(requests),
            "requests": [
                {
                    "id": r.id,
                    "club_id": r.club_id,
                    "club_name": clubs.get(r.club_id).name if clubs.get(r.club_id) else None,
                    "club_code": clubs.get(r.club_id).code if clubs.get(r.club_id) else None,
                    "title": r.title,
                    "description": r.description,
                    "category": categories.get(r.activity_category_id),
                    "proposed_points": r.proposed_points,
                    "proposed_hours": r.proposed_hours,
                    "event_date": r.event_date,
                    "venue": r.venue,
                    "expected_participants": r.expected_participants,
                    "status": r.status,
                    "created_at": r.created_at
                }
                for r in requests
            ]
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.put("/admin/club-request/{request_id}/approve")
def approve_club_activity_request(
    request_id: int,
    approved_points: Optional[int] = Query(None),
    remarks: Optional[str] = Query(None),
    user: Dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Approve a club activity request and create the activity."""
    role = user.get("role")
    if role not in ["admin", "dean"]:
        raise HTTPException(status_code=403, detail="Only admin or dean can approve requests")
    
    try:
        request = db.query(ClubActivityRequest).filter(ClubActivityRequest.id == request_id).first()
        if not request:
            raise HTTPException(status_code=404, detail="Request not found")
        
        if request.status != "pending":
            raise HTTPException(status_code=400, detail=f"Request is already {request.status}")
        
        # Create the activity
        points = approved_points if approved_points else request.proposed_points
        
        activity = Activity(
            category_id=request.activity_category_id,
            title=request.title,
            description=request.description,
            points=points,
            duration_hours=request.proposed_hours,
            is_active=True
        )
        db.add(activity)
        db.flush()
        
        # Update the request
        request.status = "approved"
        request.approved_by = user.get("id")
        request.approved_at = datetime.utcnow()
        request.approval_remarks = remarks
        request.linked_activity_id = activity.id
        
        db.commit()
        
        return {
            "success": True,
            "message": "Request approved and activity created",
            "activity_id": activity.id
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


# ======================== SERVER STARTUP ========================

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
