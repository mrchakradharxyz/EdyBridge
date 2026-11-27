import google.generativeai as genai
import json
import re
from typing import List, Optional
from ..core.config import settings

import asyncio

genai.configure(api_key=settings.GEMINI_API_KEY)
model = genai.GenerativeModel("gemini-2.5-flash-lite")
generation_config = {
    "temperature": 0.2,
    "response_mime_type": "application/json"
}



def safe_generate(prompt: str):
    try:
        response = model.generate_content(prompt, generation_config=generation_config)
        return response.text
    except Exception as e:
        print("Gemini Error:", e)
        return None



# def _parse_json(text: str) -> dict:
#     """Extract JSON from Gemini response."""
#     text = re.sub(r"```json|```", "", text).strip()
#     return json.loads(text)

def _parse_json(text: str):
    text = re.sub(r"```json|```", "", text).strip()

    match = re.search(r'(\{.*\}|\[.*\])', text, re.DOTALL)
    if not match:
        raise ValueError("No JSON found")

    return json.loads(match.group(1))


async def generate_json(prompt: str):
    try:
        response = await asyncio.to_thread(
            model.generate_content,
            prompt,
            generation_config=generation_config
        )
        return _parse_json(response.text)

    except Exception as e:
        return {
            "message": "AI service unavailable",
            "code": 500,
            "error": str(e)
        }

async def analyze_resume(resume_text: str, industry: Optional[str] = None) -> dict:
    prompt = f"""
                You are an expert ATS resume analyzer. Analyze this resume and return ONLY valid JSON.

                Resume:
                {resume_text}

                Target Industry: {industry or 'General Technology'}

                Return JSON with this exact structure:
                {{
                "ats_score": <0-100 float>,
                "grammar_score": <0-100 float>,
                "formatting_score": <0-100 float>,
                "overall_score": <0-100 float>,
                "missing_skills": ["skill1", "skill2"],
                "suggestions": ["suggestion1", "suggestion2", "suggestion3"],
                "industry": "detected industry",
                "strengths": ["strength1", "strength2"],
                "detected_skills": ["skill1", "skill2"]
                }}
                """
    # try:
    #     response = model.generate_content(prompt)
    #     return _parse_json(response.text)
    # except Exception as e:
    #     # print(f"Error generating roadmap: {e}")
    #     return {
    #         "message": "AI service unavailable. Please try again later.",
    #         "code": 500,
    #         "error": str(e)
    #     }
    
    return await generate_json(prompt)

async def get_career_recommendations(skills: List[str], interests: List[str], 
                                      education: str, experience_level: str) -> List[dict] | dict:
    prompt = f"""
                You are a career counselor AI. Based on this student profile, suggest the top 5 career paths.

                Skills: {', '.join(skills)}
                Interests: {', '.join(interests)}
                Education: {education}
                Experience Level: {experience_level}

                Return ONLY valid JSON array:
                [
                {{
                    "career_title": "Full Stack Developer",
                    "match_percentage": 92.5,
                    "description": "Brief description",
                    "key_skills": ["React", "Node.js", "MongoDB"],
                    "avg_salary": "6-15 LPA",
                    "growth_outlook": "Excellent",
                    "roadmap_steps": ["Learn HTML/CSS", "Master JavaScript", "Learn React"]
                }}
                ]
                Return exactly 5 career paths.
                """
    # response = model.generate_content(prompt)
    # return _parse_json(response.text)
    # try:
    #     response = model.generate_content(prompt)
    #     return _parse_json(response.text)
    # except Exception as e:
    #     # print(f"Error generating roadmap: {e}")
    #     return {
    #         "message": "AI service unavailable. Please try again later.",
    #         "code": 500,
    #         "error": str(e)
    #     }
    return await generate_json(prompt=prompt)

async def analyze_skill_gap(target_role: str, current_skills: List[str]) -> dict:
    prompt = f"""
            You are a technical skill gap analyzer. Analyze the gap between current skills and requirements.

            Target Role: {target_role}
            Current Skills: {', '.join(current_skills)}

            Return ONLY valid JSON:
            {{
            "required_skills": ["skill1", "skill2", ...],
            "missing_skills": ["missing1", "missing2", ...],
            "match_percentage": <0-100 float>,
            "priority_skills": ["most important missing skills - top 5"],
            "learning_path": [
                {{"skill": "Python", "duration": "4 weeks", "resources": ["resource1"], "priority": "high"}}
            ]
            }}
            """
    # try:
    #     response = model.generate_content(prompt)
    #     return _parse_json(response.text)
    # except Exception as e:
    #     # print(f"Error generating roadmap: {e}")
    #     return {
    #         "message": "AI service unavailable. Please try again later.",
    #         "code": 500,
    #         "error": str(e)
    #     }
    
    return await generate_json(prompt=prompt)
    


