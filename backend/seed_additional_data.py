#!/usr/bin/env python3
"""
Additional seed data to add more variety including:
- Students with completed activity points
- More diverse participation distribution
- Top performers

Usage:
    python seed_additional_data.py
"""

import os
import sys
import uuid
import random
from datetime import datetime, timedelta

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal
from models import (
    StudentProfile, StudentMaster, Authority, Role,
    ActivityCategory, Activity, StudentParticipation, StudentActivitySummary
)


def random_date(start_days_ago=365, end_days_ago=30):
    """Generate a random date between start_days_ago and end_days_ago."""
    days_ago = random.randint(end_days_ago, start_days_ago)
    return datetime.now() - timedelta(days=days_ago)


def create_high_achievers(db):
    """Create participations for students who have completed all requirements."""
    print("\n" + "="*60)
    print("Creating High Achievers (100+ points)...")
    print("="*60)
    
    # Get students who don't have many participations yet
    students_with_summary = {s.student_id for s in db.query(StudentActivitySummary).all()}
    all_students = db.query(StudentProfile).all()
    
    # Get students without activity summaries (or with low points)
    available_students = [s for s in all_students if s.id not in students_with_summary]
    
    if len(available_students) < 20:
        # Fall back to students with low points
        low_point_summaries = db.query(StudentActivitySummary).filter(
            StudentActivitySummary.total_points < 50
        ).all()
        available_students.extend([db.query(StudentProfile).filter(StudentProfile.id == s.student_id).first() 
                                   for s in low_point_summaries])
    
    # Select 15-20 students to be high achievers
    high_achievers = random.sample(available_students[:100], min(20, len(available_students)))
    
    # Get activities grouped by category
    categories = db.query(ActivityCategory).all()
    category_activities = {}
    for cat in categories:
        activities = db.query(Activity).filter(Activity.category_id == cat.id).all()
        category_activities[cat.id] = activities
    
    # Get faculty/dean for approval
    dean = db.query(Authority).join(Role).filter(Role.name == "dean").first()
    faculty = db.query(Authority).join(Role).filter(Role.name == "faculty").first()
    
    created_count = 0
    
    for student in high_achievers:
        if not student:
            continue
            
        # For each category, give enough approved participations to reach 20 points
        for cat in categories:
            activities = category_activities.get(cat.id, [])
            if not activities:
                continue
            
            # Get 2-4 activities from this category
            num_activities = min(random.randint(2, 4), len(activities))
            selected = random.sample(activities, num_activities)
            
            for activity in selected:
                participation_date = random_date(365, 60)
                
                participation = StudentParticipation(
                    student_id=student.id,
                    usn=student.usn,
                    activity_id=activity.id,
                    proof_url=f"https://drive.google.com/file/proof_{uuid.uuid4().hex[:8]}",
                    hours_spent=activity.duration_hours if activity.duration_hours else random.randint(10, 30),
                    participation_date=participation_date,
                    description="Actively participated and completed all requirements. Received certificate of appreciation.",
                    status="dean_approved",
                    mentor_id=faculty.id if faculty else None,
                    mentor_approved_at=participation_date + timedelta(days=5),
                    mentor_remarks="Excellent participation. Verified.",
                    coordinator_id=dean.id if dean else None,
                    coordinator_approved_at=participation_date + timedelta(days=8),
                    coordinator_remarks="Approved after thorough verification.",
                    dean_approved_at=participation_date + timedelta(days=10),
                    dean_remarks="Final approval granted.",
                    points_awarded=activity.points,
                    created_at=participation_date
                )
                db.add(participation)
                created_count += 1
    
    db.commit()
    print(f"  ✓ Created {created_count} additional approved participations for high achievers")
    return True


