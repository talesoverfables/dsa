#!/usr/bin/env python3
"""
Database initialization script for DSA Portal.
This script creates all tables and populates initial data.

Usage:
    python initialize_db.py
"""

from database import SessionLocal, init_db
from models import Role, Department, GrievanceCategory, Authority, ActivityCategory, Activity
import uuid
import sys
from auth import hash_password


def create_tables():
    """Create all database tables."""
    print("Creating database tables...")
    try:
        init_db()
        print("✓ Database tables created successfully!")
        return True
    except Exception as e:
        print(f"✗ Error creating tables: {str(e)}")
        return False


def populate_roles(db):
    """Create default user roles."""
    print("\nPopulating roles...")
    
    roles_data = [
        ("student", "Student role"),
        ("faculty", "Faculty role"),
        ("admin", "Administrator role"),
        ("dean", "Dean role")
    ]
    
    try:
        for role_name, description in roles_data:
            # Check if role already exists
            existing = db.query(Role).filter(Role.name == role_name).first()
            if not existing:
                role = Role(name=role_name)
                db.add(role)
                print(f"  ✓ Created role: {role_name}")
            else:
                print(f"  - Role already exists: {role_name}")
        
        db.commit()
        return True
    except Exception as e:
        db.rollback()
        print(f"✗ Error populating roles: {str(e)}")
        return False


def populate_departments(db):
    """Create default departments."""
    print("\nPopulating departments...")
    
    departments_data = [
        ("Aerospace Engineering", "AS"),
        ("Artificial Intelligence & Machine Learning", "AI"),
        ("Biotechnology", "BT"),
        ("Chemical Engineering", "CH"),
        ("Civil Engineering", "CV"),
        ("Computer Science & Engineering", "CS"),
        ("Computer Science & Engineering (Data Science)", "CD"),
        ("Computer Science & Engineering (Cyber Security)", "CY"),
        ("Electrical & Electronics Engineering", "EE"),
        ("Electronics & Communication Engineering", "EC"),
        ("Electronics & Instrumentation Engineering", "EI"),
        ("Information Science & Engineering", "IS"),
        ("Industrial Engineering & Management", "IM"),
        ("Mechanical Engineering", "ME"),
        ("Telecommunication Engineering", "ET")
    ]
    
    try:
        for dept_name, dept_code in departments_data:
            # Check if department already exists
            existing = db.query(Department).filter(Department.code == dept_code).first()
            if not existing:
                department = Department(name=dept_name, code=dept_code)
                db.add(department)
                print(f"  ✓ Created department: {dept_name} ({dept_code})")
            else:
                print(f"  - Department already exists: {dept_name}")
        
        db.commit()
        return True
    except Exception as e:
        db.rollback()
        print(f"✗ Error populating departments: {str(e)}")
        return False


def populate_categories(db):
    """Create grievance categories."""
    print("\nPopulating grievance categories...")
    
    categories_data = [
        ("Academic", "Issues related to academics, grades, courses"),
        ("Hostel", "Issues related to hostel and accommodation"),
        ("Financial", "Fees, refunds, and financial matters"),
        ("Infrastructure", "Building, WiFi, campus facilities"),
        ("Health & Wellness", "Health center, counseling services"),
        ("Other", "Other grievances")
    ]
    
    try:
        for cat_name, cat_description in categories_data:
            # Check if category already exists
            existing = db.query(GrievanceCategory).filter(GrievanceCategory.name == cat_name).first()
            if not existing:
                category = GrievanceCategory(name=cat_name, description=cat_description)
                db.add(category)
                print(f"  ✓ Created category: {cat_name}")
            else:
                print(f"  - Category already exists: {cat_name}")
        
        db.commit()
        return True
    except Exception as e:
        db.rollback()
        print(f"✗ Error populating categories: {str(e)}")
        return False


