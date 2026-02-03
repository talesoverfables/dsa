from fastapi import HTTPException, Depends, Header
from sqlalchemy.orm import Session
from database import get_db
from models import StudentProfile, Authority, Role, Department, StudentMaster, Club
from typing import Optional, Dict
import bcrypt
import jwt
import os
from datetime import datetime, timedelta

# JWT configuration
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-change-in-production")
ALGORITHM = "HS256"
TOKEN_EXPIRATION_HOURS = 24

# Password hashing utilities
def hash_password(password: str) -> str:
    """Hash a password using bcrypt."""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash."""
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))


def create_jwt_token(data: Dict) -> str:
    """Create a JWT token with the provided data."""
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(hours=TOKEN_EXPIRATION_HOURS)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


def authenticate_user(db: Session, email: str, password: str) -> Optional[Dict]:
    """Authenticate user by email and password.
    
    Checks in order:
    1. Club (if email matches club pattern)
    2. Student (if email contains a dot before @)
    3. Authority (faculty/admin/dean)
    """
    import re
    
    # First, check if it's a club email by querying the database
    club = db.query(Club).filter(Club.email == email).first()
    if club:
        try:
            if verify_password(password, club.password_hash):
                department_name = None
                if club.department_id:
                    dept = db.query(Department).filter(Department.id == club.department_id).first()
                    if dept:
                        department_name = dept.name
                
                return {
                    "id": str(club.id),
                    "email": club.email,
                    "type": "club",
                    "role": "club",
                    "name": club.name,
                    "code": club.code,
                    "category": club.category,
                    "focus_area": club.focus_area,
                    "department": department_name
                }
            else:
                print(f"DEBUG: Club found but password mismatch for {email}")
        except Exception as e:
            print(f"DEBUG: Password verification error for club {email}: {str(e)}")
    
    # Check if email contains a dot before @
    has_dot_before_at = "." in email.split("@")[0] if "@" in email else False
    
    if has_dot_before_at:
        # Student email format (e.g., sumi.is23@rvce.edu.in)
        # Check student profile first
        student = db.query(StudentProfile).filter(StudentProfile.email == email).first()
        if student:
            try:
                if verify_password(password, student.password_hash):
                    # Get student master details
                    student_master = db.query(StudentMaster).filter(StudentMaster.usn == student.usn).first()
                    
                    role_name = "student"
                    department_name = None
                    
                    if student_master:
                        # Get role
                        role = db.query(Role).filter(Role.id == student_master.role_id).first()
                        if role:
                            role_name = role.name
                        
                        # Get department
                        if student_master.department_id:
                            dept = db.query(Department).filter(Department.id == student_master.department_id).first()
                            if dept:
                                department_name = dept.name
                    
                    return {
                        "id": student.id,
                        "email": student.email,
                        "type": "student",
                        "usn": student.usn,
                        "name": student_master.name if student_master else None,
                        "role": role_name,
                        "department": department_name
                    }
                else:
                    print(f"DEBUG: Student found but password mismatch for {email}")
            except Exception as e:
                print(f"DEBUG: Password verification error for student {email}: {str(e)}")
        else:
            print(f"DEBUG: No student found with email {email}")
        
        # Fallback to authority if student not found
        authority = db.query(Authority).filter(Authority.email == email).first()
        if authority:
            try:
                if verify_password(password, authority.password_hash):
                    role = db.query(Role).filter(Role.id == authority.role_id).first()
                    department_name = None
                    
                    if authority.department_id:
                        dept = db.query(Department).filter(Department.id == authority.department_id).first()
                        if dept:
                            department_name = dept.name
                    
                    return {
                        "id": authority.id,
                        "email": authority.email,
                        "type": "authority",
                        "role": role.name if role else "unknown",
                        "name": authority.name,
                        "department": department_name
                    }
            except Exception as e:
                print(f"DEBUG: Password verification error for authority {email}: {str(e)}")
    
    else:
        # Authority email format (e.g., sagarbm@rvce.edu.in)
        # Check authority table first
        authority = db.query(Authority).filter(Authority.email == email).first()
        if authority:
            try:
                if verify_password(password, authority.password_hash):
                    role = db.query(Role).filter(Role.id == authority.role_id).first()
                    department_name = None
                    
                    if authority.department_id:
                        dept = db.query(Department).filter(Department.id == authority.department_id).first()
                        if dept:
                            department_name = dept.name
                    
                    return {
                        "id": authority.id,
                        "email": authority.email,
                        "type": "authority",
                        "role": role.name if role else "unknown",
                        "name": authority.name,
                        "department": department_name
                    }
                else:
                    print(f"DEBUG: Authority found but password mismatch for {email}")
            except Exception as e:
                print(f"DEBUG: Password verification error for authority {email}: {str(e)}")
        else:
            print(f"DEBUG: No authority found with email {email}")
        
        # Fallback to student if authority not found
        student = db.query(StudentProfile).filter(StudentProfile.email == email).first()
        if student:
            try:
                if verify_password(password, student.password_hash):
                    # Get student master details
                    student_master = db.query(StudentMaster).filter(StudentMaster.usn == student.usn).first()
                    
                    role_name = "student"
                    department_name = None
                    
                    if student_master:
                        # Get role
                        role = db.query(Role).filter(Role.id == student_master.role_id).first()
                        if role:
                            role_name = role.name
                        
                        # Get department
                        if student_master.department_id:
                            dept = db.query(Department).filter(Department.id == student_master.department_id).first()
                            if dept:
                                department_name = dept.name
                    
                    return {
                        "id": student.id,
                        "email": student.email,
                        "type": "student",
                        "usn": student.usn,
                        "name": student_master.name if student_master else None,
                        "role": role_name,
                        "department": department_name
                    }
                else:
                    print(f"DEBUG: Student found but password mismatch for {email}")
            except Exception as e:
                print(f"DEBUG: Password verification error for student {email}: {str(e)}")
    
    return None


def get_current_user(authorization: str = Header(None), db: Session = Depends(get_db)) -> Dict:
    """
    Verify JWT token from request header and get current user.
    """
    if not authorization:
        raise HTTPException(status_code=401, detail="Authorization header missing")
    
    # Extract token from "Bearer <token>"
    try:
        scheme, token = authorization.split()
        if scheme.lower() != "bearer":
            raise HTTPException(status_code=401, detail="Invalid authorization scheme")
    except ValueError:
        raise HTTPException(status_code=401, detail="Invalid authorization format")
    
    try:
        # Decode JWT token
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("id")
        user_type = payload.get("type")
        
        if not user_id or not user_type:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        if user_type == "student":
            # Try to find student
            student = db.query(StudentProfile).filter(StudentProfile.id == user_id).first()
            if student:
                student_master = db.query(StudentMaster).filter(StudentMaster.usn == student.usn).first()
                
                role_name = "student"
                department_name = None
                
                if student_master:
                    role = db.query(Role).filter(Role.id == student_master.role_id).first()
                    if role:
                        role_name = role.name
                    
                    if student_master.department_id:
                        dept = db.query(Department).filter(Department.id == student_master.department_id).first()
                        if dept:
                            department_name = dept.name
                
                return {
                    "id": student.id,
                    "email": student.email,
                    "type": "student",
                    "usn": student.usn,
                    "name": student_master.name if student_master else None,
                    "role": role_name,
                    "department": department_name
                }
        
        elif user_type == "authority":
            # Try to find authority
            authority = db.query(Authority).filter(Authority.id == user_id).first()
            if authority:
                role = db.query(Role).filter(Role.id == authority.role_id).first()
                department_name = None
                
                if authority.department_id:
                    dept = db.query(Department).filter(Department.id == authority.department_id).first()
                    if dept:
                        department_name = dept.name
                
                return {
                    "id": authority.id,
                    "email": authority.email,
                    "type": "authority",
                    "role": role.name if role else "unknown",
                    "name": authority.name,
                    "department": department_name
                }
        
        elif user_type == "club":
            # Try to find club
            club = db.query(Club).filter(Club.id == int(user_id)).first()
            if club:
                department_name = None
                if club.department_id:
                    dept = db.query(Department).filter(Department.id == club.department_id).first()
                    if dept:
                        department_name = dept.name
                
                return {
                    "id": str(club.id),
                    "email": club.email,
                    "type": "club",
                    "role": "club",
                    "name": club.name,
                    "code": club.code,
                    "category": club.category,
                    "focus_area": club.focus_area,
                    "department": department_name
                }
        
        raise HTTPException(status_code=401, detail="User not found")
    
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Unauthorized: {str(e)}")


async def get_user_email(user: Dict = Depends(get_current_user)) -> str:
    """
    Dependency to get the email of the logged-in user.
    """
    return user.get("email", "")


async def get_user_id(user: Dict = Depends(get_current_user)) -> str:
    """
    Dependency to get the ID of the logged-in user.
    """
    return user.get("id", "")
