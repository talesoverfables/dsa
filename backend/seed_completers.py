#!/usr/bin/env python3
"""
Final seed data to ensure we have students with 100+ points completed.
This script adds targeted participations to push top students over the threshold.

Usage:
    python seed_completers.py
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
    """Generate a random date."""
    days_ago = random.randint(end_days_ago, start_days_ago)
    return datetime.now() - timedelta(days=days_ago)


def ensure_completers(db):
    """Ensure some students have 100+ points by filling their category gaps."""
    print("\n" + "="*60)
    print("Ensuring Students Complete 100+ Points...")
    print("="*60)
    
    # Get students close to completion (75+ points)
    close_students = db.query(StudentActivitySummary).filter(
        StudentActivitySummary.total_points >= 60,
        StudentActivitySummary.is_complete == False
    ).all()
    
    print(f"  Found {len(close_students)} students with 60+ points")
    
    # Get category and activity info
    categories = db.query(ActivityCategory).all()
    category_map = {cat.name: cat.id for cat in categories}
    
    activities_by_cat = {}
    for cat in categories:
        activities_by_cat[cat.name] = db.query(Activity).filter(Activity.category_id == cat.id).all()
    
    # Get dean/faculty for approvals
    dean = db.query(Authority).join(Role).filter(Role.name == "dean").first()
    faculty = db.query(Authority).join(Role).filter(Role.name == "faculty").first()
    
    completers_created = 0
    participations_added = 0
    
    for summary in close_students:
        student = db.query(StudentProfile).filter(StudentProfile.id == summary.student_id).first()
        if not student:
            continue
        
        # Check which categories need more points
        category_current = {
            "Rural Outreach": summary.rural_outreach_points,
            "Social Service": summary.social_service_points,
            "Sustainability": summary.sustainability_points,
            "Technical Skills": summary.technical_skills_points,
            "Entrepreneurship": summary.entrepreneurship_points
        }
        
        # Add participations to fill gaps
        for cat_name, current_points in category_current.items():
            if current_points < 20:
                # Add enough to reach 20
                needed = 20 - current_points
                activities = activities_by_cat.get(cat_name, [])
                
                if not activities:
                    continue
                
                # Add activities until we have enough points
                points_added = 0
                while points_added < needed and activities:
                    activity = random.choice(activities)
                    
                    # Check if already participated
                    existing = db.query(StudentParticipation).filter(
                        StudentParticipation.student_id == student.id,
                        StudentParticipation.activity_id == activity.id
                    ).first()
                    
                    if existing:
                        # Skip if already done
                        activities = [a for a in activities if a.id != activity.id]
                        continue
                    
                    participation_date = random_date(300, 60)
                    
                    participation = StudentParticipation(
                        student_id=student.id,
                        usn=student.usn,
                        activity_id=activity.id,
                        proof_url=f"https://drive.google.com/file/proof_{uuid.uuid4().hex[:8]}",
                        hours_spent=activity.duration_hours or random.randint(10, 30),
                        participation_date=participation_date,
                        description="Successfully completed all requirements and received recognition.",
                        status="dean_approved",
                        mentor_id=faculty.id if faculty else None,
                        mentor_approved_at=participation_date + timedelta(days=3),
                        mentor_remarks="Verified. Good participation.",
                        coordinator_id=dean.id if dean else None,
                        coordinator_approved_at=participation_date + timedelta(days=6),
                        coordinator_remarks="Approved.",
                        dean_approved_at=participation_date + timedelta(days=9),
                        dean_remarks="Final approval.",
                        points_awarded=activity.points,
                        created_at=participation_date
                    )
                    db.add(participation)
                    points_added += activity.points
                    participations_added += 1
                    
                    # Remove used activity
                    activities = [a for a in activities if a.id != activity.id]
        
        completers_created += 1
        
        if completers_created >= 15:  # Create 15 completers
            break
    
    db.commit()
    print(f"  ✓ Added {participations_added} participations for {completers_created} students")
    
    return True


def recalculate_summaries(db):
    """Recalculate all summaries."""
    print("\n" + "="*60)
    print("Recalculating Summaries...")
    print("="*60)
    
    # Get category mapping
    categories = db.query(ActivityCategory).all()
    category_names = {cat.id: cat.name for cat in categories}
    
    # Get activity to category mapping
    activities = db.query(Activity).all()
    activity_categories = {act.id: act.category_id for act in activities}
    
    # Get all students with summaries
    summaries = db.query(StudentActivitySummary).all()
    
    completed_count = 0
    
    for summary in summaries:
        # Get all approved participations
        participations = db.query(StudentParticipation).filter(
            StudentParticipation.student_id == summary.student_id,
            StudentParticipation.status == "dean_approved"
        ).all()
        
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
                current = category_points[cat_name]
                category_points[cat_name] = min(20, current + p.points_awarded)
        
        total_points = sum(category_points.values())
        is_complete = total_points >= 100
        
        if is_complete:
            completed_count += 1
        
        # Update summary
        summary.rural_outreach_points = category_points["Rural Outreach"]
        summary.social_service_points = category_points["Social Service"]
        summary.sustainability_points = category_points["Sustainability"]
        summary.technical_skills_points = category_points["Technical Skills"]
        summary.entrepreneurship_points = category_points["Entrepreneurship"]
        summary.total_points = total_points
        summary.is_complete = is_complete
        
        if is_complete:
            summary.certificate_generated = random.choice([True, True, False])  # 66% have certificates
    
    db.commit()
    print(f"  ✓ {completed_count} students now have 100+ points (complete!)")
    
    return completed_count


def print_final_report(db):
    """Print comprehensive final report."""
    print("\n" + "="*60)
    print("🎉 FINAL PLATFORM STATUS 🎉")
    print("="*60)
    
    # Grievance stats
    from models import Grievance, GrievanceComment
    print("\n📋 GRIEVANCE SYSTEM:")
    total_grievances = db.query(Grievance).count()
    print(f"   Total Grievances: {total_grievances}")
    
    statuses = ["submitted", "assigned", "in-progress", "resolved", "rejected"]
    for status in statuses:
        count = db.query(Grievance).filter(Grievance.status == status).count()
        pct = (count / total_grievances * 100) if total_grievances > 0 else 0
        bar = "█" * int(pct / 5)
        print(f"   {status:15} {count:3} ({pct:5.1f}%) {bar}")
    
    # Activity stats
    print("\n🎯 ACTIVITY POINTS SYSTEM:")
    total_participations = db.query(StudentParticipation).count()
    print(f"   Total Participations: {total_participations}")
    
    statuses = ["pending", "mentor_approved", "coordinator_approved", "dean_approved", "rejected"]
    for status in statuses:
        count = db.query(StudentParticipation).filter(StudentParticipation.status == status).count()
        pct = (count / total_participations * 100) if total_participations > 0 else 0
        print(f"   {status:22} {count:3} ({pct:5.1f}%)")
    
    # Student progress
    print("\n📊 STUDENT PROGRESS:")
    completed = db.query(StudentActivitySummary).filter(StudentActivitySummary.is_complete == True).count()
    certificates = db.query(StudentActivitySummary).filter(StudentActivitySummary.certificate_generated == True).count()
    in_progress = db.query(StudentActivitySummary).filter(
        StudentActivitySummary.total_points > 0,
        StudentActivitySummary.is_complete == False
    ).count()
    
    print(f"   ✅ Completed (100+ pts): {completed}")
    print(f"   📜 Certificates Generated: {certificates}")
    print(f"   📈 In Progress: {in_progress}")
    
    # Leaderboard
    print("\n🏆 TOP 10 STUDENTS:")
    print("   " + "-"*70)
    
    top_students = db.query(StudentActivitySummary).order_by(
        StudentActivitySummary.total_points.desc()
    ).limit(10).all()
    
    for i, summary in enumerate(top_students, 1):
        student = db.query(StudentMaster).filter(StudentMaster.usn == summary.usn).first()
        name = (student.name if student else "Unknown")[:22]
        status = "✅" if summary.is_complete else "📊"
        cert = "📜" if summary.certificate_generated else "  "
        print(f"   {i:2}. {name:<22} | {summary.usn:<12} | {summary.total_points:3} pts | {status} {cert}")
    
    print("   " + "-"*70)
    
    # Category breakdown for top student
    if top_students:
        top = top_students[0]
        print(f"\n   Category Breakdown (Top Student - {top.usn}):")
        print(f"   🌾 Rural Outreach:    {top.rural_outreach_points:2}/20")
        print(f"   🤝 Social Service:    {top.social_service_points:2}/20")
        print(f"   🌱 Sustainability:    {top.sustainability_points:2}/20")
        print(f"   💻 Technical Skills:  {top.technical_skills_points:2}/20")
        print(f"   💼 Entrepreneurship:  {top.entrepreneurship_points:2}/20")


def main():
    print("="*60)
    print("DSA Portal - Creating Completers")
    print("="*60)
    
    db = SessionLocal()
    
    try:
        ensure_completers(db)
        completed = recalculate_summaries(db)
        
        if completed == 0:
            print("\n  ⚠ No students reached 100 points yet. Running again...")
            ensure_completers(db)
            recalculate_summaries(db)
        
        print_final_report(db)
        
        print("\n" + "="*60)
        print("✓ Platform is now fully populated with realistic data!")
        print("="*60)
        
    except Exception as e:
        print(f"\n✗ Error: {str(e)}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()


if __name__ == "__main__":
    main()