def populate_authority(db):
    """Create sample authority (faculty/admin/dean) users."""
    print("\nPopulating authority users...")
    
    authority_data = [
        {
            "email": "sagarbm@rvce.edu.in",
            "name": "Sagar BM",
            "password": "567890",
            "role_id": 4  # Dean role
        },
        {
            "email": "dean@rvce.edu.in",
            "name": "Dean of Student Affairs",
            "password": "dean123",
            "role_id": 4  # Dean role
        },
        {
            "email": "faculty@rvce.edu.in",
            "name": "Sample Faculty",
            "password": "faculty123",
            "role_id": 2  # Faculty role
        },
        {
            "email": "admin@rvce.edu.in",
            "name": "Portal Admin",
            "password": "admin123",
            "role_id": 3  # Admin role
        }
    ]

    try:
        for auth_info in authority_data:
            # Check if authority already exists
            existing = db.query(Authority).filter(Authority.email == auth_info["email"]).first()
            if not existing:
                password_hash = hash_password(auth_info["password"])
                authority = Authority(
                    id=str(uuid.uuid4()),
                    email=auth_info["email"],
                    name=auth_info["name"],
                    password_hash=password_hash,
                    role_id=auth_info["role_id"]
                )
                db.add(authority)
                print(f"  ✓ Created authority: {auth_info['name']} ({auth_info['email']})")
            else:
                print(f"  - Authority already exists: {auth_info['email']}")
        
        db.commit()
        return True
    except Exception as e:
        db.rollback()
        print(f"✗ Error populating authority: {str(e)}")
        return False


def populate_activity_categories(db):
    """Create AICTE activity categories."""
    print("\nPopulating AICTE activity categories...")
    
    # Based on AICTE/VTU guidelines for mandatory activity points
    categories_data = [
        {
            "name": "Rural Outreach",
            "description": "Helping local schools, skill training for rural youth, community development programs in villages.",
            "max_points": 20,
            "min_hours": 80
        },
        {
            "name": "Social Service",
            "description": "NSS, NCC, Blood Donation drives, Swachh Bharat initiatives, community welfare activities.",
            "max_points": 20,
            "min_hours": 80
        },
        {
            "name": "Sustainability",
            "description": "Water management systems, energy conservation projects, waste management, environmental initiatives.",
            "max_points": 20,
            "min_hours": 80
        },
        {
            "name": "Technical Skills",
            "description": "Innovations for local problems, automation projects, technical solutions for community benefit.",
            "max_points": 20,
            "min_hours": 80
        },
        {
            "name": "Entrepreneurship",
            "description": "Business proposals for village income growth, startup initiatives, skill development workshops.",
            "max_points": 20,
            "min_hours": 80
        }
    ]
    
    try:
        for cat_data in categories_data:
            # Check if category already exists
            existing = db.query(ActivityCategory).filter(ActivityCategory.name == cat_data["name"]).first()
            if not existing:
                category = ActivityCategory(
                    name=cat_data["name"],
                    description=cat_data["description"],
                    max_points=cat_data["max_points"],
                    min_hours=cat_data["min_hours"]
                )
                db.add(category)
                print(f"  ✓ Created activity category: {cat_data['name']} (Max: {cat_data['max_points']} points)")
            else:
                print(f"  - Category already exists: {cat_data['name']}")
        
        db.commit()
        return True
    except Exception as e:
        db.rollback()
        print(f"✗ Error populating activity categories: {str(e)}")
        return False


