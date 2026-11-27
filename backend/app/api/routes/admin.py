from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ...core.database import get_db
from ...models.models import User, Job, Course, CodingProblem, Resume
from ...schemas.schemas import JobOut
from ...deps.deps import require_admin

router = APIRouter(prefix="/admin", tags=["Admin"])

@router.get("/stats")
def get_stats(db: Session = Depends(get_db), _=Depends(require_admin)):
    return {
        "total_students": db.query(User).filter(User.role == "student").count(),
        "total_jobs": db.query(Job).count(),
        "total_courses": db.query(Course).count(),
        "total_resumes_analyzed": db.query(Resume).count(),
        "active_jobs": db.query(Job).filter(Job.is_active == True).count(),
    }

@router.get("/students")
def list_students(
    skip: int = 0, limit: int = 50,
    db: Session = Depends(get_db),
    _=Depends(require_admin)
):
    students = db.query(User).filter(User.role == "student")\
                 .offset(skip).limit(limit).all()
    return [{"id": s.id, "name": s.full_name, "email": s.email,
             "created_at": str(s.created_at), "is_active": s.is_active} for s in students]

@router.post("/jobs", status_code=201)
def create_job(job_data: dict, db: Session = Depends(get_db), _=Depends(require_admin)):
    job = Job(**job_data)
    db.add(job)
    db.commit()
    db.refresh(job)
    return job

@router.delete("/jobs/{job_id}")
def delete_job(job_id: int, db: Session = Depends(get_db), _=Depends(require_admin)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    db.delete(job)
    db.commit()
    return {"message": "Deleted"}

@router.post("/courses", status_code=201)
def create_course(course_data: dict, db: Session = Depends(get_db), _=Depends(require_admin)):
    course = Course(**course_data)
    db.add(course)
    db.commit()
    db.refresh(course)
    return course

@router.post("/problems", status_code=201)
def create_problem(problem_data: dict, db: Session = Depends(get_db), _=Depends(require_admin)):
    problem = CodingProblem(**problem_data)
    db.add(problem)
    db.commit()
    db.refresh(problem)
    return problem

@router.patch("/students/{user_id}/toggle")
def toggle_student(user_id: int, db: Session = Depends(get_db), _=Depends(require_admin)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = not user.is_active
    db.commit()
    return {"is_active": user.is_active}