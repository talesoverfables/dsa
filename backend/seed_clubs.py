"""
Seed script for RVCE Clubs with actual club data.
Creates clubs with random passwords and assigns students as members.
"""
import os
import sys
import random
import string

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal
from models import Club, ClubStudent, StudentProfile, StudentMaster
import bcrypt

def generate_password(length=12):
    """Generate a random password."""
    chars = string.ascii_letters + string.digits + "!@#$%"
    return ''.join(random.choice(chars) for _ in range(length))

def hash_password(password: str) -> str:
    """Hash password using bcrypt."""
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

# Actual RVCE clubs data
RVCE_CLUBS = [
    # Cultural Clubs
    {
        "name": "RAAG - Youth & Culture",
        "code": "RAAG",
        "email": "raag@rvce.edu.in",
        "focus_area": "Youth & Culture, 8th Mile Festival",
        "description": "RAAG is the official cultural committee of RVCE, organizing the flagship 8th Mile fest. We promote youth culture through music, dance, drama, and various cultural activities throughout the year.",
        "category": "cultural",
        "founded_year": 2005
    },
    {
        "name": "Footprints Dance Club",
        "code": "FOOTPRINTS",
        "email": "footprints@rvce.edu.in",
        "focus_area": "Dance & Choreography",
        "description": "The official dance club of RVCE, covering classical, contemporary, hip-hop, and folk dance forms. We perform at college events and represent RVCE at inter-college competitions.",
        "category": "cultural",
        "founded_year": 2008
    },
    {
        "name": "Alaap Music Club",
        "code": "ALAAP",
        "email": "alaap@rvce.edu.in",
        "focus_area": "Music - Vocal & Instrumental",
        "description": "RVCE's official music club promoting Indian classical, western, and fusion music. We organize jamming sessions, open mics, and the annual music fest.",
        "category": "cultural",
        "founded_year": 2006
    },
    {
        "name": "CARV Theatre Club",
        "code": "CARV",
        "email": "carv@rvce.edu.in",
        "focus_area": "Theatre & Drama",
        "description": "The dramatic arts club of RVCE. We stage plays, street theatre, and participate in inter-college drama competitions. CARV = Creative Arts at RV.",
        "category": "cultural",
        "founded_year": 2007
    },
    {
        "name": "F/6.3 Photography Club",
        "code": "F63",
        "email": "f6.3@rvce.edu.in",
        "focus_area": "Photography & Visual Arts",
        "description": "The official photography club named after the aperture setting. We conduct photowalks, workshops, and cover all major college events.",
        "category": "cultural",
        "founded_year": 2010
    },
    {
        "name": "Studio Zero",
        "code": "STUDIOZERO",
        "email": "studiozero@rvce.edu.in",
        "focus_area": "Filmmaking & Video Production",
        "description": "RVCE's filmmaking and content creation club. We produce short films, documentaries, and promotional content for the college.",
        "category": "cultural",
        "founded_year": 2015
    },
    
    # Social Service
    {
        "name": "Rotaract Club RVCE",
        "code": "ROTARACT",
        "email": "rotaractrvce3191@rvce.edu.in",
        "focus_area": "Social Service & Community Development",
        "description": "The Rotaract Club of RVCE (Club No. 3191) works on community service projects, blood donation camps, environmental initiatives, and rural development programs.",
        "category": "social",
        "founded_year": 2003
    },
    
    # Literary & Speaking
    {
        "name": "QuizCorp",
        "code": "QUIZCORP",
        "email": "quizcorp@rvce.edu.in",
        "focus_area": "Quizzing & General Knowledge",
        "description": "The official quizzing club of RVCE. We organize regular quiz sessions, inter-college quiz competitions, and participate in national-level quizzing events.",
        "category": "literary",
        "founded_year": 2009
    },
    {
        "name": "RVCE Debating Society",
        "code": "DEBSOC",
        "email": "debsoc@rvce.edu.in",
        "focus_area": "Debating & Public Speaking",
        "description": "DebSoc hosts parliamentary debates, MUNs, and public speaking workshops. We represent RVCE at national debate competitions.",
        "category": "literary",
        "founded_year": 2011
    },
    {
        "name": "TEDxRVCE",
        "code": "TEDX",
        "email": "tedx@rvce.edu.in",
        "focus_area": "Ideas Worth Spreading",
        "description": "The independently organized TED event at RVCE. We bring thought leaders, innovators, and changemakers to share ideas worth spreading with the RVCE community.",
        "category": "literary",
        "founded_year": 2016
    },
    
    # Entrepreneurship
    {
        "name": "E-Cell RVCE",
        "code": "ECELL",
        "email": "ecell@rvce.edu.in",
        "focus_area": "Entrepreneurship & Startups",
        "description": "The Entrepreneurship Cell promotes startup culture through workshops, mentorship programs, pitch competitions, and the annual E-Summit.",
        "category": "entrepreneurship",
        "founded_year": 2012
    },
    
    # Technical Teams
    {
        "name": "Ashwa Racing Electric",
        "code": "ASHWA",
        "email": "ashwaracing@rvce.edu.in",
        "focus_area": "Formula Student Electric",
        "description": "Team Ashwa designs and builds electric formula-style race cars to compete in Formula Student competitions globally. We're pushing the boundaries of EV technology.",
        "category": "technical",
        "founded_year": 2014
    },
    {
        "name": "Team Antariksh",
        "code": "ANTARIKSH",
        "email": "teamantariksh@rvce.edu.in",
        "focus_area": "Space Technology & Rocketry",
        "description": "RVCE's space technology team working on satellite systems, rocketry, and space exploration projects. We participate in ISRO and international space challenges.",
        "category": "technical",
        "founded_year": 2018
    },
    {
        "name": "Team Chimera",
        "code": "CHIMERA",
        "email": "teamchimera@rvce.edu.in",
        "focus_area": "Hybrid Vehicle Development",
        "description": "We design hybrid vehicles combining IC engines with electric motors for maximum efficiency. Competing in national and international hybrid vehicle challenges.",
        "category": "technical",
        "founded_year": 2016
    },
    {
        "name": "Team Garuda",
        "code": "GARUDA",
        "email": "teamgaruda@rvce.edu.in",
        "focus_area": "Aerospace & Aircraft Design",
        "description": "The aerospace team of RVCE designing and building RC aircraft, gliders, and participating in SAE Aero Design competitions.",
        "category": "technical",
        "founded_year": 2013
    },
    {
        "name": "ASTRA Robotics",
        "code": "ASTRA",
        "email": "astrarobotics@rvce.edu.in",
        "focus_area": "Robotics & AI",
        "description": "RVCE's robotics club working on autonomous robots, industrial automation, and AI applications. We participate in Robocon and other robotics competitions.",
        "category": "technical",
        "founded_year": 2010
    },
    {
        "name": "Frequency Club",
        "code": "FREQUENCY",
        "email": "frequencyclub@rvce.edu.in",
        "focus_area": "Tech Events & Hackathons",
        "description": "The technical events club organizing hackathons, coding competitions, and tech talks. Frequency is the tech pulse of RVCE.",
        "category": "technical",
        "founded_year": 2012
    },
    {
        "name": "Team Vyoma",
        "code": "VYOMA",
        "email": "teamvyoma@rvce.edu.in",
        "focus_area": "UAVs & Drone Technology",
        "description": "Designing and building unmanned aerial vehicles for various applications including surveillance, delivery, and agricultural monitoring.",
        "category": "technical",
        "founded_year": 2017
    },
    {
        "name": "Team Jatayu",
        "code": "JATAYU",
        "email": "teamjatayu@rvce.edu.in",
        "focus_area": "Autonomous UAV Systems",
        "description": "Focused on developing autonomous UAV systems with advanced navigation, obstacle avoidance, and mission planning capabilities.",
        "category": "technical",
        "founded_year": 2019
    },
    {
        "name": "Team Helios",
        "code": "HELIOS",
        "email": "teamhelios@rvce.edu.in",
        "focus_area": "Solar Vehicle Development",
        "description": "Building solar-powered vehicles for competitions like National Solar Vehicle Challenge. Promoting sustainable mobility solutions.",
        "category": "technical",
        "founded_year": 2015
    },
    {
        "name": "Ham Radio Club",
        "code": "HAMCLUB",
        "email": "hamclub@rvce.edu.in",
        "focus_area": "Amateur Radio & Communication",
        "description": "The amateur radio club of RVCE with call sign VU2RVE. We conduct workshops on radio communication and participate in global ham radio events.",
        "category": "technical",
        "founded_year": 2008
    },
    {
        "name": "Coding Club RVCE",
        "code": "CODINGCLUB",
        "email": "codingclub@rvce.edu.in",
        "focus_area": "Competitive Programming",
        "description": "The competitive programming club conducting coding contests, DSA workshops, and preparing students for ICPC and other programming competitions.",
        "category": "technical",
        "founded_year": 2011
    },
    {
        "name": "GDG RVCE",
        "code": "GDG",
        "email": "gdg@rvce.edu.in",
        "focus_area": "Google Technologies & Software Development",
        "description": "Google Developer Group at RVCE promoting Google technologies, cloud computing, Android development, and organizing DevFests and study jams.",
        "category": "technical",
        "founded_year": 2018
    }
]


