import { useState } from 'react'
import api from '../utils/api'
import { SkillGap } from '../types'
import toast from 'react-hot-toast'
import { BarChart2, Loader2, Target, BookOpen, ArrowRight, CheckCircle, AlertTriangle } from 'lucide-react'

export default function SkillGapPage() {
  const [targetRole, setTargetRole] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<SkillGap | null>(null)

  const analyze = async () => {
    if (!targetRole) { toast.error('Enter a target role'); return }
    setLoading(true)
    try {
      const { data } = await api.post('/career/skill-gap', { target_role: targetRole })
      setResult(data)
    } catch { toast.error('Failed to analyze skill gap') }
    finally { setLoading(false) }
  }

  return (
    <div className="animate-slide-up">
      <h1 className="page-title">Skill Gap Analysis</h1>
      <p className="page-sub">See how your current skills match your dream role and get a personalised learning plan</p>

      <div className="card p-6 mb-6 max-w-xl">
        <div className="flex gap-3 items-end">
          <div className="flex-1">
            <label className="label">Target Role</label>
            <input value={targetRole} onChange={e => setTargetRole(e.target.value)}
              className="input" placeholder="Full Stack Developer, Data Scientist..." />
          </div>
          <button onClick={analyze} disabled={loading} className="btn-primary flex items-center gap-2">
            {loading ? <><Loader2 size={16} className="animate-spin" /> Analyzing...</> : <><BarChart2 size={16} /> Analyze</>}
          </button>
        </div>
      </div>

      {result && (
        <div className="space-y-5 max-w-2xl animate-slide-up">
          {/* Match score */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">{result.target_role}</h2>
                <p className="text-xs text-gray-400">Skill match analysis</p>
              </div>
              <div className="text-center">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center text-lg font-bold ${
                  result.match_percentage >= 70 ? 'bg-green-100 text-green-700' :
                  result.match_percentage >= 40 ? 'bg-amber-100 text-amber-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {result.match_percentage}%
                </div>
                <p className="text-xs text-gray-500 mt-1">match</p>
              </div>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2.5">
              <div className={`h-2.5 rounded-full transition-all ${
                result.match_percentage >= 70 ? 'bg-green-500' :
                result.match_percentage >= 40 ? 'bg-amber-500' : 'bg-red-500'
              }`} style={{ width: `${result.match_percentage}%` }} />
            </div>
          </div>

          {/* Skills comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle size={16} className="text-green-500" />
                <p className="font-semibold text-gray-800">Your Skills ({result.current_skills.length})</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {result.current_skills.map(s => <span key={s} className="badge-green">{s}</span>)}
              </div>
            </div>
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-3">
                <Target size={16} className="text-blue-500" />
                <p className="font-semibold text-gray-800">Required Skills ({result.required_skills.length})</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {result.required_skills.map(s => <span key={s} className="badge-blue">{s}</span>)}
              </div>
            </div>
          </div>

          {/* Missing skills */}
          {result.missing_skills.length > 0 && (
            <div className="card p-5 border-amber-200 bg-amber-50/30">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={16} className="text-amber-500" />
                <p className="font-semibold text-amber-800">Missing Skills — Prioritise These</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {result.missing_skills.map(s => <span key={s} className="badge-amber">{s}</span>)}
              </div>
            </div>
          )}

          {/* Priority skills & Learning path */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen size={16} className="text-primary-600" />
              <p className="font-semibold text-gray-800">Learning Path</p>
            </div>
            <div className="space-y-3">
              {result.learning_path.map((step, i) => (
                <div key={i} className="flex gap-3 p-3 rounded-lg bg-gray-50">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                    step.priority === 'high' ? 'bg-red-100 text-red-700' :
                    step.priority === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
                  }`}>
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm text-gray-900">{step.skill}</p>
                    <p className="text-xs text-gray-500 mb-1">{step.duration}</p>
                    <div className="flex flex-wrap gap-1">
                      {step.resources.map(r => (
                        <span key={r} className="text-xs bg-white px-2 py-0.5 rounded border border-gray-200 text-gray-600">{r}</span>
                      ))}
                    </div>
                  </div>
                  <span className={`text-xs font-medium self-start px-2 py-0.5 rounded ${
                    step.priority === 'high' ? 'bg-red-100 text-red-700' :
                    step.priority === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
                  }`}>
                    {step.priority}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
