// CareerPage.tsx
import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../utils/api'
import { CareerPath } from '../types'
import { Compass, Loader2, TrendingUp, DollarSign, Star } from 'lucide-react'

export default function CareerPage() {
  const [skills, setSkills] = useState('')
  const [interests, setInterests] = useState('')
  const [education, setEducation] = useState('B.Tech')
  const [level, setLevel] = useState('fresher')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<CareerPath[]>([])

  const analyze = async () => {
    if (!skills || !interests) { toast.error('Enter skills and interests'); return }
    setLoading(true)
    try {
      const { data } = await api.post('/career/recommend', {
        skills: skills.split(',').map(s => s.trim()),
        interests: interests.split(',').map(s => s.trim()),
        education, experience_level: level
      })
      setResults(data)
    } catch { toast.error('Failed to get recommendations') }
    finally { setLoading(false) }
  }

  return (
    <div>
      <h1 className="page-title">Career Recommendation Engine</h1>
      <p className="page-sub">Tell us your skills and interests — AI will suggest the best career paths for you</p>
      <div className="card p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="label">Your Skills <span className="text-gray-400">(comma separated)</span></label>
            <input value={skills} onChange={e => setSkills(e.target.value)} className="input" placeholder="Python, React, SQL, Machine Learning" />
          </div>
          <div>
            <label className="label">Interests <span className="text-gray-400">(comma separated)</span></label>
            <input value={interests} onChange={e => setInterests(e.target.value)} className="input" placeholder="AI/ML, Web Development, Data Analysis" />
          </div>
          <div>
            <label className="label">Education</label>
            <select value={education} onChange={e => setEducation(e.target.value)} className="input">
              <option>B.Tech</option><option>B.Sc</option><option>BCA</option><option>MCA</option><option>M.Tech</option><option>MBA</option>
            </select>
          </div>
          <div>
            <label className="label">Experience Level</label>
            <select value={level} onChange={e => setLevel(e.target.value)} className="input">
              <option value="fresher">Fresher</option>
              <option value="1yr">1 Year</option>
              <option value="2yr+">2+ Years</option>
            </select>
          </div>
        </div>
        <button onClick={analyze} disabled={loading} className="btn-primary flex items-center gap-2">
          {loading ? <><Loader2 size={16} className="animate-spin" /> Analyzing...</> : <><Compass size={16} /> Get Career Recommendations</>}
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {results.map((c, i) => (
          <div key={i} className="card p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <h3 className="font-semibold text-gray-900">{c.career_title}</h3>
              <span className={`badge-${c.match_percentage >= 80 ? 'green' : c.match_percentage >= 60 ? 'blue' : 'amber'}`}>
                {c.match_percentage.toFixed(0)}% match
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-3">{c.description}</p>
            <div className="flex gap-4 text-xs text-gray-500 mb-3">
              <span className="flex items-center gap-1"><DollarSign size={12} />{c.avg_salary}</span>
              <span className="flex items-center gap-1"><TrendingUp size={12} />{c.growth_outlook}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {c.key_skills.map(s => <span key={s} className="badge-blue">{s}</span>)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}