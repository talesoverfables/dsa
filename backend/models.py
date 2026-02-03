from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime
from database import Base

# Models for SQLite database


class Role(Base):
    """Role model for storing user roles (student, faculty, admin, dean)."""
    __tablename__ = "role"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), unique=True, nullable=False, index=True)  # e.g., 'student', 'faculty', 'admin', 'dean'
    created_at = Column(DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f"<Role(id={self.id}, name='{self.name}')>"


class Department(Base):
    """Department model."""
    __tablename__ = "department"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)
    code = Column(String(20), unique=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f"<Department(id={self.id}, name='{self.name}')>"


class StudentMaster(Base):
    """Student master record (imported from bulk upload)."""
    __tablename__ = "student_master"
    
    id = Column(Integer, primary_key=True, index=True)
    usn = Column(String(20), unique=True, nullable=False, index=True)
    name = Column(String(100), nullable=True)
    email = Column(String(100), nullable=True, index=True)
    department_id = Column(Integer, ForeignKey("department.id"), nullable=True, index=True)
    role_id = Column(Integer, ForeignKey("role.id"), nullable=False, default=1, index=True)  # Default to student role (id=1)
    branch = Column(String(20), nullable=True)
    year = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f"<StudentMaster(usn='{self.usn}', name='{self.name}')>"


class StudentProfile(Base):
    """Student profile linked to auth user."""
    __tablename__ = "student_profile"
    
    id = Column(String(255), primary_key=True, index=True)  # Auth user ID
    usn = Column(String(20), ForeignKey("student_master.usn"), nullable=False, index=True)
    email = Column(String(100), nullable=False, unique=True, index=True)
    password_hash = Column(String(255), nullable=False)  # For password hashing
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f"<StudentProfile(id='{self.id}', usn='{self.usn}')>"


class Authority(Base):
    """Authority model for faculty/admin/dean users."""
    __tablename__ = "authority"
    
    id = Column(String(255), primary_key=True, index=True)  # Auth user ID
    email = Column(String(100), nullable=False, unique=True, index=True)
    password_hash = Column(String(255), nullable=False)
    name = Column(String(100), nullable=True)
    role_id = Column(Integer, ForeignKey("role.id"), nullable=False, index=True)
    department_id = Column(Integer, ForeignKey("department.id"), nullable=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f"<Authority(id='{self.id}', email='{self.email}')>"


class GrievanceCategory(Base):
    """Categories for grievances."""
    __tablename__ = "grievance_category"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f"<GrievanceCategory(id={self.id}, name='{self.name}')>"


class Grievance(Base):
    """Main grievance model."""
    __tablename__ = "grievance"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    student_id = Column(String(255), ForeignKey("student_profile.id"), nullable=False, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    complaint = Column(String(100), nullable=True, index=True)  # e.g., "WiFi Issue", "Hostel Issue"
    category_id = Column(Integer, ForeignKey("grievance_category.id"), nullable=True, index=True)
    status = Column(String(50), default="submitted", nullable=False, index=True)  # submitted, assigned, in-progress, resolved, rejected
    assigned_to = Column(String(255), ForeignKey("authority.id"), nullable=True, index=True)  # Faculty/Admin ID
    priority = Column(String(20), default="medium", nullable=True)  # low, medium, high
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    resolved_at = Column(DateTime, nullable=True)
    resolution_notes = Column(Text, nullable=True)
    dean_feedback = Column(Text, nullable=True)  # Dean's feedback/comments (separate from resolution)
    
    def __repr__(self):
        return f"<Grievance(id={self.id}, title='{self.title}', status='{self.status}')>"


class GrievanceComment(Base):
    """Comments/notes on grievances."""
    __tablename__ = "grievance_comment"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    grievance_id = Column(Integer, ForeignKey("grievance.id"), nullable=False, index=True)
    user_id = Column(String(255), nullable=False, index=True)  # Can be student or authority
    comment = Column(Text, nullable=False)
    is_internal = Column(Boolean, default=False)  # Internal notes not visible to student
    created_at = Column(DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f"<GrievanceComment(id={self.id}, grievance_id={self.grievance_id})>"


class GrievanceAttachment(Base):
    """File attachments for grievances."""
    __tablename__ = "grievance_attachment"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    grievance_id = Column(Integer, ForeignKey("grievance.id"), nullable=False, index=True)
    file_name = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_size = Column(Integer, nullable=True)
    uploaded_by = Column(String(255), nullable=False, index=True)  # User ID
    created_at = Column(DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f"<GrievanceAttachment(id={self.id}, grievance_id={self.grievance_id})>"


# ======================== AICTE ACTIVITY POINTS SYSTEM ========================

class ActivityCategory(Base):
    """AICTE Activity category master table.
    
    Categories: Rural Outreach, Social Service, Sustainability, 
    Technical Skills, Entrepreneurship
    """
    __tablename__ = "activity_category"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)
    description = Column(Text, nullable=True)
    max_points = Column(Integer, nullable=False, default=20)  # Maximum points per category
    min_hours = Column(Integer, nullable=False, default=80)  # Minimum hours required
    created_at = Column(DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f"<ActivityCategory(id={self.id}, name='{self.name}')>"


class Activity(Base):
    """Individual activity under a category."""
    __tablename__ = "activity"
    
    id = Column(Integer, primary_key=True, index=True)
    category_id = Column(Integer, ForeignKey("activity_category.id"), nullable=False, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    points = Column(Integer, nullable=False, default=5)  # Points for this activity
    duration_hours = Column(Integer, nullable=True)  # Expected duration in hours
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f"<Activity(id={self.id}, title='{self.title}')>"


class StudentParticipation(Base):
    """Mapping table for student activity participation.
    
    Tracks student participation in activities with verification workflow:
    Pending -> MentorApproved -> CoordinatorApproved -> DeanApproved
    """
    __tablename__ = "student_participation"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    student_id = Column(String(255), ForeignKey("student_profile.id"), nullable=False, index=True)
    usn = Column(String(20), ForeignKey("student_master.usn"), nullable=False, index=True)
    activity_id = Column(Integer, ForeignKey("activity.id"), nullable=False, index=True)
    
    # Participation details
    proof_url = Column(String(500), nullable=True)  # URL to proof document/image
    hours_spent = Column(Integer, nullable=True)
    participation_date = Column(DateTime, nullable=True)
    description = Column(Text, nullable=True)  # Student's description of their participation
    
    # Verification status
    status = Column(String(50), default="pending", nullable=False, index=True)  
    # Status: pending, mentor_approved, coordinator_approved, dean_approved, rejected
    
    # Approval workflow
    mentor_id = Column(String(255), ForeignKey("authority.id"), nullable=True, index=True)
    mentor_approved_at = Column(DateTime, nullable=True)
    mentor_remarks = Column(Text, nullable=True)
    
    coordinator_id = Column(String(255), ForeignKey("authority.id"), nullable=True, index=True)
    coordinator_approved_at = Column(DateTime, nullable=True)
    coordinator_remarks = Column(Text, nullable=True)
    
    dean_approved_at = Column(DateTime, nullable=True)
    dean_remarks = Column(Text, nullable=True)
    
    # Points awarded (set after final approval)
    points_awarded = Column(Integer, nullable=True, default=0)
    
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f"<StudentParticipation(id={self.id}, usn='{self.usn}', status='{self.status}')>"


class StudentActivitySummary(Base):
    """Cached summary of student's activity points.
    
    This is updated whenever a participation is approved/rejected.
    """
    __tablename__ = "student_activity_summary"
    
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(String(255), ForeignKey("student_profile.id"), unique=True, nullable=False, index=True)
    usn = Column(String(20), ForeignKey("student_master.usn"), unique=True, nullable=False, index=True)
    
    # Points per category
    rural_outreach_points = Column(Integer, default=0)
    social_service_points = Column(Integer, default=0)
    sustainability_points = Column(Integer, default=0)
    technical_skills_points = Column(Integer, default=0)
    entrepreneurship_points = Column(Integer, default=0)
    
    # Total and target
    total_points = Column(Integer, default=0)
    target_points = Column(Integer, default=100)  # Regular: 100, Lateral: 75, Transfer: 50
    student_category = Column(String(20), default="regular")  # regular, lateral, transfer
    
    # Status
    is_complete = Column(Boolean, default=False)  # True if total_points >= target_points
    certificate_generated = Column(Boolean, default=False)
    certificate_url = Column(String(500), nullable=True)
    
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f"<StudentActivitySummary(usn='{self.usn}', total_points={self.total_points})>"


# ======================== CLUB SYSTEM ========================

class Club(Base):
    """Club/Team model for student organizations."""
    __tablename__ = "club"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)
    code = Column(String(30), unique=True, nullable=False, index=True)  # Short code like 'RAAG', 'ECELL'
    email = Column(String(100), unique=True, nullable=False, index=True)  # Club email for login
    password_hash = Column(String(255), nullable=False)
    focus_area = Column(String(100), nullable=True)  # e.g., "Youth & Culture", "Robotics & AI"
    description = Column(Text, nullable=True)
    department_id = Column(Integer, ForeignKey("department.id"), nullable=True, index=True)  # NULL for college-wide
    category = Column(String(50), nullable=False, default="technical")  # technical, cultural, sports, social, literary
    logo_url = Column(String(500), nullable=True)
    faculty_advisor_id = Column(String(255), ForeignKey("authority.id"), nullable=True, index=True)
    is_active = Column(Boolean, default=True)
    founded_year = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f"<Club(id={self.id}, name='{self.name}', code='{self.code}')>"


class ClubStudent(Base):
    """Association table linking students to clubs with membership details."""
    __tablename__ = "club_student"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    club_id = Column(Integer, ForeignKey("club.id"), nullable=False, index=True)
    student_id = Column(String(255), ForeignKey("student_profile.id"), nullable=False, index=True)
    usn = Column(String(20), ForeignKey("student_master.usn"), nullable=False, index=True)
    
    # Membership details
    role = Column(String(50), default="member", nullable=False)  # member, coordinator, secretary, treasurer, president, vice_president, core_team
    joined_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)
    
    # Activity tracking within club
    events_participated = Column(Integer, default=0)
    events_organized = Column(Integer, default=0)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f"<ClubStudent(club_id={self.club_id}, usn='{self.usn}', role='{self.role}')>"


class ClubActivityRequest(Base):
    """Requests made by clubs for organizing activities/events that can award points."""
    __tablename__ = "club_activity_request"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    club_id = Column(Integer, ForeignKey("club.id"), nullable=False, index=True)
    
    # Activity details
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    activity_category_id = Column(Integer, ForeignKey("activity_category.id"), nullable=True, index=True)
    proposed_points = Column(Integer, nullable=False, default=5)
    proposed_hours = Column(Integer, nullable=True)
    event_date = Column(DateTime, nullable=True)
    venue = Column(String(200), nullable=True)
    expected_participants = Column(Integer, nullable=True)
    
    # Approval workflow
    status = Column(String(50), default="pending", nullable=False, index=True)  # pending, approved, rejected, completed
    approved_by = Column(String(255), ForeignKey("authority.id"), nullable=True, index=True)
    approved_at = Column(DateTime, nullable=True)
    approval_remarks = Column(Text, nullable=True)
    
    # Linked activity (created after approval)
    linked_activity_id = Column(Integer, ForeignKey("activity.id"), nullable=True, index=True)
    
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f"<ClubActivityRequest(id={self.id}, club_id={self.club_id}, title='{self.title}')>"


class ClubEvent(Base):
    """Events organized by clubs."""
    __tablename__ = "club_event"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    club_id = Column(Integer, ForeignKey("club.id"), nullable=False, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    event_date = Column(DateTime, nullable=True)
    venue = Column(String(200), nullable=True)
    event_type = Column(String(50), default="workshop")  # workshop, seminar, competition, hackathon, cultural, sports, fest
    
    # Linked to activity request if applicable
    activity_request_id = Column(Integer, ForeignKey("club_activity_request.id"), nullable=True, index=True)
    
    # Participation tracking
    registration_open = Column(Boolean, default=True)
    max_participants = Column(Integer, nullable=True)
    current_participants = Column(Integer, default=0)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f"<ClubEvent(id={self.id}, club_id={self.club_id}, title='{self.title}')>"
