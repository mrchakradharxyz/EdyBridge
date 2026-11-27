from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any
from datetime import datetime

# ── Auth ──────────────────────────────────────────────
class RegisterRequest(BaseModel):
    email: EmailStr
    full_name: str
    password: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"

class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    role: str
    avatar_url: Optional[str] = None
    created_at: datetime
    class Config:
        from_attributes = True

# ── Profile ───────────────────────────────────────────
class ProfileUpdate(BaseModel):
    college: Optional[str] = None
    degree: Optional[str] = None
    branch: Optional[str] = None
    graduation_year: Optional[int] = None
    cgpa: Optional[float] = None
    skills: Optional[List[str]] = None
    interests: Optional[List[str]] = None
    target_role: Optional[str] = None
    experience_level: Optional[str] = None
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None

class ProfileOut(ProfileUpdate):
    user_id: int
    placement_score: Optional[float] = None
    class Config:
        from_attributes = True

# ── Resume ────────────────────────────────────────────
class ResumeAnalysisOut(BaseModel):
    id: int
    filename: str
    ats_score: float
    grammar_score: float
    formatting_score: float
    overall_score: float
    missing_skills: List[str]
    suggestions: List[str]
    industry: Optional[str]
    created_at: datetime
    class Config:
        from_attributes = True

# ── Career ────────────────────────────────────────────
class CareerRequest(BaseModel):
    skills: List[str]
    interests: List[str]
    education: Optional[str] = None
    experience_level: Optional[str] = "fresher"

class CareerPathOut(BaseModel):
    career_title: str
    match_percentage: float
    description: str
    key_skills: List[str]
    avg_salary: str
    growth_outlook: str
    roadmap_steps: List[str]

# ── Skill Gap ─────────────────────────────────────────
class SkillGapRequest(BaseModel):
    target_role: str
    current_skills: List[str]

class SkillGapOut(BaseModel):
    target_role: str
    required_skills: List[str]
    current_skills: List[str]
    missing_skills: List[str]
    match_percentage: float
    priority_skills: List[str]
    learning_path: List[dict]

# ── Jobs ──────────────────────────────────────────────
class JobOut(BaseModel):
    id: int
    title: str
    company: str
    location: Optional[str]
    job_type: Optional[str]
    experience_required: Optional[str]
    skills_required: List[str]
    description: Optional[str]
    salary_range: Optional[str]
    apply_url: Optional[str]
    company_type: Optional[str]
    posted_at: datetime
    match_score: Optional[float] = None
    class Config:
        from_attributes = True

# ── Interview ─────────────────────────────────────────
class InterviewStartRequest(BaseModel):
    session_type: str   # hr/technical/behavioral
    role: Optional[str] = None

class InterviewAnswerRequest(BaseModel):
    session_id: int
    question: str
    answer: str

class InterviewFeedbackOut(BaseModel):
    score: float
    strengths: List[str]
    improvements: List[str]
    sample_answer: str

# ── Chat / AI Mentor ──────────────────────────────────
class ChatMessage(BaseModel):
    role: str   # user/assistant
    content: str

class ChatRequest(BaseModel):
    message: str
    history: Optional[List[ChatMessage]] = []
    context: Optional[str] = None   # career/interview/coding/general

# ── Roadmap ───────────────────────────────────────────
class RoadmapRequest(BaseModel):
    career_path: str   # "Full Stack Developer"
    current_skills: Optional[List[str]] = []

class RoadmapOut(BaseModel):
    career_path: str
    total_duration: str
    phases: List[dict]
    resources: List[dict]

# ── Placement Predictor ───────────────────────────────
class PlacementPredictionOut(BaseModel):
    placement_probability: float
    expected_package_lpa: float
    confidence: str
    weak_areas: List[str]
    improvement_plan: List[str]
    predicted_companies: List[str]
    tips: List[str]

# ── Coding ────────────────────────────────────────────
class CodeSubmission(BaseModel):
    problem_id: int
    language: str
    code: str

class CodeReviewOut(BaseModel):
    is_correct: bool
    time_complexity: str
    space_complexity: str
    suggestions: List[str]
    optimized_approach: Optional[str]