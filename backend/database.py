import os
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv

load_dotenv()

# SQLite database configuration
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./dsa_portal.db")

# Create SQLAlchemy engine
engine = create_engine(
    DATABASE_URL,
    echo=False,  # Set to True for SQL query logging
    connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {}
)

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for models
Base = declarative_base()


def get_db():
    """Dependency for getting database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Initialize database tables and ensure schema upgrades."""
    import os
    db_path = "./dsa_portal.db"
    
    # Check if database file exists
    db_exists = os.path.exists(db_path)
    
    try:
        # If fresh start, just create all tables
        if not db_exists:
            Base.metadata.create_all(bind=engine)
            print("Database tables created successfully.")
            return
        
        # For existing database, try to create tables (new ones will be added)
        Base.metadata.create_all(bind=engine)

        # Ensure 'complaint' column exists in 'grievance' table (SQLite doesn't auto-migrate)
        try:
            with engine.connect() as conn:
                res = conn.execute(text("PRAGMA table_info('grievance')")).fetchall()
                cols = [r[1] for r in res]  # column name is at index 1
                if 'complaint' not in cols:
                    conn.execute(text("ALTER TABLE grievance ADD COLUMN complaint VARCHAR(100)"))
                    conn.commit()
                    print("Added 'complaint' column to 'grievance' table")
                if 'dean_feedback' not in cols:
                    conn.execute(text("ALTER TABLE grievance ADD COLUMN dean_feedback TEXT"))
                    conn.commit()
                    print("Added 'dean_feedback' column to 'grievance' table")
        except Exception as schema_err:
            print(f"Schema check/alter failed: {schema_err}")
    except Exception as e:
        # If we get "already exists" errors, just continue - tables exist
        if "already exists" in str(e).lower():
            print("Some tables/indexes already exist, continuing...")
        else:
            raise