def populate_sample_activities(db):
    """Create sample activities under each category."""
    print("\nPopulating sample activities...")
    
    # Get category IDs
    categories = {cat.name: cat.id for cat in db.query(ActivityCategory).all()}
    
    if not categories:
        print("  ⚠ No activity categories found. Skipping activities.")
        return True
    
    activities_data = [
        # Rural Outreach
        {"category": "Rural Outreach", "title": "Village School Teaching", "description": "Teaching basic subjects at government schools", "points": 5, "hours": 20},
        {"category": "Rural Outreach", "title": "Digital Literacy Program", "description": "Computer training for rural youth", "points": 5, "hours": 20},
        {"category": "Rural Outreach", "title": "Agricultural Technology Workshop", "description": "Modern farming techniques training", "points": 5, "hours": 20},
        {"category": "Rural Outreach", "title": "Health Awareness Camp", "description": "Health and hygiene awareness in villages", "points": 5, "hours": 20},
        
        # Social Service
        {"category": "Social Service", "title": "NSS Regular Activities", "description": "National Service Scheme activities", "points": 5, "hours": 20},
        {"category": "Social Service", "title": "NCC Participation", "description": "National Cadet Corps activities", "points": 5, "hours": 20},
        {"category": "Social Service", "title": "Blood Donation Drive", "description": "Organizing or participating in blood donation", "points": 3, "hours": 4},
        {"category": "Social Service", "title": "Swachh Bharat Campaign", "description": "Cleanliness drives and awareness", "points": 5, "hours": 20},
        {"category": "Social Service", "title": "Old Age Home Visit", "description": "Community service at old age homes", "points": 3, "hours": 8},
        
        # Sustainability
        {"category": "Sustainability", "title": "Rainwater Harvesting Project", "description": "Installing rainwater harvesting systems", "points": 5, "hours": 20},
        {"category": "Sustainability", "title": "Tree Plantation Drive", "description": "Organizing or participating in plantation activities", "points": 3, "hours": 8},
        {"category": "Sustainability", "title": "E-Waste Management", "description": "E-waste collection and recycling awareness", "points": 4, "hours": 15},
        {"category": "Sustainability", "title": "Solar Energy Workshop", "description": "Renewable energy awareness programs", "points": 5, "hours": 20},
        
        # Technical Skills
        {"category": "Technical Skills", "title": "Smart Village Solution", "description": "Technology solutions for village problems", "points": 10, "hours": 40},
        {"category": "Technical Skills", "title": "Mobile App Development", "description": "Apps for community benefit", "points": 8, "hours": 30},
        {"category": "Technical Skills", "title": "IoT Project Implementation", "description": "IoT-based solutions for local issues", "points": 8, "hours": 30},
        {"category": "Technical Skills", "title": "Website for Local Business", "description": "Creating websites for local entrepreneurs", "points": 5, "hours": 20},
        
        # Entrepreneurship
        {"category": "Entrepreneurship", "title": "Business Plan Competition", "description": "Participating in business plan contests", "points": 5, "hours": 20},
        {"category": "Entrepreneurship", "title": "Startup Mentorship", "description": "Mentoring local entrepreneurs", "points": 5, "hours": 20},
        {"category": "Entrepreneurship", "title": "Skill Development Workshop", "description": "Conducting skill training for employment", "points": 5, "hours": 20},
        {"category": "Entrepreneurship", "title": "Village Enterprise Support", "description": "Supporting village-level businesses", "points": 5, "hours": 20}
    ]
    
    created_count = 0
    try:
        for act_data in activities_data:
            cat_name = act_data["category"]
            if cat_name not in categories:
                continue
            
            # Check if activity already exists
            existing = db.query(Activity).filter(
                Activity.category_id == categories[cat_name],
                Activity.title == act_data["title"]
            ).first()
            
            if not existing:
                activity = Activity(
                    category_id=categories[cat_name],
                    title=act_data["title"],
                    description=act_data["description"],
                    points=act_data["points"],
                    duration_hours=act_data["hours"]
                )
                db.add(activity)
                created_count += 1
        
        db.commit()
        print(f"  ✓ Created {created_count} sample activities")
        return True
    except Exception as e:
        db.rollback()
        print(f"✗ Error populating activities: {str(e)}")
        return False


def main():
    """Main initialization function."""
    print("=" * 60)
    print("DSA Portal - Database Initialization")
    print("=" * 60)
    
    # Step 1: Create tables
    if not create_tables():
        print("\n✗ Failed to create database tables. Exiting.")
        sys.exit(1)
    
    # Step 2: Get database session
    db = SessionLocal()
    
    try:
        # Step 3: Populate initial data
        if not populate_roles(db):
            print("\n✗ Failed to populate roles.")
            sys.exit(1)
        
        if not populate_departments(db):
            print("\n✗ Failed to populate departments.")
            sys.exit(1)
        
        if not populate_categories(db):
            print("\n✗ Failed to populate categories.")
            sys.exit(1)
        
        if not populate_authority(db):
            print("\n✗ Failed to populate authority users.")
            sys.exit(1)
        
        # Step 4: Populate AICTE activity system
        if not populate_activity_categories(db):
            print("\n✗ Failed to populate activity categories.")
            sys.exit(1)
        
        if not populate_sample_activities(db):
            print("\n✗ Failed to populate sample activities.")
            sys.exit(1)
        
        print("\n" + "=" * 60)
        print("✓ Database initialization completed successfully!")
        print("=" * 60)
        print("\nNext steps:")
        print("1. Run 'python seed_students.py' to import students from CSV")
        print("2. Students can login with email and USN as password")
        print("3. Start the application: python main.py")
        print("\nFor detailed instructions, see DATABASE_SETUP.md")
        
    except Exception as e:
        print(f"\n✗ Unexpected error: {str(e)}")
        sys.exit(1)
    finally:
        db.close()


if __name__ == "__main__":
    main()