def recalculate_all_summaries(db):
    """Recalculate activity summaries for all students with participations."""
    print("\n" + "="*60)
    print("Recalculating All Activity Summaries...")
    print("="*60)
    
    # Get category mapping
    categories = db.query(ActivityCategory).all()
    category_names = {cat.id: cat.name for cat in categories}
    
    # Get activity to category mapping
    activities = db.query(Activity).all()
    activity_categories = {act.id: act.category_id for act in activities}
    
    # Get all unique students with participations
    student_ids = db.query(StudentParticipation.student_id).distinct().all()
    student_ids = [s[0] for s in student_ids]
    
    updated_count = 0
    completed_count = 0
    
    for student_id in student_ids:
        student = db.query(StudentProfile).filter(StudentProfile.id == student_id).first()
        if not student:
            continue
        
        # Get all approved participations for this student
        participations = db.query(StudentParticipation).filter(
            StudentParticipation.student_id == student_id,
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
        is_complete = total_points >= 100
        
        if is_complete:
            completed_count += 1
        
        # Check if summary exists
        existing = db.query(StudentActivitySummary).filter(
            StudentActivitySummary.student_id == student_id
        ).first()
        
        if existing:
            existing.rural_outreach_points = category_points["Rural Outreach"]
            existing.social_service_points = category_points["Social Service"]
            existing.sustainability_points = category_points["Sustainability"]
            existing.technical_skills_points = category_points["Technical Skills"]
            existing.entrepreneurship_points = category_points["Entrepreneurship"]
            existing.total_points = total_points
            existing.is_complete = is_complete
            if is_complete and not existing.certificate_generated:
                existing.certificate_generated = random.choice([True, False])
        else:
            summary = StudentActivitySummary(
                student_id=student_id,
                usn=student.usn,
                rural_outreach_points=category_points["Rural Outreach"],
                social_service_points=category_points["Social Service"],
                sustainability_points=category_points["Sustainability"],
                technical_skills_points=category_points["Technical Skills"],
                entrepreneurship_points=category_points["Entrepreneurship"],
                total_points=total_points,
                target_points=100,
                is_complete=is_complete,
                certificate_generated=is_complete and random.choice([True, False])
            )
            db.add(summary)
        
        updated_count += 1
    
    db.commit()
    print(f"  ✓ Updated {updated_count} activity summaries")
    print(f"  ✓ {completed_count} students have completed 100+ points!")
    
    return True


def print_leaderboard(db):
    """Print top 10 students by activity points."""
    print("\n" + "="*60)
    print("🏆 TOP 10 ACTIVITY POINT LEADERS 🏆")
    print("="*60)
    
    top_students = db.query(StudentActivitySummary).order_by(
        StudentActivitySummary.total_points.desc()
    ).limit(10).all()
    
    for i, summary in enumerate(top_students, 1):
        student = db.query(StudentMaster).filter(StudentMaster.usn == summary.usn).first()
        name = student.name if student else "Unknown"
        status = "✅ Complete" if summary.is_complete else "📊 In Progress"
        cert = "📜" if summary.certificate_generated else ""
        print(f"  {i:2}. {name[:25]:<25} | USN: {summary.usn} | Points: {summary.total_points:3} | {status} {cert}")


def print_final_stats(db):
    """Print final statistics."""
    print("\n" + "="*60)
    print("📊 FINAL STATISTICS")
    print("="*60)
    
    total_participations = db.query(StudentParticipation).count()
    approved = db.query(StudentParticipation).filter(StudentParticipation.status == "dean_approved").count()
    pending = db.query(StudentParticipation).filter(StudentParticipation.status == "pending").count()
    
    print(f"\n  Activity Participations:")
    print(f"    Total: {total_participations}")
    print(f"    Approved: {approved}")
    print(f"    Pending: {pending}")
    
    total_summaries = db.query(StudentActivitySummary).count()
    completed = db.query(StudentActivitySummary).filter(StudentActivitySummary.is_complete == True).count()
    in_progress = db.query(StudentActivitySummary).filter(
        StudentActivitySummary.total_points > 0,
        StudentActivitySummary.is_complete == False
    ).count()
    
    print(f"\n  Student Progress:")
    print(f"    Total with activities: {total_summaries}")
    print(f"    Completed (100+ pts): {completed}")
    print(f"    In Progress: {in_progress}")
    
    # Points distribution
    print(f"\n  Points Distribution:")
    ranges = [(0, 25), (25, 50), (50, 75), (75, 100), (100, 200)]
    for low, high in ranges:
        count = db.query(StudentActivitySummary).filter(
            StudentActivitySummary.total_points >= low,
            StudentActivitySummary.total_points < high
        ).count()
        print(f"    {low:3}-{high:3} points: {count} students")


def main():
    """Main function."""
    print("="*60)
    print("DSA Portal - Additional Data Seeding")
    print("="*60)
    
    db = SessionLocal()
    
    try:
        # Create high achievers
        create_high_achievers(db)
        
        # Recalculate all summaries
        recalculate_all_summaries(db)
        
        # Print leaderboard
        print_leaderboard(db)
        
        # Print final stats
        print_final_stats(db)
        
        print("\n" + "="*60)
        print("✓ Additional data seeding completed!")
        print("="*60)
        
    except Exception as e:
        print(f"\n✗ Error: {str(e)}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()


if __name__ == "__main__":
    main()
