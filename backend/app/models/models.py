from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey, JSON, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from ..core.database import Base

class UserRole(str, enum.Enum):
    STUDENT = "student"
    ADMIN = "admin"

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(Enum(UserRole), default=UserRole.STUDENT)
    is_active = Column(Boolean, default=True)
    avatar_url = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    profile = relationship("StudentProfile", back_populates="user", uselist=False)
    resumes = relationship("Resume", back_populates="user")
    skill_assessments = relationship("SkillAssessment", back_populates="user")
    career_roadmaps = relationship("CareerRoadmap", back_populates="user")
    job_applications = relationship("JobApplication", back_populates="user")

class StudentProfile(Base):
    __tablename__ = "student_profiles"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    college = Column(String, nullable=True)
    degree = Column(String, nullable=True)
    branch = Column(String, nullable=True)
    graduation_year = Column(Integer, nullable=True)
    cgpa = Column(Float, nullable=True)
    skills = Column(JSON, default=list)           # ["Python", "React", ...]
    interests = Column(JSON, default=list)        # ["AI/ML", "Web Dev", ...]
    target_role = Column(String, nullable=True)
    experience_level = Column(String, default="fresher")  # fresher/1yr/2yr+
    linkedin_url = Column(String, nullable=True)
    github_url = Column(String, nullable=True)
    placement_score = Column(Float, nullable=True)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", back_populates="profile")

class Resume(Base):
    __tablename__ = "resumes"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    filename = Column(String, nullable=False)
    mongo_doc_id = Column(String, nullable=True)   # MongoDB doc ID for full text
    ats_score = Column(Float, nullable=True)
    grammar_score = Column(Float, nullable=True)
    formatting_score = Column(Float, nullable=True)
    overall_score = Column(Float, nullable=True)
    missing_skills = Column(JSON, default=list)
    suggestions = Column(JSON, default=list)
    industry = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="resumes")

class Job(Base):
    __tablename__ = "jobs"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    company = Column(String, nullable=False)
    location = Column(String, nullable=True)
    job_type = Column(String, nullable=True)       # full-time/internship/remote
    experience_required = Column(String, nullable=True)
    skills_required = Column(JSON, default=list)
    description = Column(Text, nullable=True)
    salary_range = Column(String, nullable=True)
    apply_url = Column(String, nullable=True)
    company_type = Column(String, nullable=True)   # MNC/startup
    is_active = Column(Boolean, default=True)
    posted_at = Column(DateTime(timezone=True), server_default=func.now())

    applications = relationship("JobApplication", back_populates="job")

class JobApplication(Base):
    __tablename__ = "job_applications"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    job_id = Column(Integer, ForeignKey("jobs.id"))
    status = Column(String, default="saved")  # saved/applied/interview/offer/rejected
    applied_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="job_applications")
    job = relationship("Job", back_populates="applications")

class SkillAssessment(Base):
    __tablename__ = "skill_assessments"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    target_role = Column(String, nullable=False)
    current_skills = Column(JSON, default=list)
    required_skills = Column(JSON, default=list)
    missing_skills = Column(JSON, default=list)
    match_percentage = Column(Float, nullable=True)
    learning_path = Column(JSON, default=list)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="skill_assessments")

class CareerRoadmap(Base):
    __tablename__ = "career_roadmaps"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    career_path = Column(String, nullable=False)   # "Full Stack Developer"
    roadmap_data = Column(JSON, default=dict)       # Full roadmap JSON
    is_pinned = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="career_roadmaps")

class InterviewSession(Base):
    __tablename__ = "interview_sessions"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    session_type = Column(String)  # hr/technical/behavioral
    role = Column(String, nullable=True)
    questions_asked = Column(JSON, default=list)
    answers_given = Column(JSON, default=list)
    ai_feedback = Column(JSON, default=list)
    overall_score = Column(Float, nullable=True)
    duration_seconds = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Course(Base):
    __tablename__ = "courses"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    provider = Column(String, nullable=False)      # Coursera/Udemy/YouTube
    url = Column(String, nullable=False)
    skills_covered = Column(JSON, default=list)
    level = Column(String, nullable=True)          # beginner/intermediate/advanced
    duration = Column(String, nullable=True)
    is_free = Column(Boolean, default=False)
    rating = Column(Float, nullable=True)
    category = Column(String, nullable=True)

class CodingProblem(Base):
    __tablename__ = "coding_problems"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    difficulty = Column(String, nullable=False)    # easy/medium/hard
    topic = Column(String, nullable=False)         # Arrays/Trees/DP...
    company_tags = Column(JSON, default=list)
    description = Column(Text, nullable=False)
    examples = Column(JSON, default=list)
    constraints = Column(Text, nullable=True)
    starter_code = Column(JSON, default=dict)      # {python: "...", java: "..."}
    solution_approach = Column(Text, nullable=True)
    time_complexity = Column(String, nullable=True)
    space_complexity = Column(String, nullable=True)

class PlacementPrediction(Base):
    __tablename__ = "placement_predictions"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    placement_probability = Column(Float)
    expected_package_lpa = Column(Float)
    weak_areas = Column(JSON, default=list)
    improvement_plan = Column(JSON, default=list)
    predicted_companies = Column(JSON, default=list)
    created_at = Column(DateTime(timezone=True), server_default=func.now())