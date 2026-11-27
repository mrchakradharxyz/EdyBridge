import { useState } from 'react'
import api from '../utils/api'
import { Roadmap } from '../types'
import toast from 'react-hot-toast'
import { Map, Loader2, ChevronRight, ExternalLink } from 'lucide-react'

const CAREER_PATHS = ['Full Stack Developer','Data Scientist','AI/ML Engineer','DevOps Engineer',
  'Android Developer','iOS Developer','Cybersecurity Analyst','Cloud Architect',
  'Blockchain Developer','Product Manager']

export default function RoadmapPage() {
  const [path, setPath] = useState('')
  const [skills, setSkills] = useState('')
  const [loading, setLoading] = useState(false)
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null)

  const generate = async () => {
    if (!path) { toast.error('Select a career path'); return }
    setLoading(true)
    try {
      const { data } = await api.post('/career/roadmap', {
        career_path: path,
        current_skills: skills ? skills.split(',').map(s => s.trim()) : []
      })
      setRoadmap(data)
    } catch { toast.error('Failed to generate roadmap') }
    finally { setLoading(false) }
  }

  return (
    <div>
      <h1 className="page-title">AI Roadmap Generator</h1>
      <p className="page-sub">Get a step-by-step career roadmap with timelines, skills, projects, and resources</p>

      <div className="card p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="label">Target Career Path</label>
            <select value={path} onChange={e => setPath(e.target.value)} className="input">
              <option value="">Choose a career...</option>
              {CAREER_PATHS.map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Current Skills (optional)</label>
            <input value={skills} onChange={e => setSkills(e.target.value)} className="input" placeholder="HTML, CSS, Python..." />
          </div>
        </div>
        <button onClick={generate} disabled={loading} className="btn-primary flex items-center gap-2">
          {loading ? <><Loader2 size={16} className="animate-spin" />Generating roadmap...</> : <><Map size={16} />Generate Roadmap</>}
        </button>
      </div>

      {roadmap && (
        <div className="space-y-4 animate-slide-up">
          {/* Header */}
          <div className="card p-5">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{roadmap.career_path}</h2>
                <p className="text-sm text-gray-500">Total duration: <span className="font-medium text-primary-600">{roadmap.total_duration}</span></p>
              </div>
              {roadmap.salary_progression && (
                <div className="flex gap-3 text-sm">
                  <div className="text-center"><p className="text-xs text-gray-400">Entry</p><p className="font-semibold text-green-600">{roadmap.salary_progression.entry}</p></div>
                  <ChevronRight size={16} className="text-gray-300 self-center" />
                  <div className="text-center"><p className="text-xs text-gray-400">Mid</p><p className="font-semibold text-blue-600">{roadmap.salary_progression.mid}</p></div>
                  <ChevronRight size={16} className="text-gray-300 self-center" />
                  <div className="text-center"><p className="text-xs text-gray-400">Senior</p><p className="font-semibold text-purple-600">{roadmap.salary_progression.senior}</p></div>
                </div>
              )}
            </div>
          </div>

          {/* Phases */}
          <div className="space-y-3">
            {roadmap.phases.map((phase) => (
              <div key={phase.phase} className="card p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold shrink-0">
                    {phase.phase}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{phase.title}</p>
                    <p className="text-xs text-gray-400">{phase.duration}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                  <div>
                    <p className="text-xs font-medium text-gray-500 mb-1.5">Skills</p>
                    <div className="flex flex-wrap gap-1">{phase.skills.map(s => <span key={s} className="badge-blue">{s}</span>)}</div>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 mb-1.5">Projects</p>
                    <ul>{phase.projects.map((p, i) => <li key={i} className="text-gray-700 text-xs">▸ {p}</li>)}</ul>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-500 mb-1.5">Milestones</p>
                    <ul>{phase.milestones.map((m, i) => <li key={i} className="text-gray-700 text-xs">✓ {m}</li>)}</ul>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Resources */}
          <div className="card p-5">
            <p className="font-semibold text-gray-800 mb-3">Recommended Resources</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {roadmap.resources.map((r, i) => (
                <a key={i} href={r.url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 p-2.5 rounded-lg border border-gray-100 hover:border-primary-300 hover:bg-primary-50 transition-colors text-sm">
                  <span className={r.is_free ? 'badge-green' : 'badge-amber'}>{r.is_free ? 'Free' : 'Paid'}</span>
                  <span className="text-gray-700 flex-1 truncate">{r.name}</span>
                  <ExternalLink size={11} className="text-gray-400 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}