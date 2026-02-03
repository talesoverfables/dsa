#!/usr/bin/env python3
"""
Comprehensive Seed Data Script for DSA Portal.
This script populates the database with realistic data including:
- Grievances with various statuses
- Student activity participations
- Activity summaries with points
- Comments on grievances

Usage:
    python seed_all_data.py
"""

import os
import sys
import uuid
import random
from datetime import datetime, timedelta

# Add the backend directory to the path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal, init_db
from models import (
    Role, Department, StudentMaster, StudentProfile, Authority,
    GrievanceCategory, Grievance, GrievanceComment,
    ActivityCategory, Activity, StudentParticipation, StudentActivitySummary
)
from auth import hash_password


# ======================== SAMPLE DATA ========================

GRIEVANCE_SAMPLES = [
    # Academic Issues
    {
        "title": "Internal marks not updated in portal",
        "description": "My internal assessment marks for Data Structures (3rd semester) have not been updated in the student portal. I submitted all assignments on time but they still show as 0.",
        "complaint": "Marks Issue",
        "category": "Academic",
        "priority": "high"
    },
    {
        "title": "Request for additional backlog exam",
        "description": "Due to medical emergency during the exam period, I missed my Engineering Mathematics backlog exam. Requesting for a re-exam opportunity with medical certificate attached.",
        "complaint": "Exam Issue",
        "category": "Academic",
        "priority": "high"
    },
    {
        "title": "Lab equipment not working properly",
        "description": "Several oscilloscopes in Electronics Lab 3 are malfunctioning which is affecting our practical sessions. We are unable to complete experiments on time.",
        "complaint": "Lab Equipment",
        "category": "Academic",
        "priority": "medium"
    },
    {
        "title": "Course syllabus discrepancy",
        "description": "The topics covered in lectures for Software Engineering do not match the syllabus shared at the beginning of the semester. Need clarification for exam preparation.",
        "complaint": "Syllabus Issue",
        "category": "Academic",
        "priority": "medium"
    },
    # Hostel Issues
    {
        "title": "Hot water not available in hostel block C",
        "description": "For the past 2 weeks, hot water is not available in Block C hostel bathrooms. This is causing inconvenience especially during cold mornings.",
        "complaint": "Hostel Amenities",
        "category": "Hostel",
        "priority": "medium"
    },
    {
        "title": "Room allocation change request",
        "description": "I am currently in a 4-sharing room but facing issues with roommates regarding study timings. Requesting a room change to ensure better academic focus.",
        "complaint": "Room Allocation",
        "category": "Hostel",
        "priority": "low"
    },
    {
        "title": "Mess food quality concerns",
        "description": "The quality of food in Block A mess has deteriorated significantly. Multiple students have reported stomach issues after consuming meals.",
        "complaint": "Mess Issue",
        "category": "Hostel",
        "priority": "high"
    },
    {
        "title": "Pest control needed in hostel room",
        "description": "There is a severe cockroach and mosquito problem in Room 215, Block B. Despite multiple complaints to the warden, no action has been taken.",
        "complaint": "Hygiene",
        "category": "Hostel",
        "priority": "high"
    },
    # Infrastructure Issues
    {
        "title": "WiFi connectivity issues in library",
        "description": "The WiFi network 'RVCE-Student' has very poor connectivity in the central library, especially on the 2nd and 3rd floors. Unable to access online resources for research.",
        "complaint": "WiFi Issue",
        "category": "Infrastructure",
        "priority": "high"
    },
    {
        "title": "Broken chairs in classroom CSE-301",
        "description": "More than 10 chairs in classroom CSE-301 are broken and unusable. The class strength is 65 but only 50 students can sit comfortably.",
        "complaint": "Furniture",
        "category": "Infrastructure",
        "priority": "medium"
    },
    {
        "title": "AC not working in seminar hall",
        "description": "The air conditioning system in Seminar Hall 2 has not been working for a month. Presentations and seminars are uncomfortable in the afternoon heat.",
        "complaint": "AC Issue",
        "category": "Infrastructure",
        "priority": "medium"
    },
    {
        "title": "Lift frequently out of order in main building",
        "description": "The lift in the main academic building is frequently out of order. This creates difficulty for students with disabilities and those carrying heavy equipment.",
        "complaint": "Lift Issue",
        "category": "Infrastructure",
        "priority": "high"
    },
    # Financial Issues
    {
        "title": "Scholarship amount not credited",
        "description": "My state government scholarship for SC/ST students (amount Rs. 25,000) sanctioned in October 2025 has not been credited to my account yet.",
        "complaint": "Scholarship",
        "category": "Financial",
        "priority": "high"
    },
    {
        "title": "Fee refund for dropped course",
        "description": "I dropped an additional course (Open Elective) within the allowed window but the fee refund has not been processed for 2 months.",
        "complaint": "Fee Refund",
        "category": "Financial",
        "priority": "medium"
    },
    {
        "title": "Request for fee installment",
        "description": "Due to financial difficulties at home, I request permission to pay the semester fee in 2 installments instead of full payment.",
        "complaint": "Fee Payment",
        "category": "Financial",
        "priority": "medium"
    },
    # Health & Wellness
    {
        "title": "Request for counseling services",
        "description": "I have been experiencing stress and anxiety due to academic pressure. Would like to avail the counseling services provided by the college.",
        "complaint": "Counseling",
        "category": "Health & Wellness",
        "priority": "high"
    },
    {
        "title": "Medical certificate processing delay",
        "description": "I submitted a medical certificate for 5 days leave but it has not been processed by the health center for attendance exemption.",
        "complaint": "Medical Certificate",
        "category": "Health & Wellness",
        "priority": "medium"
    },
    # Other Issues
    {
        "title": "Lost ID card replacement",
        "description": "I lost my college ID card and need a replacement. Have filed an FIR as required. Please process the new ID card request.",
        "complaint": "ID Card",
        "category": "Other",
        "priority": "low"
    },
    {
        "title": "Bus route timing change request",
        "description": "The college bus for Route 15 (Indiranagar) arrives at 7:00 AM which is too early. Request for a slight adjustment to 7:30 AM.",
        "complaint": "Transport",
        "category": "Other",
        "priority": "low"
    },
    {
        "title": "Sports equipment shortage",
        "description": "The sports room does not have enough badminton rackets and shuttles. Many students have to wait for long to play during sports hour.",
        "complaint": "Sports",
        "category": "Other",
        "priority": "low"
    }
]