def seed_clubs():
    """Seed clubs into the database."""
    db = SessionLocal()
    
    try:
        print("=" * 60)
        print("RVCE CLUBS SEED SCRIPT")
        print("=" * 60)
        
        # Check if clubs already exist
        existing_clubs = db.query(Club).count()
        if existing_clubs > 0:
            print(f"\n⚠️  {existing_clubs} clubs already exist in the database.")
            response = input("Do you want to clear and reseed? (y/N): ").strip().lower()
            if response != 'y':
                print("Aborting...")
                return
            
            # Clear existing clubs and memberships
            db.query(ClubStudent).delete()
            db.query(Club).delete()
            db.commit()
            print("✓ Cleared existing clubs and memberships")
        
        # Store credentials for display
        credentials = []
        
        # Create clubs
        print("\n📋 Creating RVCE Clubs...")
        print("-" * 60)
        
        for club_data in RVCE_CLUBS:
            # Generate random password
            password = generate_password()
            password_hash = hash_password(password)
            
            club = Club(
                name=club_data["name"],
                code=club_data["code"],
                email=club_data["email"],
                password_hash=password_hash,
                focus_area=club_data["focus_area"],
                description=club_data["description"],
                category=club_data["category"],
                founded_year=club_data.get("founded_year"),
                is_active=True
            )
            
            db.add(club)
            
            credentials.append({
                "name": club_data["name"],
                "code": club_data["code"],
                "email": club_data["email"],
                "password": password
            })
            
            print(f"  ✓ {club_data['name']} ({club_data['code']})")
        
        db.commit()
        print(f"\n✓ Created {len(RVCE_CLUBS)} clubs")
        
        # Now add some random students as members
        print("\n📋 Assigning students to clubs...")
        print("-" * 60)
        
        # Get all clubs
        clubs = db.query(Club).all()
        
        # Get all student profiles
        student_profiles = db.query(StudentProfile).all()
        if not student_profiles:
            print("⚠️  No student profiles found. Skipping membership assignment.")
            print("   Run the seed_students.py first to create student profiles.")
        else:
            # Randomly assign students to clubs
            # Each club gets 15-40 random members
            total_memberships = 0
            
            for club in clubs:
                # Decide number of members for this club
                num_members = random.randint(15, 40)
                
                # Pick random students
                selected_students = random.sample(
                    student_profiles, 
                    min(num_members, len(student_profiles))
                )
                
                # Assign roles
                roles = ["president", "vice_president", "secretary", "treasurer", 
                         "coordinator", "coordinator", "core_team", "core_team", "core_team"]
                roles += ["member"] * (len(selected_students) - len(roles))
                random.shuffle(roles)
                
                club_member_count = 0
                for i, student in enumerate(selected_students):
                    # Check if this membership already exists
                    existing = db.query(ClubStudent).filter(
                        ClubStudent.club_id == club.id,
                        ClubStudent.student_id == student.id
                    ).first()
                    
                    if not existing:
                        membership = ClubStudent(
                            club_id=club.id,
                            student_id=student.id,
                            usn=student.usn,
                            role=roles[i % len(roles)],
                            is_active=True,
                            events_participated=random.randint(0, 10),
                            events_organized=random.randint(0, 3) if roles[i % len(roles)] != "member" else 0
                        )
                        db.add(membership)
                        club_member_count += 1
                        total_memberships += 1
                
                print(f"  ✓ {club.name}: {club_member_count} members")
            
            db.commit()
            print(f"\n✓ Created {total_memberships} club memberships")
        
        # Print credentials
        print("\n" + "=" * 60)
        print("🔐 CLUB LOGIN CREDENTIALS")
        print("=" * 60)
        print("\n⚠️  IMPORTANT: Save these credentials securely!")
        print("-" * 60)
        
        for cred in credentials:
            print(f"\n📍 {cred['name']}")
            print(f"   Code:     {cred['code']}")
            print(f"   Email:    {cred['email']}")
            print(f"   Password: {cred['password']}")
        
        # Also save to a file
        creds_file = os.path.join(os.path.dirname(__file__), "club_credentials.txt")
        with open(creds_file, "w") as f:
            f.write("RVCE Club Login Credentials\n")
            f.write("Generated by seed_clubs.py\n")
            f.write("=" * 60 + "\n\n")
            
            for cred in credentials:
                f.write(f"Club: {cred['name']}\n")
                f.write(f"Code: {cred['code']}\n")
                f.write(f"Email: {cred['email']}\n")
                f.write(f"Password: {cred['password']}\n")
                f.write("-" * 40 + "\n")
        
        print(f"\n✓ Credentials saved to: {creds_file}")
        print("\n" + "=" * 60)
        print("✅ CLUB SEEDING COMPLETE!")
        print("=" * 60)
        
        # Print summary
        print("\n📊 SUMMARY")
        print("-" * 40)
        
        # Count by category
        categories = {}
        for club_data in RVCE_CLUBS:
            cat = club_data["category"]
            categories[cat] = categories.get(cat, 0) + 1
        
        for cat, count in sorted(categories.items()):
            print(f"  {cat.capitalize()}: {count} clubs")
        
        print(f"\n  Total Clubs: {len(RVCE_CLUBS)}")
        
    except Exception as e:
        print(f"\n❌ Error: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_clubs()
