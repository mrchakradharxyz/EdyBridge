export interface User {
  id: number
  email: string
  full_name: string
  role: 'student' | 'admin'
  avatar_url?: string
  created_at: string
}

export interface StudentProfile {
  user_id: number
  college?: string
  degree?: string
  branch?: string
  graduation_year?: number
  cgpa?: number
  skills: string[]
  interests: string[]
  target_role?: string
  experience_level?: string
  linkedin_url?: string
  github_url?: string
  placement_score?: number
}

export interface ResumeAnalysis {
  id: number
  filename: string
  ats_score: number
  grammar_score: number
  formatting_score: number
  overall_score: number
  missing_skills: string[]
  suggestions: string[]
  industry?: string
  created_at: string
}

export interface CareerPath {
  career_title: string
  match_percentage: number
  description: string
  key_skills: string[]
  avg_salary: string
  growth_outlook: string
  roadmap_steps: string[]
}

export interface SkillGap {
  target_role: string
  required_skills: string[]
  current_skills: string[]
  missing_skills: string[]
  match_percentage: number
  priority_skills: string[]
  learning_path: LearningStep[]
}

export interface LearningStep {
  skill: string
  duration: string
  resources: string[]
  priority: 'high' | 'medium' | 'low'
}

export interface Job {
  id: number
  title: string
  company: string
  location?: string
  job_type?: string
  experience_required?: string
  skills_required: string[]
  description?: string
  salary_range?: string
  apply_url?: string
  company_type?: string
  posted_at: string
  match_score?: number
}

export interface RoadmapPhase {
  phase: number
  title: string
  duration: string
  skills: string[]
  projects: string[]
  milestones: string[]
}

export interface Roadmap {
  career_path: string
  total_duration: string
  phases: RoadmapPhase[]
  resources: { type: string; name: string; url: string; is_free: boolean }[]
  salary_progression: { entry: string; mid: string; senior: string }
}

export interface PlacementPrediction {
  placement_probability: number
  expected_package_lpa: number
  confidence: string
  weak_areas: string[]
  improvement_plan: string[]
  predicted_companies: string[]
  tips: string[]
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface CodingProblem {
  id: number
  title: string
  difficulty: 'easy' | 'medium' | 'hard'
  topic: string
  company_tags: string[]
  description: string
  examples: { input: string; output: string; explanation?: string }[]
  constraints?: string
  starter_code: Record<string, string>
}

export interface Course {
  id: number
  title: string
  provider: string
  url: string
  skills_covered: string[]
  level?: string
  duration?: string
  is_free: boolean
  rating?: number
  category?: string
}

export interface Dashboard {
  user: { name: string; email: string }
  profile_complete: boolean
  resume_score?: number
  skills_count: number
  target_role?: string
  roadmaps_count: number
  skill_assessments_count: number
  interview_sessions_count: number
  quick_stats: { cgpa?: number; branch?: string; graduation_year?: number }
}