# Resolution notes templates
RESOLUTION_NOTES = [
    "Issue has been resolved. The concerned department has been notified and action has been taken.",
    "Your concern has been addressed. Please verify and confirm if the issue persists.",
    "We have forwarded this to the maintenance team. The issue should be resolved within 48 hours.",
    "The matter has been discussed with the concerned HOD. Necessary steps have been initiated.",
    "Thank you for bringing this to our attention. The issue has been fixed.",
    "We have processed your request. Please check and let us know if you need further assistance.",
    "The concerned authority has been informed and corrective action has been taken.",
    "After investigation, we have resolved the issue. We apologize for any inconvenience caused."
]

# Dean feedback templates
DEAN_FEEDBACK = [
    "Thank you for raising this concern. We are committed to improving student experience.",
    "This issue has been escalated to the concerned department. We will ensure timely resolution.",
    "Your feedback is valuable. We are taking steps to prevent such issues in the future.",
    "We appreciate your patience. The matter is being handled with priority.",
    "Please feel free to reach out if you face any similar issues in the future.",
    "We have noted your concern and will take necessary measures.",
]

# Comment templates for grievances
COMMENT_TEMPLATES = [
    "We have received your grievance and it is under review.",
    "The concerned department has been notified about this issue.",
    "Could you please provide more details about the incident?",
    "We are working on resolving this issue. Thank you for your patience.",
    "An update will be provided within 2-3 working days.",
    "The maintenance team has been dispatched to address this.",
    "Thank you for the additional information. This helps us resolve the issue faster.",
    "We have scheduled an inspection for this complaint."
]

# Activity participation descriptions
PARTICIPATION_DESCRIPTIONS = [
    "Participated actively in the program and contributed to team efforts.",
    "Completed all assigned tasks and received appreciation from mentors.",
    "Organized and coordinated volunteers for the event.",
    "Provided technical assistance and helped achieve program objectives.",
    "Actively engaged with the community and received positive feedback.",
    "Led a team of 5 students and successfully completed the project.",
    "Contributed innovative ideas that improved the program outcome.",
    "Regularly attended sessions and completed all requirements."
]


def random_date(start_days_ago=180, end_days_ago=1):
    """Generate a random date between start_days_ago and end_days_ago."""
    days_ago = random.randint(end_days_ago, start_days_ago)
    return datetime.now() - timedelta(days=days_ago)