async def generate_roadmap(career_path: str, current_skills: List[str]) -> dict:
    prompt = f"""
            Generate a detailed career roadmap for becoming a {career_path}.
            Current skills: {', '.join(current_skills) if current_skills else 'beginner'}

            Return ONLY valid JSON:
            {{
            "career_path": "{career_path}",
            "total_duration": "12-18 months",
            "phases": [
                {{
                "phase": 1,
                "title": "Foundation",
                "duration": "2 months",
                "skills": ["HTML", "CSS", "JavaScript"],
                "projects": ["Build a portfolio website"],
                "milestones": ["Complete 3 projects", "Get GitHub profile active"]
                }}
            ],
            "resources": [
                {{"type": "course", "name": "The Odin Project", "url": "https://theodinproject.com", "is_free": true}}
            ],
            "salary_progression": {{"entry": "4-6 LPA", "mid": "8-15 LPA", "senior": "20-40 LPA"}}
            }}
            Include 4-5 phases covering foundation to advanced/job-ready.
            """
    # try:
    #     response = model.generate_content(prompt)
    #     return _parse_json(response.text)
    # except Exception as e:
    #     # print(f"Error generating roadmap: {e}")
    #     return {
    #         "message": "AI service unavailable. Please try again later.",
    #         "code": 500,
    #         "error": str(e)
    #     }
    
    return await generate_json(prompt=prompt)
    

async def generate_interview_question(session_type: str, role: str, 
                                       previous_questions: List[str]) -> dict:
    asked = "\n".join(previous_questions[-5:]) if previous_questions else "None"
    prompt = f"""
            You are an interviewer for a {role} position. Generate the next interview question.
            Session type: {session_type} (hr/technical/behavioral)
            Already asked: {asked}

            Return ONLY valid JSON:
            {{
            "question": "Your interview question here",
            "category": "technical/hr/behavioral",
            "difficulty": "easy/medium/hard",
            "hint": "Optional hint for the candidate",
            "expected_keywords": ["keyword1", "keyword2"]
            }}
            """
    # try:
    #     response = model.generate_content(prompt)
    #     return _parse_json(response.text)
    # except Exception as e:
    #     # print(f"Error generating roadmap: {e}")
    #     return {
    #         "message": "AI service unavailable. Please try again later.",
    #         "code": 500,
    #         "error": str(e)
    #     }
    
    return await generate_json(prompt=prompt)

async def evaluate_interview_answer(question: str, answer: str, role: str) -> dict:
    prompt = f"""
            Evaluate this interview answer for a {role} position.

            Question: {question}
            Answer: {answer}

            Return ONLY valid JSON:
            {{
            "score": <0-10 float>,
            "strengths": ["what was good"],
            "improvements": ["what could be better"],
            "sample_answer": "A model answer for this question",
            "keywords_used": ["keywords mentioned"],
            "keywords_missed": ["important keywords not mentioned"]
            }}
            """
    # try:
    #     response = model.generate_content(prompt)
    #     return _parse_json(response.text)
    # except Exception as e:
    #     # print(f"Error generating roadmap: {e}")
    #     return {
    #         "message": "AI service unavailable. Please try again later.",
    #         "code": 500,
    #         "error": str(e)
    #     }
    
    return await generate_json(prompt=prompt)

