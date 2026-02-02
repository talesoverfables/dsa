from sqlalchemy import delete
from database import SessionLocal
from models import (
    Grievance, GrievanceComment, GrievanceAttachment,
    StudentProfile, StudentMaster, Authority,
    Role, Department, GrievanceCategory
)

with SessionLocal() as db:
    db.execute(delete(GrievanceAttachment))
    db.execute(delete(GrievanceComment))
    db.execute(delete(Grievance))
    db.execute(delete(StudentProfile))
    db.execute(delete(StudentMaster))
    db.execute(delete(Authority))
    db.execute(delete(Role))
    db.execute(delete(Department))
    db.execute(delete(GrievanceCategory))
    db.commit()