def seed_grievances(db):
    """Create sample grievances with various statuses."""
    print("\n" + "="*60)
    print("Seeding Grievances...")
    print("="*60)
    
    # Get all student profiles
    students = db.query(StudentProfile).limit(50).all()
    if not students:
        print("  ⚠ No students found. Please run seed_students.py first.")
        return False
    
    # Get categories
    categories = {cat.name: cat.id for cat in db.query(GrievanceCategory).all()}
    if not categories:
        print("  ⚠ No grievance categories found. Please run initialize_db.py first.")
        return False
    
    # Get dean for assignments
    dean = db.query(Authority).join(Role).filter(Role.name == "dean").first()
    faculty = db.query(Authority).join(Role).filter(Role.name == "faculty").first()
    
    statuses = ["submitted", "assigned", "in-progress", "resolved", "rejected"]
    status_weights = [15, 20, 25, 35, 5]  # More resolved, fewer rejected
    
    created_count = 0
    
    try:
        # Create 40-60 grievances
        num_grievances = random.randint(40, 60)
        
        for i in range(num_grievances):
            student = random.choice(students)
            grievance_data = random.choice(GRIEVANCE_SAMPLES)
            status = random.choices(statuses, weights=status_weights)[0]
            
            created_at = random_date(180, 5)
            
            # Determine assigned_to based on status
            assigned_to = None
            resolved_at = None
            resolution_notes = None
            dean_feedback = None
            
            if status in ["assigned", "in-progress", "resolved", "rejected"]:
                assigned_to = dean.id if dean else (faculty.id if faculty else None)
            
            if status == "resolved":
                resolved_at = created_at + timedelta(days=random.randint(1, 14))
                resolution_notes = random.choice(RESOLUTION_NOTES)
                dean_feedback = random.choice(DEAN_FEEDBACK)
            elif status == "rejected":
                resolved_at = created_at + timedelta(days=random.randint(1, 7))
                resolution_notes = "After review, this grievance could not be addressed. Please contact the respective department directly."
            elif status in ["assigned", "in-progress"]:
                # Maybe add some feedback for in-progress
                if random.random() > 0.5:
                    dean_feedback = random.choice(DEAN_FEEDBACK)
            
            grievance = Grievance(
                student_id=student.id,
                title=grievance_data["title"],
                description=grievance_data["description"],
                complaint=grievance_data["complaint"],
                category_id=categories.get(grievance_data["category"]),
                status=status,
                assigned_to=assigned_to,
                priority=grievance_data["priority"],
                created_at=created_at,
                updated_at=created_at + timedelta(days=random.randint(0, 7)),
                resolved_at=resolved_at,
                resolution_notes=resolution_notes,
                dean_feedback=dean_feedback
            )
            
            db.add(grievance)
            db.flush()
            
            # Add some comments to some grievances
            if random.random() > 0.4:
                num_comments = random.randint(1, 3)
                for j in range(num_comments):
                    comment_date = created_at + timedelta(days=random.randint(0, 5), hours=random.randint(1, 12))
                    comment = GrievanceComment(
                        grievance_id=grievance.id,
                        user_id=assigned_to if assigned_to else student.id,
                        comment=random.choice(COMMENT_TEMPLATES),
                        is_internal=random.choice([True, False]),
                        created_at=comment_date
                    )
                    db.add(comment)
            
            created_count += 1
        
        db.commit()
        print(f"  ✓ Created {created_count} grievances with comments")
        
        # Print status breakdown
        for status in statuses:
            count = db.query(Grievance).filter(Grievance.status == status).count()
            print(f"    - {status}: {count}")
        
        return True
        
    except Exception as e:
        db.rollback()
        print(f"  ✗ Error seeding grievances: {str(e)}")
        return False


