from fastapi import HTTPException, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import StudentProfile, Authority, Role
from typing import Optional, Dict
from auth import get_current_user
import re

# Role constants
ROLE_STUDENT = "student"
ROLE_FACULTY = "faculty"
ROLE_ADMIN = "admin"
ROLE_DEAN = "dean"

# Specific dean emails
DEAN_EMAILS = ["dean.academics@rvce.edu.in", "dean.studentaffairs@rvce.edu.in"]

# Email patterns
STUDENT_EMAIL_PATTERN = r"^[a-z]+\.[a-z]{2,3}\d{2}@rvce\.edu\.in$"  # e.g., nehap.cs23@rvce.edu.in
FACULTY_EMAIL_PATTERN = r"^[a-z]+@rvce\.edu\.in$"  # e.g., john@rvce.edu.in (but not dean emails)


def identify_role_by_email(email: str) -> Optional[str]:
    """
    Identify user role based on email format.
    Returns: "student", "faculty", "dean", or None
    """
    email_lower = email.lower()
    
    # Check if dean
    if email_lower in DEAN_EMAILS:
        return ROLE_DEAN
    
    # Check if student (format: name.branch+year@rvce.edu.in)
    if re.match(STUDENT_EMAIL_PATTERN, email_lower):
        return ROLE_STUDENT
    
    # Check if faculty (format: name@rvce.edu.in)
    if re.match(FACULTY_EMAIL_PATTERN, email_lower) and "@rvce.edu.in" in email_lower:
        return ROLE_FACULTY
    
    return None


def get_user_role(user: Dict, db: Session = Depends(get_db)) -> str:
    """
    Determine user's role based on their database records and email format.
    Priority: Database records > Email format fallback
    Returns: "student", "faculty", "admin", "dean", or "unknown"
    """
    email = user.get("email", "").lower()
    user_id = user.get("id")
    user_type = user.get("type")
    
    try:
        # If user type is already determined during auth, use it
        if user_type == "student":
            return ROLE_STUDENT
        elif user_type == "authority":
            role = user.get("role", "unknown").lower()
            return role if role in [ROLE_FACULTY, ROLE_ADMIN, ROLE_DEAN] else "unknown"
        
        # Fallback: Query database
        # First, check database for student
        student = db.query(StudentProfile).filter(StudentProfile.id == user_id).first()
        if student:
            return ROLE_STUDENT
        
        # Check database for authority (faculty, admin, dean)
        authority = db.query(Authority).filter(Authority.id == user_id).first()
        if authority:
            role = db.query(Role).filter(Role.id == authority.role_id).first()
            if role:
                role_name = role.name.lower()
                return role_name if role_name in [ROLE_FACULTY, ROLE_ADMIN, ROLE_DEAN] else "unknown"
        
        # Fallback: Try to identify by email format
        email_based_role = identify_role_by_email(email)
        if email_based_role:
            return email_based_role
        
        return "unknown"
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error determining role: {str(e)}")


def require_student(role: str = Depends(get_user_role)) -> str:
    """Dependency to require student role."""
    if role != ROLE_STUDENT:
        raise HTTPException(status_code=403, detail="Only students can access this resource")
    return role


def require_faculty(role: str = Depends(get_user_role)) -> str:
    """Dependency to require faculty role."""
    if role not in [ROLE_FACULTY, ROLE_ADMIN, ROLE_DEAN]:
        raise HTTPException(status_code=403, detail="Only faculty can access this resource")
    return role


def require_admin(role: str = Depends(get_user_role)) -> str:
    """Dependency to require admin role."""
    if role not in [ROLE_ADMIN, ROLE_DEAN]:
        raise HTTPException(status_code=403, detail="Only admins can access this resource")
    return role


async def require_dean(role: str = Depends(get_user_role)) -> str:
    """Dependency to require dean role."""
    if role != ROLE_DEAN:
        raise HTTPException(status_code=403, detail="Only deans can access this resource")
    return role
