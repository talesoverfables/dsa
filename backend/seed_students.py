#!/usr/bin/env python3
"""
Student Data Seeding Script for DSA Portal.
This script imports students from CSV files and creates their accounts.
USN is used as the default password for initial login.

Usage:
    python seed_students.py
"""

import os
import csv
import uuid
import sys
from pathlib import Path

# Add the backend directory to the path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal, init_db
from models import Role, Department, StudentMaster, StudentProfile
from auth import hash_password


# CSV files mapping
CSV_FILES = [
    ("RVCE Students - 1 YEAR UG & PG.csv", 1),
    ("RVCE Students - 2 YEAR UG & PG.csv", 2),
    ("RVCE Students - 3 YEAR UG.csv", 3),
    ("RVCE Students - 4 YEAR UG.csv", 4),
]

# Department code mapping from branch names
BRANCH_TO_CODE = {
    "AEROSPACE ENGINEERING": "AS",
    "ARTIFICIAL INTELLIGENCE & MACHINE LEARNING": "AI",
    "ARTIFICIAL INTELLIGENCE AND MACHINE LEARNING": "AI",
    "BIOTECHNOLOGY": "BT",
    "CHEMICAL ENGINEERING": "CH",
    "CIVIL ENGINEERING": "CV",
    "COMPUTER SCIENCE & ENGINEERING": "CS",
    "COMPUTER SCIENCE AND ENGINEERING": "CS",
    "COMPUTER SCIENCE & ENGINEERING (DATA SCIENCE)": "CD",
    "COMPUTER SCIENCE AND ENGINEERING (DATA SCIENCE)": "CD",
    "COMPUTER SCIENCE (DATA SCIENCE)": "CD",
    "COMPUTER SCIENCE & ENGINEERING (CYBER SECURITY)": "CY",
    "COMPUTER SCIENCE AND ENGINEERING (CYBER SECURITY)": "CY",
    "ELECTRICAL & ELECTRONICS ENGINEERING": "EE",
    "ELECTRICAL AND ELECTRONICS ENGINEERING": "EE",
    "ELECTRONICS & COMMUNICATION ENGINEERING": "EC",
    "ELECTRONICS AND COMMUNICATION ENGINEERING": "EC",
    "ELECTRONICS & INSTRUMENTATION ENGINEERING": "EI",
    "ELECTRONICS AND INSTRUMENTATION ENGINEERING": "EI",
    "INFORMATION SCIENCE & ENGINEERING": "IS",
    "INFORMATION SCIENCE AND ENGINEERING": "IS",
    "INDUSTRIAL ENGINEERING & MANAGEMENT": "IM",
    "INDUSTRIAL ENGINEERING AND MANAGEMENT": "IM",
    "MECHANICAL ENGINEERING": "ME",
    "TELECOMMUNICATION ENGINEERING": "ET",
    "ELECTRONICS & TELECOMMUNICATION ENGINEERING": "ET",
    "ELECTRONICS AND TELECOMMUNICATION ENGINEERING": "ET",
    # PG Programs (M.Tech)
    "M.TECH": "MT",
    "STRUCTURAL ENGINEERING": "SE",
    "HIGHWAY TECHNOLOGY": "HT",
    "COMPUTER NETWORK AND ENGINEERING": "CN",
    "COMPUTER NETWORK ENGINEERING": "CN",
    "SOFTWARE ENGINEERING": "SW",
    "INFORMATION TECHNOLOGY": "IT",
    "VLSI DESIGN AND EMBEDDED SYSTEMS": "VL",
    "DIGITAL ELECTRONICS AND COMMUNICATION": "DE",
    "POWER ELECTRONICS": "PE",
    "MACHINE DESIGN": "MD",
    "THERMAL ENGINEERING": "TE",
    "DIGITAL COMMUNICATION AND NETWORKING": "DC",
    # Other PG
    "MCA": "MCA",
    "MBA": "MBA",
}


def get_data_directory():
    """Get the path to the data directory."""
    backend_dir = Path(__file__).parent
    data_dir = backend_dir.parent / "data"
    return data_dir


def get_department_id(db, branch_name):
    """Get department ID from branch name."""
    if not branch_name:
        return None
    
    branch_upper = branch_name.upper().strip()
    dept_code = BRANCH_TO_CODE.get(branch_upper)
    
    if not dept_code:
        # Try partial matching
        for key, code in BRANCH_TO_CODE.items():
            if key in branch_upper or branch_upper in key:
                dept_code = code
                break
    
    if not dept_code:
        print(f"  ⚠ Unknown branch: {branch_name}")
        return None
    
    department = db.query(Department).filter(Department.code == dept_code).first()
    if department:
        return department.id
    
    # Create department if not exists
    dept_name = branch_name.title()
    new_dept = Department(name=dept_name, code=dept_code)
    db.add(new_dept)
    db.flush()
    print(f"  ✓ Created new department: {dept_name} ({dept_code})")
    return new_dept.id


def get_student_role_id(db):
    """Get the student role ID."""
    role = db.query(Role).filter(Role.name == "student").first()
    if role:
        return role.id
    return 1  # Default fallback


