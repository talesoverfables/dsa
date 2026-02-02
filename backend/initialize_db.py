#!/usr/bin/env python3
"""
Database initialization script for DSA Portal.
This script creates all tables and populates initial data.

Usage:
    python initialize_db.py
"""

from database import SessionLocal, init_db
from models import Role, Department, GrievanceCategory, Authority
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
        
        print("\n" + "=" * 60)
        print("✓ Database initialization completed successfully!")
        print("=" * 60)
        print("\nNext steps:")
        print("1. Create admin/faculty users via the API or manually")
        print("2. Upload student data via CSV")
        print("3. Start the application: python main.py")
        print("\nFor detailed instructions, see DATABASE_SETUP.md")
        
    except Exception as e:
        print(f"\n✗ Unexpected error: {str(e)}")
        sys.exit(1)
    finally:
        db.close()


if __name__ == "__main__":
    main()
