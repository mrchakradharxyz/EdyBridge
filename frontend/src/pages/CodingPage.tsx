// CodingPage.tsx
import { useEffect, useState } from 'react'
import api from '../utils/api'
import { CodingProblem } from '../types'
import Editor from '@monaco-editor/react'
import toast from 'react-hot-toast'
import { Code2, Loader2, Play } from 'lucide-react'

export default function CodingPage() {
  const [problems, setProblems] = useState<any[]>([])
  const [selected, setSelected] = useState<CodingProblem | null>(null)
  const [code, setCode] = useState('')
  const [lang, setLang] = useState('python')
  const [loading, setLoading] = useState(false)
  const [review, setReview] = useState<any>(null)
  const [difficulty, setDifficulty] = useState('')

  useEffect(() => {
    api.get('/student/coding/problems', { params: { difficulty: difficulty || undefined } })
      .then(r => setProblems(r.data)).catch(console.error)
  }, [difficulty])

  const loadProblem = async (id: number) => {
    const { data } = await api.get(`/student/coding/problems/${id}`)
    setSelected(data)
    setCode(data.starter_code?.[lang] || `# Write your ${lang} solution here\n`)
    setReview(null)
  }

  const submitCode = async () => {
    if (!selected || !code) return
    setLoading(true)
    try {
      const { data } = await api.post('/ai/code-review', { problem_id: selected.id, language: lang, code })
      setReview(data)
      toast.success('Code reviewed!')
    } catch { toast.error('Review failed') }
    finally { setLoading(false) }
  }

  return (
    <div>
      <h1 className="page-title">Coding Practice</h1>
      <p className="page-sub">DSA problems with Monaco editor and AI code review</p>
      <div className="flex gap-2 mb-4">
        {['', 'easy', 'medium', 'hard'].map(d => (
          <button key={d} onClick={() => setDifficulty(d)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${difficulty === d ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {d || 'All'}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-4 h-[600px]">
        {/* Problem list */}
        <div className="overflow-y-auto space-y-2">
          {problems.map(p => (
            <button key={p.id} onClick={() => loadProblem(p.id)}
              className={`w-full text-left p-3 rounded-lg border text-sm transition-colors ${selected?.id === p.id ? 'border-primary-400 bg-primary-50' : 'border-gray-200 hover:border-gray-300 bg-white'}`}>
              <p className="font-medium text-gray-800 truncate">{p.title}</p>
              <div className="flex gap-1.5 mt-1">
                <span className={`badge-${p.difficulty === 'easy' ? 'green' : p.difficulty === 'medium' ? 'amber' : 'red'}`}>{p.difficulty}</span>
                <span className="badge-blue">{p.topic}</span>
              </div>
            </button>
          ))}
          {problems.length === 0 && <p className="text-gray-400 text-sm text-center py-8">No problems yet. Add some via Admin panel.</p>}
        </div>

        {/* Editor + details */}
        <div className="col-span-2 flex flex-col gap-3">
          {selected ? (
            <>
              <div className="card p-4">
                <p className="font-semibold text-gray-900 mb-1">{selected.title}</p>
                <p className="text-sm text-gray-700">{selected.description}</p>
              </div>
              <div className="flex gap-2 items-center">
                <select value={lang} onChange={e => { setLang(e.target.value); setCode(selected.starter_code?.[e.target.value] || '') }} className="input w-32">
                  <option value="python">Python</option>
                  <option value="javascript">JavaScript</option>
                  <option value="java">Java</option>
                  <option value="cpp">C++</option>
                </select>
                <button onClick={submitCode} disabled={loading} className="btn-primary flex items-center gap-2">
                  {loading ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />} Run & Review
                </button>
              </div>
              <div className="flex-1 rounded-xl overflow-hidden border border-gray-200">
                <Editor height="280px" language={lang} value={code} onChange={v => setCode(v || '')}
                  theme="vs-dark" options={{ fontSize: 13, minimap: { enabled: false }, scrollBeyondLastLine: false }} />
              </div>
              {review && (
                <div className="card p-4 text-sm animate-slide-up">
                  <div className="flex gap-3 mb-2">
                    <span className={review.is_correct ? 'badge-green' : 'badge-red'}>{review.is_correct ? '✓ Correct' : '✗ Incorrect'}</span>
                    <span className="badge-blue">Time: {review.time_complexity}</span>
                    <span className="badge-purple">Space: {review.space_complexity}</span>
                    <span className="badge-amber">Quality: {review.code_quality_score}/10</span>
                  </div>
                  {review.suggestions?.map((s: string, i: number) => <p key={i} className="text-gray-700">• {s}</p>)}
                </div>
              )}
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              <div className="text-center"><Code2 size={40} className="mx-auto mb-2 opacity-30" /><p>Select a problem to start</p></div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}