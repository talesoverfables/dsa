#!/usr/bin/env python3
"""
Final push to get students to 100+ points by filling remaining gaps.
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


def main():
    print("="*60)
    print("Final Push to Complete 100+ Points")
    print("="*60)
    
    db = SessionLocal()
    
    try:
        # Get category and activity info
        categories = db.query(ActivityCategory).all()
        category_map = {cat.name: cat.id for cat in categories}
        
        # Get dean for approvals
        dean = db.query(Authority).join(Role).filter(Role.name == "dean").first()
        faculty = db.query(Authority).join(Role).filter(Role.name == "faculty").first()
        
        # Get students close to completion (90+ points)
        close_students = db.query(StudentActivitySummary).filter(
            StudentActivitySummary.total_points >= 90,
            StudentActivitySummary.is_complete == False
        ).all()
        
        print(f"\nFound {len(close_students)} students with 90+ points")
        
        completers = 0
        
        for summary in close_students:
            student = db.query(StudentProfile).filter(StudentProfile.id == summary.student_id).first()
            if not student:
                continue
            
            # Find which categories need more points
            needs = []
            if summary.rural_outreach_points < 20:
                needs.append(("Rural Outreach", 20 - summary.rural_outreach_points))
            if summary.social_service_points < 20:
                needs.append(("Social Service", 20 - summary.social_service_points))
            if summary.sustainability_points < 20:
                needs.append(("Sustainability", 20 - summary.sustainability_points))
            if summary.technical_skills_points < 20:
                needs.append(("Technical Skills", 20 - summary.technical_skills_points))
            if summary.entrepreneurship_points < 20:
                needs.append(("Entrepreneurship", 20 - summary.entrepreneurship_points))
            
            for cat_name, needed_points in needs:
                cat_id = category_map.get(cat_name)
                if not cat_id:
                    continue
                
                # Find activities in this category that student hasn't done
                all_activities = db.query(Activity).filter(Activity.category_id == cat_id).all()
                
                for activity in all_activities:
                    # Check if already participated
                    existing = db.query(StudentParticipation).filter(
                        StudentParticipation.student_id == student.id,
                        StudentParticipation.activity_id == activity.id
                    ).first()
                    
                    if existing:
                        continue
                    
                    # Add participation
                    participation_date = datetime.now() - timedelta(days=random.randint(30, 180))
                    
                    participation = StudentParticipation(
                        student_id=student.id,
                        usn=student.usn,
                        activity_id=activity.id,
                        proof_url=f"https://drive.google.com/file/proof_{uuid.uuid4().hex[:8]}",
                        hours_spent=activity.duration_hours or 15,
                        participation_date=participation_date,
                        description="Completed all requirements successfully.",
                        status="dean_approved",
                        mentor_id=faculty.id if faculty else None,
                        mentor_approved_at=participation_date + timedelta(days=2),
                        mentor_remarks="Verified.",
                        coordinator_id=dean.id if dean else None,
                        coordinator_approved_at=participation_date + timedelta(days=4),
                        coordinator_remarks="Approved.",
                        dean_approved_at=participation_date + timedelta(days=6),
                        dean_remarks="Final approval.",
                        points_awarded=activity.points,
                        created_at=participation_date
                    )
                    db.add(participation)
                    print(f"  Added {activity.title} ({activity.points} pts) for {student.usn}")
                    break  # One activity per category gap
            
            completers += 1
            if completers >= 15:
                break
        
        db.commit()
        
        # Recalculate summaries
        print("\nRecalculating summaries...")
        
        # Get all category info
        category_names = {cat.id: cat.name for cat in categories}
        activities = db.query(Activity).all()
        activity_categories = {act.id: act.category_id for act in activities}
        
        summaries = db.query(StudentActivitySummary).all()
        completed_count = 0
        
        for summary in summaries:
            participations = db.query(StudentParticipation).filter(
                StudentParticipation.student_id == summary.student_id,
                StudentParticipation.status == "dean_approved"
            ).all()
            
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
            
            total = sum(category_points.values())
            is_complete = total >= 100
            
            if is_complete:
                completed_count += 1
            
            summary.rural_outreach_points = category_points["Rural Outreach"]
            summary.social_service_points = category_points["Social Service"]
            summary.sustainability_points = category_points["Sustainability"]
            summary.technical_skills_points = category_points["Technical Skills"]
            summary.entrepreneurship_points = category_points["Entrepreneurship"]
            summary.total_points = total
            summary.is_complete = is_complete
            if is_complete:
                summary.certificate_generated = random.choice([True, True, False])
        
        db.commit()
        
        print(f"\n✅ {completed_count} students now have 100+ points!")
        
        # Print top 10
        print("\n🏆 TOP 10 STUDENTS:")
        print("-"*70)
        
        top = db.query(StudentActivitySummary).order_by(
            StudentActivitySummary.total_points.desc()
        ).limit(10).all()
        
        for i, s in enumerate(top, 1):
            student = db.query(StudentMaster).filter(StudentMaster.usn == s.usn).first()
            name = (student.name if student else "Unknown")[:22]
            status = "✅ COMPLETE" if s.is_complete else "📊 In Progress"
            cert = "📜" if s.certificate_generated else ""
            print(f" {i:2}. {name:<22} | {s.usn:<12} | {s.total_points:3} pts | {status} {cert}")
        
        print("-"*70)
        
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()


if __name__ == "__main__":
    main()
