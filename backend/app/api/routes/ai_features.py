from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ...core.database import get_db
from ...models.models import User, InterviewSession, PlacementPrediction
from ...schemas.schemas import (ChatRequest, InterviewStartRequest, InterviewAnswerRequest,
                                  InterviewFeedbackOut, PlacementPredictionOut, CodeSubmission, CodeReviewOut)
from ...services.ai_service import (chat_with_mentor, generate_interview_question,
                                      evaluate_interview_answer, predict_placement, review_code)
from ...deps.deps import get_current_user

router = APIRouter(prefix="/ai", tags=["AI Features"])

# AI Mentor Chat 
@router.post("chat")
async def chat(
    req: ChatRequest,
    current_user: User = Depends(get_current_user)
):
    history = [{"role": m.role, "content": m.content} for m in (req.history or [])]
    response = await chat_with_mentor(req.message, history, req.context or "general")
    return {"response": response, "role": "assistant"}

# Interview Prep 
@router.post("/interview/start")
async def start_interview(
    req: InterviewStartRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = InterviewSession(
        user_id=current_user.id,
        session_type=req.session_type,
        role=req.role,
        questions_asked=[],
        answers_given=[],
        ai_feedback=[]
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    
    first_q = await generate_interview_question(req.session_type, req.role or "Software Engineer", [])
    
    session.questions_asked = [first_q["question"]]
    db.commit()
    
    return {"session_id": session.id, "question": first_q, "question_number": 1}

@router.post("/interview/answer", response_model=InterviewFeedbackOut)
async def submit_answer(
    req: InterviewAnswerRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = db.query(InterviewSession).filter(
        InterviewSession.id == req.session_id,
        InterviewSession.user_id == current_user.id
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    feedback = await evaluate_interview_answer(req.question, req.answer, session.role or "")
    
    answers = list(session.answers_given)
    answers.append({"question": req.question, "answer": req.answer})
    session.answers_given = answers
    
    feedbacks = list(session.ai_feedback)
    feedbacks.append(feedback)
    session.ai_feedback = feedbacks
    db.commit()
    
    next_q = await generate_interview_question(
        session.session_type, session.role or "Software Engineer", 
        list(session.questions_asked)
    )
    questions = list(session.questions_asked)
    questions.append(next_q["question"])
    session.questions_asked = questions
    db.commit()
    
    return InterviewFeedbackOut(
        score=feedback.get("score", 5),
        strengths=feedback.get("strengths", []),
        improvements=feedback.get("improvements", []),
        sample_answer=feedback.get("sample_answer", "")
    )

@router.get("/interview/sessions")
def get_interview_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    sessions = db.query(InterviewSession).filter(
        InterviewSession.user_id == current_user.id
    ).order_by(InterviewSession.created_at.desc()).limit(10).all()
    return [{"id": s.id, "type": s.session_type, "role": s.role,
             "questions_count": len(s.questions_asked),
             "created_at": str(s.created_at)} for s in sessions]

# ── Placement Predictor ───────────────────────────────
@router.post("/placement-predict", response_model=PlacementPredictionOut)
async def placement_predict(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    profile = current_user.profile
    if not profile:
        raise HTTPException(status_code=400, detail="Please complete your profile first")
    
    profile_data = {
        "cgpa": profile.cgpa,
        "skills": profile.skills or [],
        "branch": profile.branch,
        "projects_count": 3,
        "internships_count": 1,
        "certifications": 2,
        "github_active": bool(profile.github_url),
        "resume_score": 75
    }
    
    result = await predict_placement(profile_data)
    
    prediction = PlacementPrediction(
        user_id=current_user.id,
        placement_probability=result.get("placement_probability", 0),
        expected_package_lpa=result.get("expected_package_lpa", 0),
        weak_areas=result.get("weak_areas", []),
        improvement_plan=result.get("improvement_plan", []),
        predicted_companies=result.get("predicted_companies", [])
    )
    db.add(prediction)
    db.commit()
    
    return PlacementPredictionOut(**result)

# ── AI Code Review ────────────────────────────────────
@router.post("/code-review", response_model=CodeReviewOut)
async def code_review(
    req: CodeSubmission,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from ...models.models import CodingProblem
    problem = db.query(CodingProblem).filter(CodingProblem.id == req.problem_id).first()
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")
    
    result = await review_code(problem.title, req.code, req.language)
    return CodeReviewOut(**result)

# ── AI Resume Builder ─────────────────────────────────
@router.post("/build-resume")
async def build_resume(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from ...services.ai_service import build_resume as ai_build_resume
    profile = current_user.profile
    
    profile_data = {
        "name": current_user.full_name,
        "email": current_user.email,
        "college": profile.college if profile else "",
        "degree": profile.degree if profile else "",
        "branch": profile.branch if profile else "",
        "cgpa": profile.cgpa if profile else "",
        "skills": profile.skills if profile else [],
        "interests": profile.interests if profile else [],
        "target_role": profile.target_role if profile else "",
        "github_url": profile.github_url if profile else "",
        "linkedin_url": profile.linkedin_url if profile else ""
    }
    
    resume_data = await ai_build_resume(profile_data)
    return {"resume": resume_data, "user": {"name": current_user.full_name, "email": current_user.email}}