def seed_activity_participations(db):
    """Create sample activity participations for students."""
    print("\n" + "="*60)
    print("Seeding Activity Participations...")
    print("="*60)
    
    # Get student profiles with their USNs
    students = db.query(StudentProfile).limit(100).all()
    if not students:
        print("  ⚠ No students found. Please run seed_students.py first.")
        return False
    
    # Get activities
    activities = db.query(Activity).all()
    if not activities:
        print("  ⚠ No activities found. Please run initialize_db.py first.")
        return False
    
    # Get faculty/coordinators for approval workflow
    authorities = db.query(Authority).all()
    mentor = None
    coordinator = None
    for auth in authorities:
        role = db.query(Role).filter(Role.id == auth.role_id).first()
        if role and role.name == "faculty":
            mentor = auth
        elif role and role.name == "dean":
            coordinator = auth
    
    statuses = ["pending", "mentor_approved", "coordinator_approved", "dean_approved", "rejected"]
    status_weights = [20, 15, 15, 45, 5]  # More approved, fewer rejected
    
    created_count = 0
    
    try:
        # Each student participates in 2-5 activities
        for student in students:
            num_participations = random.randint(2, 5)
            participated_activities = random.sample(activities, min(num_participations, len(activities)))
            
            for activity in participated_activities:
                status = random.choices(statuses, weights=status_weights)[0]
                participation_date = random_date(365, 30)
                
                # Set up approval workflow based on status
                mentor_id = None
                mentor_approved_at = None
                mentor_remarks = None
                coordinator_id = None
                coordinator_approved_at = None
                coordinator_remarks = None
                dean_approved_at = None
                dean_remarks = None
                points_awarded = 0
                
                if status in ["mentor_approved", "coordinator_approved", "dean_approved"]:
                    mentor_id = mentor.id if mentor else None
                    mentor_approved_at = participation_date + timedelta(days=random.randint(3, 10))
                    mentor_remarks = "Verified. Student actively participated in the activity."
                
                if status in ["coordinator_approved", "dean_approved"]:
                    coordinator_id = coordinator.id if coordinator else None
                    coordinator_approved_at = mentor_approved_at + timedelta(days=random.randint(2, 7)) if mentor_approved_at else None
                    coordinator_remarks = "Approved. Documentation is complete."
                
                if status == "dean_approved":
                    dean_approved_at = coordinator_approved_at + timedelta(days=random.randint(1, 5)) if coordinator_approved_at else None
                    dean_remarks = "Final approval granted. Points awarded."
                    points_awarded = activity.points
                
                if status == "rejected":
                    mentor_id = mentor.id if mentor else None
                    mentor_remarks = "Rejected due to insufficient documentation."
                
                participation = StudentParticipation(
                    student_id=student.id,
                    usn=student.usn,
                    activity_id=activity.id,
                    proof_url=f"https://drive.google.com/file/proof_{uuid.uuid4().hex[:8]}",
                    hours_spent=activity.duration_hours if activity.duration_hours else random.randint(4, 20),
                    participation_date=participation_date,
                    description=random.choice(PARTICIPATION_DESCRIPTIONS),
                    status=status,
                    mentor_id=mentor_id,
                    mentor_approved_at=mentor_approved_at,
                    mentor_remarks=mentor_remarks,
                    coordinator_id=coordinator_id,
                    coordinator_approved_at=coordinator_approved_at,
                    coordinator_remarks=coordinator_remarks,
                    dean_approved_at=dean_approved_at,
                    dean_remarks=dean_remarks,
                    points_awarded=points_awarded,
                    created_at=participation_date
                )
                
                db.add(participation)
                created_count += 1
        
        db.commit()
        print(f"  ✓ Created {created_count} activity participations")
        
        # Print status breakdown
        for status in statuses:
            count = db.query(StudentParticipation).filter(StudentParticipation.status == status).count()
            print(f"    - {status}: {count}")
        
        return True
        
    except Exception as e:
        db.rollback()
        print(f"  ✗ Error seeding participations: {str(e)}")
        import traceback
        traceback.print_exc()
        return False


