from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ...core.database import get_db
from ...models.models import User, StudentProfile, CareerRoadmap, SkillAssessment
from ...schemas.schemas import (CareerRequest, CareerPathOut, SkillGapRequest,
                                  SkillGapOut, RoadmapRequest, RoadmapOut)
from ...services.ai_service import get_career_recommendations, analyze_skill_gap, generate_roadmap
from ...deps.deps import get_current_user

router = APIRouter(prefix="/career", tags=["Career"])

@router.post("/recommend", response_model=List[CareerPathOut])
async def recommend_careers(
    req: CareerRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    results = await get_career_recommendations(
        req.skills, req.interests, req.education or "", req.experience_level or "fresher"
    )
    return results

@router.post("/skill-gap", response_model=SkillGapOut)
async def skill_gap_analysis(
    req: SkillGapRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    result = await analyze_skill_gap(req.target_role, req.current_skills)
    
    assessment = SkillAssessment(
        user_id=current_user.id,
        target_role=req.target_role,
        current_skills=req.current_skills,
        required_skills=result.get("required_skills", []),
        missing_skills=result.get("missing_skills", []),
        match_percentage=result.get("match_percentage", 0),
        learning_path=result.get("learning_path", [])
    )
    db.add(assessment)
    db.commit()
    
    return SkillGapOut(
        target_role=req.target_role,
        required_skills=result.get("required_skills", []),
        current_skills=req.current_skills,
        missing_skills=result.get("missing_skills", []),
        match_percentage=result.get("match_percentage", 0),
        priority_skills=result.get("priority_skills", []),
        learning_path=result.get("learning_path", [])
    )

@router.post("/roadmap", response_model=RoadmapOut)
async def generate_career_roadmap(
    req: RoadmapRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    roadmap_data = await generate_roadmap(req.career_path, req.current_skills or [])
    
    roadmap = CareerRoadmap(
        user_id=current_user.id,
        career_path=req.career_path,
        roadmap_data=roadmap_data
    )
    db.add(roadmap)
    db.commit()
    
    return RoadmapOut(
        career_path=roadmap_data.get("career_path", req.career_path),
        total_duration=roadmap_data.get("total_duration", "12 months"),
        phases=roadmap_data.get("phases", []),
        resources=roadmap_data.get("resources", [])
    )

@router.get("/roadmaps", response_model=List[dict])
def get_my_roadmaps(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    roadmaps = db.query(CareerRoadmap).filter(
        CareerRoadmap.user_id == current_user.id
    ).order_by(CareerRoadmap.created_at.desc()).all()
    return [{"id": r.id, "career_path": r.career_path, 
             "created_at": str(r.created_at), "is_pinned": r.is_pinned} for r in roadmaps]

@router.get("/roadmap/{roadmap_id}")
def get_roadmap(
    roadmap_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    roadmap = db.query(CareerRoadmap).filter(
        CareerRoadmap.id == roadmap_id, CareerRoadmap.user_id == current_user.id
    ).first()
    if not roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found")
    return roadmap.roadmap_data