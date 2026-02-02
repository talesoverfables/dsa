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
    try:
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
        # If we get "already exists" errors, drop and recreate all tables
        if "already exists" in str(e).lower():
            print("Database schema conflict detected, recreating all tables...")
            try:
                Base.metadata.drop_all(bind=engine)
                Base.metadata.create_all(bind=engine)
            except Exception as drop_error:
                print(f"Error during drop_all: {str(drop_error)}")
                raise
        else:
            raise