def update_activity_summaries(db):
    """Calculate and update activity summaries for all students."""
    print("\n" + "="*60)
    print("Updating Activity Summaries...")
    print("="*60)
    
    try:
        # Get all students with approved participations
        students = db.query(StudentProfile).all()
        
        # Get category mapping
        categories = db.query(ActivityCategory).all()
        category_names = {cat.id: cat.name for cat in categories}
        
        # Get activity to category mapping
        activities = db.query(Activity).all()
        activity_categories = {act.id: act.category_id for act in activities}
        
        updated_count = 0
        
        for student in students:
            # Get all approved participations for this student
            participations = db.query(StudentParticipation).filter(
                StudentParticipation.student_id == student.id,
                StudentParticipation.status == "dean_approved"
            ).all()
            
            if not participations:
                continue
            
            # Calculate points per category
            category_points = {
                "Rural Outreach": 0,
                "Social Service": 0,
                "Sustainability": 0,
                "Technical Skills": 0,
                "Entrepreneurship": 0
            }
            
            for p in participations:
                cat_id = activity_categories.get(p.activity_id)
                cat_name = category_names.get(cat_id)
                if cat_name and cat_name in category_points:
                    # Cap at 20 points per category
                    current = category_points[cat_name]
                    category_points[cat_name] = min(20, current + p.points_awarded)
            
            total_points = sum(category_points.values())
            
            # Check if summary exists
            existing = db.query(StudentActivitySummary).filter(
                StudentActivitySummary.student_id == student.id
            ).first()
            
            if existing:
                existing.rural_outreach_points = category_points["Rural Outreach"]
                existing.social_service_points = category_points["Social Service"]
                existing.sustainability_points = category_points["Sustainability"]
                existing.technical_skills_points = category_points["Technical Skills"]
                existing.entrepreneurship_points = category_points["Entrepreneurship"]
                existing.total_points = total_points
                existing.is_complete = total_points >= existing.target_points
            else:
                summary = StudentActivitySummary(
                    student_id=student.id,
                    usn=student.usn,
                    rural_outreach_points=category_points["Rural Outreach"],
                    social_service_points=category_points["Social Service"],
                    sustainability_points=category_points["Sustainability"],
                    technical_skills_points=category_points["Technical Skills"],
                    entrepreneurship_points=category_points["Entrepreneurship"],
                    total_points=total_points,
                    target_points=100,
                    is_complete=total_points >= 100
                )
                db.add(summary)
            
            updated_count += 1
        
        db.commit()
        print(f"  ✓ Updated activity summaries for {updated_count} students")
        
        # Print some stats
        complete = db.query(StudentActivitySummary).filter(
            StudentActivitySummary.is_complete == True
        ).count()
        in_progress = db.query(StudentActivitySummary).filter(
            StudentActivitySummary.total_points > 0,
            StudentActivitySummary.is_complete == False
        ).count()
        
        print(f"    - Completed requirements: {complete}")
        print(f"    - In progress: {in_progress}")
        
        return True
        
    except Exception as e:
        db.rollback()
        print(f"  ✗ Error updating summaries: {str(e)}")
        import traceback
        traceback.print_exc()
        return False


def print_summary(db):
    """Print a summary of all data in the database."""
    print("\n" + "="*60)
    print("DATABASE SUMMARY")
    print("="*60)
    
    print(f"\n📊 Core Data:")
    print(f"   Roles: {db.query(Role).count()}")
    print(f"   Departments: {db.query(Department).count()}")
    print(f"   Students (Master): {db.query(StudentMaster).count()}")
    print(f"   Students (Profiles): {db.query(StudentProfile).count()}")
    print(f"   Authorities: {db.query(Authority).count()}")
    
    print(f"\n📋 Grievance System:")
    print(f"   Categories: {db.query(GrievanceCategory).count()}")
    print(f"   Total Grievances: {db.query(Grievance).count()}")
    print(f"   Comments: {db.query(GrievanceComment).count()}")
    
    print(f"\n🎯 Activity Points System:")
    print(f"   Activity Categories: {db.query(ActivityCategory).count()}")
    print(f"   Activities: {db.query(Activity).count()}")
    print(f"   Participations: {db.query(StudentParticipation).count()}")
    print(f"   Activity Summaries: {db.query(StudentActivitySummary).count()}")
    
    # Grievance status breakdown
    print(f"\n📈 Grievance Status Breakdown:")
    for status in ["submitted", "assigned", "in-progress", "resolved", "rejected"]:
        count = db.query(Grievance).filter(Grievance.status == status).count()
        print(f"   {status}: {count}")
    
    # Participation status breakdown
    print(f"\n🏆 Participation Status Breakdown:")
    for status in ["pending", "mentor_approved", "coordinator_approved", "dean_approved", "rejected"]:
        count = db.query(StudentParticipation).filter(StudentParticipation.status == status).count()
        print(f"   {status}: {count}")


def main():
    """Main function to run all seeding operations."""
    print("="*60)
    print("DSA Portal - Comprehensive Data Seeding")
    print("="*60)
    print("\nThis script will populate the database with realistic data")
    print("including grievances, activity participations, and points.\n")
    
    db = SessionLocal()
    
    try:
        # Seed grievances
        if not seed_grievances(db):
            print("\n⚠ Grievance seeding had issues, continuing...")
        
        # Seed activity participations
        if not seed_activity_participations(db):
            print("\n⚠ Participation seeding had issues, continuing...")
        
        # Update activity summaries
        if not update_activity_summaries(db):
            print("\n⚠ Summary update had issues, continuing...")
        
        # Print final summary
        print_summary(db)
        
        print("\n" + "="*60)
        print("✓ Data seeding completed successfully!")
        print("="*60)
        print("\nThe platform is now populated with realistic data.")
        print("You can login and test all features.")
        
    except Exception as e:
        print(f"\n✗ Unexpected error: {str(e)}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()


if __name__ == "__main__":
    main()