def parse_csv_row(row):
    """Parse a CSV row to extract student data."""
    # CSV columns: SL NO, USN, Name, First Name, Last Name, STUDENT RVCE EMAIL ID, BRANCH, YEAR
    # The header spans two lines, so we need to handle that
    
    # Skip empty rows
    if not row or len(row) < 6:
        return None
    
    # Try to identify the correct columns
    usn = None
    name = None
    email = None
    branch = None
    year = None
    
    for i, value in enumerate(row):
        value = str(value).strip()
        
        # Identify USN (format: 1RVXXYYZZZ)
        if value.startswith("1RV") and len(value) >= 10:
            usn = value.upper()
        # Identify email
        elif "@rvce.edu.in" in value.lower():
            email = value.lower()
        # Identify year (single digit)
        elif value.isdigit() and 1 <= int(value) <= 4:
            year = int(value)
        # Identify branch (contains "ENGINEERING" or known keywords)
        elif any(kw in value.upper() for kw in ["ENGINEERING", "SCIENCE", "TECHNOLOGY", "MCA", "MBA"]):
            branch = value
    
    # Get name - usually the 3rd column (index 2)
    if len(row) > 2:
        potential_name = str(row[2]).strip()
        # Name should be text (not a number, not USN, not email)
        if potential_name and not potential_name.startswith("1RV") and "@" not in potential_name and not potential_name.isdigit():
            name = potential_name
    
    if not usn or not email:
        return None
    
    return {
        "usn": usn,
        "name": name,
        "email": email,
        "branch": branch,
        "year": year
    }


def seed_students_from_csv(db, csv_path, default_year):
    """Seed students from a single CSV file."""
    print(f"\n📄 Processing: {csv_path.name}")
    
    if not csv_path.exists():
        print(f"  ✗ File not found: {csv_path}")
        return 0, 0
    
    student_role_id = get_student_role_id(db)
    created_count = 0
    skipped_count = 0
    
    try:
        with open(csv_path, 'r', encoding='utf-8-sig') as f:
            reader = csv.reader(f)
            
            # Skip header row(s)
            header = next(reader, None)
            
            for row in reader:
                try:
                    student_data = parse_csv_row(row)
                    
                    if not student_data:
                        continue
                    
                    usn = student_data["usn"]
                    email = student_data["email"]
                    name = student_data["name"]
                    branch = student_data["branch"]
                    year = student_data["year"] or default_year
                    
                    # Check if student already exists
                    existing_master = db.query(StudentMaster).filter(StudentMaster.usn == usn).first()
                    existing_profile = db.query(StudentProfile).filter(StudentProfile.email == email).first()
                    
                    if existing_profile:
                        skipped_count += 1
                        continue
                    
                    # Get department ID
                    department_id = get_department_id(db, branch)
                    
                    # Create or update StudentMaster
                    if not existing_master:
                        student_master = StudentMaster(
                            usn=usn,
                            name=name,
                            email=email,
                            department_id=department_id,
                            role_id=student_role_id,
                            branch=branch,
                            year=year
                        )
                        db.add(student_master)
                    else:
                        # Update existing record
                        existing_master.name = name or existing_master.name
                        existing_master.email = email or existing_master.email
                        existing_master.department_id = department_id or existing_master.department_id
                        existing_master.branch = branch or existing_master.branch
                        existing_master.year = year or existing_master.year
                    
                    # Create StudentProfile with USN as password
                    password_hash = hash_password(usn)  # USN is the password
                    
                    student_profile = StudentProfile(
                        id=str(uuid.uuid4()),
                        usn=usn,
                        email=email,
                        password_hash=password_hash
                    )
                    db.add(student_profile)
                    
                    created_count += 1
                    
                    # Commit in batches for performance
                    if created_count % 100 == 0:
                        db.commit()
                        print(f"  ... {created_count} students created so far")
                
                except Exception as row_error:
                    print(f"  ⚠ Error processing row: {row[:3]}... - {str(row_error)}")
                    continue
        
        db.commit()
        
    except Exception as e:
        db.rollback()
        print(f"  ✗ Error processing CSV: {str(e)}")
        return 0, 0
    
    print(f"  ✓ Created: {created_count}, Skipped (already exists): {skipped_count}")
    return created_count, skipped_count


def seed_all_students():
    """Seed all students from all CSV files."""
    print("=" * 60)
    print("DSA Portal - Student Data Seeding")
    print("=" * 60)
    
    # Initialize database
    print("\n🔧 Initializing database...")
    init_db()
    
    db = SessionLocal()
    data_dir = get_data_directory()
    
    total_created = 0
    total_skipped = 0
    
    try:
        for csv_filename, default_year in CSV_FILES:
            csv_path = data_dir / csv_filename
            created, skipped = seed_students_from_csv(db, csv_path, default_year)
            total_created += created
            total_skipped += skipped
        
        print("\n" + "=" * 60)
        print("📊 SEEDING SUMMARY")
        print("=" * 60)
        print(f"  Total students created: {total_created}")
        print(f"  Total skipped (already exist): {total_skipped}")
        print(f"  Total processed: {total_created + total_skipped}")
        print("=" * 60)
        
        print("\n✅ Student seeding completed successfully!")
        print("\n📝 Login credentials:")
        print("   Email: <student_email>@rvce.edu.in")
        print("   Password: <USN> (e.g., 1RV24CV001)")
        
    except Exception as e:
        print(f"\n✗ Unexpected error: {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
    finally:
        db.close()


if __name__ == "__main__":
    seed_all_students()