async def chat_with_mentor(message: str, history: list, context: str = "general") -> dict:
    context_prompts = {
        "career": "You are an expert career counselor helping students choose career paths.",
        "interview": "You are an interview coach helping students prepare for job interviews.",
        "coding": "You are a programming tutor helping students learn to code.",
        "general": "You are EduBot, a helpful AI mentor for college students focusing on career guidance."
    }
    system = context_prompts.get(context, context_prompts["general"])
    
    chat_history = []
    for msg in history[-10:]:
        chat_history.append({"role": msg["role"], "parts": [msg["content"]]})
    
    chat = model.start_chat(history=chat_history)
    full_message = f"{system}\n\nStudent: {message}"
    # response = chat.send_message(full_message)
    # return response.text
    try:
        response = await asyncio.to_thread(
            chat.send_message,
            full_message
        )
        return _parse_json(response.text)
    except Exception as e:
        # print(f"Error generating roadmap: {e}")
        return {
            "message": "AI service unavailable. Please try again later.",
            "code": 500,
            "error": str(e)
        }
    
    
    
async def predict_placement(profile: dict) -> dict:
    prompt = f"""
            Predict placement chances for this student profile.

            Profile:
            - CGPA: {profile.get('cgpa', 'N/A')}
            - Skills: {', '.join(profile.get('skills', []))}
            - Projects: {profile.get('projects_count', 0)}
            - Internships: {profile.get('internships_count', 0)}
            - Branch: {profile.get('branch', 'CSE')}
            - Certifications: {profile.get('certifications', 0)}
            - GitHub contributions: {profile.get('github_active', False)}
            - Resume score: {profile.get('resume_score', 'N/A')}

            Return ONLY valid JSON:
            {{
            "placement_probability": <0-100 float>,
            "expected_package_lpa": <float>,
            "confidence": "high/medium/low",
            "weak_areas": ["area1", "area2"],
            "improvement_plan": ["action1", "action2", "action3"],
            "predicted_companies": ["Company tier/names"],
            "tips": ["tip1", "tip2", "tip3"]
            }}
            """
    # try:
    #     response = model.generate_content(prompt)
    #     return _parse_json(response.text)
    # except Exception as e:
    #     # print(f"Error generating roadmap: {e}")
    #     return {
    #         "message": "AI service unavailable. Please try again later.",
    #         "code": 500,
    #         "error": str(e)
    #     }
    return await generate_json(prompt=prompt)

async def review_code(problem_title: str, code: str, language: str) -> dict:
    prompt = f"""
            Review this {language} solution for: {problem_title}

            Code:
            {code}

            Return ONLY valid JSON:
            {{
            "is_correct": true/false,
            "time_complexity": "O(n)",
            "space_complexity": "O(1)",
            "suggestions": ["suggestion1", "suggestion2"],
            "optimized_approach": "Brief description of better approach if any",
            "code_quality_score": <0-10 float>,
            "issues": ["issue1"]
            }}
            """
    # try:
    #     response = model.generate_content(prompt)
    #     return _parse_json(response.text)
    # except Exception as e:
    #     # print(f"Error generating roadmap: {e}")
    #     return {
    #         "message": "AI service unavailable. Please try again later.",
    #         "code": 500,
    #         "error": str(e)
    #     }
    
    return await generate_json(prompt=prompt)

async def build_resume(profile: dict) -> dict:
    prompt = f"""
            Generate an ATS-friendly resume in structured JSON format for:

            Name: {profile.get('name')}
            Email: {profile.get('email')}
            College: {profile.get('college')}
            Degree: {profile.get('degree')} in {profile.get('branch')}
            CGPA: {profile.get('cgpa')}
            Skills: {', '.join(profile.get('skills', []))}
            Interests: {', '.join(profile.get('interests', []))}
            Target Role: {profile.get('target_role')}
            GitHub: {profile.get('github_url', '')}
            LinkedIn: {profile.get('linkedin_url', '')}

            Return ONLY valid JSON:
            {{
            "summary": "Professional summary 2-3 lines",
            "objective": "Career objective",
            "education": [{{"degree": "", "institution": "", "year": "", "cgpa": ""}}],
            "skills": {{"technical": [], "soft": [], "tools": []}},
            "projects": [
                {{"name": "", "description": "", "technologies": [], "github": "", "highlights": []}}
            ],
            "certifications": [],
            "achievements": [],
            "extra_curricular": []
            }}
            Generate realistic projects and achievements based on their skills.
            """
    # try:
    #     response = model.generate_content(prompt)
    #     return _parse_json(response.text)
    # except Exception as e:
    #     # print(f"Error generating roadmap: {e}")
    #     return {
    #         "message": "AI service unavailable. Please try again later.",
    #         "code": 500,
    #         "error": str(e)
    #     }
    return await generate_json(prompt=prompt)