import { useState } from 'react'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { Mic, Loader2, CheckCircle, MessageSquare, Send } from 'lucide-react'

interface Question { question: string; category: string; difficulty: string; hint?: string }
interface Feedback { score: number; strengths: string[]; improvements: string[]; sample_answer: string }

export default function InterviewPage() {
  const [sessionId, setSessionId] = useState<number | null>(null)
  const [currentQ, setCurrentQ] = useState<Question | null>(null)
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [loading, setLoading] = useState(false)
  const [type, setType] = useState('technical')
  const [role, setRole] = useState('Software Engineer')
  const [scores, setScores] = useState<number[]>([])

  const startSession = async () => {
    setLoading(true)
    try {
      const { data } = await api.post('/ai/interview/start', { session_type: type, role })
      setSessionId(data.session_id)
      setCurrentQ(data.question)
      setFeedback(null); setScores([])
    } catch { toast.error('Failed to start session') }
    finally { setLoading(false) }
  }

  const submitAnswer = async () => {
    if (!answer.trim() || !sessionId || !currentQ) return
    setLoading(true)
    try {
      const { data } = await api.post('/ai/interview/answer', {
        session_id: sessionId, question: currentQ.question, answer
      })
      setFeedback(data)
      setScores(prev => [...prev, data.score])
      setAnswer('')
    } catch { toast.error('Submission failed') }
    finally { setLoading(false) }
  }

  const nextQuestion = async () => {
    setLoading(true)
    setFeedback(null)
    try {
      const { data } = await api.post('/ai/interview/start', { session_type: type, role })
      setCurrentQ(data.question)
    } catch { toast.error('Failed') }
    finally { setLoading(false) }
  }

  const avgScore = scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : null

  return (
    <div>
      <h1 className="page-title">Interview Preparation</h1>
      <p className="page-sub">Practice HR, technical, and behavioral interviews with AI feedback</p>

      {!sessionId ? (
        <div className="card p-8 max-w-lg">
          <div className="space-y-4">
            <div>
              <label className="label">Interview Type</label>
              <select value={type} onChange={e => setType(e.target.value)} className="input">
                <option value="technical">Technical Interview</option>
                <option value="hr">HR Interview</option>
                <option value="behavioral">Behavioral Interview</option>
              </select>
            </div>
            <div>
              <label className="label">Target Role</label>
              <input value={role} onChange={e => setRole(e.target.value)} className="input" placeholder="Software Engineer" />
            </div>
            <button onClick={startSession} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Mic size={16} />}
              Start Mock Interview
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 max-w-2xl">
          {/* Stats */}
          <div className="flex gap-3">
            <div className="card px-4 py-2 text-sm"><span className="text-gray-500">Questions: </span><span className="font-semibold">{scores.length}</span></div>
            {avgScore && <div className="card px-4 py-2 text-sm"><span className="text-gray-500">Avg Score: </span><span className="font-semibold text-primary-600">{avgScore}/10</span></div>}
            <span className="badge-blue self-center">{type} · {role}</span>
          </div>

          {/* Question */}
          {currentQ && (
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-3">
                <MessageSquare size={16} className="text-primary-600" />
                <span className="badge-blue">{currentQ.category}</span>
                <span className="badge-amber">{currentQ.difficulty}</span>
              </div>
              <p className="text-gray-900 font-medium leading-relaxed">{currentQ.question}</p>
              {currentQ.hint && <p className="text-xs text-gray-400 mt-2 italic">💡 {currentQ.hint}</p>}
            </div>
          )}

          {/* Answer input */}
          {!feedback && (
            <div>
              <textarea value={answer} onChange={e => setAnswer(e.target.value)}
                className="input min-h-[120px] resize-none" placeholder="Type your answer here..." />
              <button onClick={submitAnswer} disabled={!answer.trim() || loading}
                className="btn-primary mt-2 flex items-center gap-2">
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                Submit Answer
              </button>
            </div>
          )}

          {/* Feedback */}
          {feedback && (
            <div className="card p-5 animate-slide-up space-y-3">
              <div className="flex items-center gap-3">
                <p className="font-semibold text-gray-800">AI Feedback</p>
                <span className={`font-bold text-lg ${feedback.score >= 7 ? 'text-green-600' : feedback.score >= 5 ? 'text-amber-600' : 'text-red-600'}`}>
                  {feedback.score}/10
                </span>
              </div>
              <div>
                <p className="text-sm font-medium text-green-700 mb-1">✅ Strengths</p>
                <ul className="space-y-1">{feedback.strengths.map((s, i) => <li key={i} className="text-sm text-gray-700">• {s}</li>)}</ul>
              </div>
              <div>
                <p className="text-sm font-medium text-amber-700 mb-1">💡 Improvements</p>
                <ul className="space-y-1">{feedback.improvements.map((s, i) => <li key={i} className="text-sm text-gray-700">• {s}</li>)}</ul>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs font-medium text-gray-600 mb-1">Sample Answer</p>
                <p className="text-sm text-gray-700">{feedback.sample_answer}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={nextQuestion} className="btn-primary flex items-center gap-2">
                  <CheckCircle size={16} /> Next Question
                </button>
                <button onClick={() => { setSessionId(null); setCurrentQ(null); setScores([]) }} className="btn-secondary">
                  End Session
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}