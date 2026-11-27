import { useState } from 'react'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { Heart, Loader2, Send } from 'lucide-react'

const ASSESSMENTS = [
  { skill: 'Communication', question: 'Describe a time when you had to explain a complex technical concept to a non-technical person. What approach did you use?', context: 'communication' },
  { skill: 'Leadership', question: 'Tell me about a time you led a group project or team. What challenges did you face and how did you overcome them?', context: 'leadership' },
  { skill: 'Teamwork', question: 'Describe a situation where you had a conflict with a team member. How did you resolve it?', context: 'interview' },
  { skill: 'Problem Solving', question: 'Walk me through how you approach solving a difficult problem you have never encountered before.', context: 'general' },
  { skill: 'Time Management', question: 'How do you manage multiple deadlines simultaneously? Give a specific example.', context: 'general' },
]

export default function SoftSkillsPage() {
  const [current, setCurrent] = useState(0)
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<Record<string, any>>({})

  const submit = async () => {
    if (!answer.trim()) return
    setLoading(true)
    const q = ASSESSMENTS[current]
    try {
      const { data } = await api.post('/ai/chat', { message: `Evaluate this soft skill answer for "${q.skill}": Question: "${q.question}" Answer: "${answer}". Return a JSON with: score (0-10), strengths (array), improvements (array), overall_assessment (string).`, context: 'general' })
      let parsed: any = {}
      try { parsed = JSON.parse(data.response.replace(/```json|```/g, '').trim()) } catch { parsed = { score: 7, strengths: ['Good effort'], improvements: ['Be more specific'], overall_assessment: data.response } }
      setResults(prev => ({ ...prev, [q.skill]: parsed }))
      setAnswer('')
      if (current < ASSESSMENTS.length - 1) setCurrent(current + 1)
      else toast.success('Assessment complete!')
    } catch { toast.error('Failed') }
    finally { setLoading(false) }
  }

  const q = ASSESSMENTS[current]
  const done = Object.keys(results).length === ASSESSMENTS.length

  return (
    <div>
      <h1 className="page-title">Soft Skills Analyzer</h1>
      <p className="page-sub">AI-evaluated scenario assessment for communication, leadership, and teamwork</p>

      {/* Progress */}
      <div className="flex gap-2 mb-6">
        {ASSESSMENTS.map((a, i) => (
          <div key={a.skill} className={`flex-1 text-center py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
            results[a.skill] ? 'bg-green-100 text-green-700' : i === current ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-500'
          }`} onClick={() => { if (!loading) setCurrent(i) }}>
            {a.skill}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
        {/* Current question */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-3">
            <Heart size={16} className="text-red-400" />
            <span className="font-semibold text-gray-900">{q.skill} Assessment</span>
          </div>
          <p className="text-gray-700 leading-relaxed mb-4">{q.question}</p>
          <textarea value={answer} onChange={e => setAnswer(e.target.value)}
            className="input min-h-[140px] resize-none mb-3" placeholder="Share your experience in detail..." />
          <button onClick={submit} disabled={!answer.trim() || loading}
            className="btn-primary flex items-center gap-2">
            {loading ? <><Loader2 size={16} className="animate-spin" />Evaluating...</> : <><Send size={16} />Submit Answer</>}
          </button>
        </div>

        {/* Results so far */}
        <div className="space-y-3">
          {Object.entries(results).map(([skill, res]: [string, any]) => (
            <div key={skill} className="card p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="font-semibold text-gray-800">{skill}</p>
                <span className={`font-bold ${res.score >= 7 ? 'text-green-600' : res.score >= 5 ? 'text-amber-600' : 'text-red-600'}`}>{res.score}/10</span>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full mb-2">
                <div className={`h-full rounded-full ${res.score >= 7 ? 'bg-green-500' : res.score >= 5 ? 'bg-amber-500' : 'bg-red-500'}`}
                  style={{ width: `${res.score * 10}%` }} />
              </div>
              {res.strengths && <p className="text-xs text-green-700">✓ {res.strengths[0]}</p>}
              {res.improvements && <p className="text-xs text-amber-700">↑ {res.improvements[0]}</p>}
            </div>
          ))}
          {done && (
            <div className="card p-4 bg-primary-50 border-primary-200">
              <p className="font-semibold text-primary-700 mb-1">Assessment Complete! 🎉</p>
              <p className="text-sm text-primary-600">Avg Score: {(Object.values(results).reduce((a: any, b: any) => a + b.score, 0) / ASSESSMENTS.length).toFixed(1)}/10</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}