from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
import pdfplumber
import docx
import io
from ...core.database import get_db
from ...models.models import User, Resume
from ...schemas.schemas import ResumeAnalysisOut
from ...services.ai_service import analyze_resume
from ...deps.deps import get_current_user

router = APIRouter(prefix="/resume", tags=["Resume"])

def extract_text(file_bytes: bytes, filename: str) -> str:
    if filename.endswith(".pdf"):
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            return "\n".join(p.extract_text() or "" for p in pdf.pages)
    elif filename.endswith(".docx"):
        doc = docx.Document(io.BytesIO(file_bytes))
        return "\n".join(p.text for p in doc.paragraphs)
    raise HTTPException(status_code=400, detail="Only PDF and DOCX files supported")

@router.post("/analyze", response_model=ResumeAnalysisOut)
async def analyze_resume_endpoint(
    file: UploadFile = File(...),
    industry: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not file.filename.endswith((".pdf", ".docx")):
        raise HTTPException(status_code=400, detail="Only PDF and DOCX supported")
    
    content = await file.read()
    resume_text = extract_text(content, file.filename)
    
    if len(resume_text.strip()) < 100:
        raise HTTPException(status_code=400, detail="Could not extract text from resume")
    
    analysis = await analyze_resume(resume_text, industry)
    
    resume = Resume(
        user_id=current_user.id,
        filename=file.filename,
        ats_score=analysis.get("ats_score", 0),
        grammar_score=analysis.get("grammar_score", 0),
        formatting_score=analysis.get("formatting_score", 0),
        overall_score=analysis.get("overall_score", 0),
        missing_skills=analysis.get("missing_skills", []),
        suggestions=analysis.get("suggestions", []),
        industry=analysis.get("industry")
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return resume

@router.get("/history", response_model=list[ResumeAnalysisOut])
def get_resume_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Resume).filter(Resume.user_id == current_user.id)\
             .order_by(Resume.created_at.desc()).all()

@router.get("/{resume_id}", response_model=ResumeAnalysisOut)
def get_resume(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    resume = db.query(Resume).filter(
        Resume.id == resume_id, Resume.user_id == current_user.id
    ).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    return resume