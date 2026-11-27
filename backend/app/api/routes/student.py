from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from ...core.database import get_db
from ...models.models import User, StudentProfile, Job, Course, CodingProblem, JobApplication
from ...schemas.schemas import ProfileUpdate, ProfileOut, JobOut, UserOut
from ...deps.deps import get_current_user

router = APIRouter(prefix="/student", tags=["Student"])

# ── Profile ───────────────────────────────────────────
@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.get("/profile", response_model=ProfileOut)
def get_profile(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile

@router.put("/profile", response_model=ProfileOut)
def update_profile(
    req: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)
    
    for field, value in req.model_dump(exclude_none=True).items():
        setattr(profile, field, value)
    
    db.commit()
    db.refresh(profile)
    return profile

@router.get("/dashboard")
def get_dashboard(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    from ...models.models import Resume, SkillAssessment, CareerRoadmap, InterviewSession
    
    profile = current_user.profile
    latest_resume = db.query(Resume).filter(Resume.user_id == current_user.id)\
                      .order_by(Resume.created_at.desc()).first()
    skill_assessments = db.query(SkillAssessment).filter(
        SkillAssessment.user_id == current_user.id).count()
    roadmaps = db.query(CareerRoadmap).filter(
        CareerRoadmap.user_id == current_user.id).count()
    interviews = db.query(InterviewSession).filter(
        InterviewSession.user_id == current_user.id).count()
    
    return {
        "user": {"name": current_user.full_name, "email": current_user.email},
        "profile_complete": bool(profile and profile.skills and profile.target_role),
        "resume_score": latest_resume.overall_score if latest_resume else None,
        "skills_count": len(profile.skills) if profile and profile.skills else 0,
        "target_role": profile.target_role if profile else None,
        "roadmaps_count": roadmaps,
        "skill_assessments_count": skill_assessments,
        "interview_sessions_count": interviews,
        "quick_stats": {
            "cgpa": profile.cgpa if profile else None,
            "branch": profile.branch if profile else None,
            "graduation_year": profile.graduation_year if profile else None,
        }
    }

# ── Jobs ──────────────────────────────────────────────
@router.get("/jobs", response_model=List[JobOut])
def get_jobs(
    job_type: Optional[str] = Query(None),
    company_type: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    skip: int = 0, limit: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Job).filter(Job.is_active == True)
    if job_type:
        query = query.filter(Job.job_type == job_type)
    if company_type:
        query = query.filter(Job.company_type == company_type)
    if search:
        query = query.filter(Job.title.ilike(f"%{search}%") | Job.company.ilike(f"%{search}%"))
    
    jobs = query.offset(skip).limit(limit).all()
    
    profile = current_user.profile
    user_skills = set(s.lower() for s in (profile.skills or [])) if profile else set()
    
    result = []
    for job in jobs:
        job_out = JobOut.model_validate(job)
        if user_skills and job.skills_required:
            required = set(s.lower() for s in job.skills_required)
            match = len(user_skills & required) / len(required) * 100 if required else 0
            job_out.match_score = round(match, 1)
        result.append(job_out)
    
    return sorted(result, key=lambda j: j.match_score or 0, reverse=True)

@router.post("/jobs/{job_id}/save")
def save_job(job_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    existing = db.query(JobApplication).filter(
        JobApplication.user_id == current_user.id,
        JobApplication.job_id == job_id
    ).first()
    if existing:
        return {"message": "Already saved"}
    
    app = JobApplication(user_id=current_user.id, job_id=job_id, status="saved")
    db.add(app)
    db.commit()
    return {"message": "Job saved"}

# ── Courses ───────────────────────────────────────────
@router.get("/courses")
def get_courses(
    category: Optional[str] = Query(None),
    is_free: Optional[bool] = Query(None),
    level: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    skip: int = 0, limit: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Course)
    if category:
        query = query.filter(Course.category == category)
    if is_free is not None:
        query = query.filter(Course.is_free == is_free)
    if level:
        query = query.filter(Course.level == level)
    if search:
        query = query.filter(Course.title.ilike(f"%{search}%"))
    
    return query.offset(skip).limit(limit).all()

# ── Coding Problems ───────────────────────────────────
@router.get("/coding/problems")
def get_problems(
    difficulty: Optional[str] = Query(None),
    topic: Optional[str] = Query(None),
    company: Optional[str] = Query(None),
    skip: int = 0, limit: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(CodingProblem)
    if difficulty:
        query = query.filter(CodingProblem.difficulty == difficulty)
    if topic:
        query = query.filter(CodingProblem.topic == topic)
    
    problems = query.offset(skip).limit(limit).all()
    return [{"id": p.id, "title": p.title, "difficulty": p.difficulty,
             "topic": p.topic, "company_tags": p.company_tags} for p in problems]

@router.get("/coding/problems/{problem_id}")
def get_problem(
    problem_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    problem = db.query(CodingProblem).filter(CodingProblem.id == problem_id).first()
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")
    return problem