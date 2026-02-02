"""
Create a test user in Supabase for testing login
"""
from supabase import create_client
import os
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SECRET_KEY = os.getenv("SUPABASE_SECRET_KEY")
supabase = create_client(SUPABASE_URL, SUPABASE_SECRET_KEY)

# Test user credentials
test_email = "test.cs23@rvce.edu.in"
test_password = "Test@123"

print(f"Creating test user: {test_email}")

try:
    # Create user in Supabase Auth
    response = supabase.auth.admin.create_user({
        "email": test_email,
        "password": test_password,
        "email_confirm": True  # Auto-confirm email
    })
    
    if response.user:
        print(f"✅ User created successfully!")
        print(f"   Email: {test_email}")
        print(f"   Password: {test_password}")
        print(f"   User ID: {response.user.id}")
        
        # Try to create student_profile entry (optional, may fail if student_master doesn't have data)
        try:
            profile = supabase.table("student_profile").insert({
                "id": response.user.id,
                "usn": "1RV23CS999"  # Dummy USN
            }).execute()
            print(f"✅ Student profile created")
        except Exception as profile_err:
            print(f"⚠️  Student profile creation skipped: {profile_err}")
    else:
        print("❌ Failed to create user")
        
except Exception as e:
    print(f"❌ Error: {str(e)}")
    if "already registered" in str(e).lower():
        print(f"ℹ️  User {test_email} already exists. You can use these credentials to login:")
        print(f"   Email: {test_email}")
        print(f"   Password: {test_password}")
