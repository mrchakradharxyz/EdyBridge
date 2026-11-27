import { useState, useRef } from 'react'
import toast from 'react-hot-toast'
import api from '../utils/api'
import { ResumeAnalysis } from '../types'
import { Upload, FileText, CheckCircle, AlertTriangle, Loader2, X } from 'lucide-react'
import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts'

export default function ResumePage() {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ResumeAnalysis | null>(null)
  const [industry, setIndustry] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = (f: File) => {
    if (!f.name.match(/\.(pdf|docx)$/i)) { toast.error('Only PDF or DOCX files'); return }
    setFile(f); setResult(null)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  const analyze = async () => {
    if (!file) return
    setLoading(true)
    const form = new FormData()
    form.append('file', file)
    if (industry) form.append('industry', industry)
    try {
      const { data } = await api.post('/resume/analyze', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      setResult(data)
      toast.success('Resume analyzed!')
    } catch (e: any) {
      toast.error(e.response?.data?.detail || 'Analysis failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="animate-slide-up">
      <h1 className="page-title">AI Resume Analyzer</h1>
      <p className="page-sub">Upload your resume and get an ATS score, grammar check, and AI improvement suggestions</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload */}
        <div className="space-y-5">
          <div
            onDrop={handleDrop} onDragOver={e => e.preventDefault()}
            onClick={() => inputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 group ${
              file ? 'border-primary-400 bg-primary-50/50 shadow-md' : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50/80'
            }`}
          >
            <input ref={inputRef} type="file" accept=".pdf,.docx" className="hidden"
              onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
            {file ? (
              <div className="flex items-center justify-center gap-4">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                  <FileText size={24} className="text-primary-600" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-gray-900 text-sm">{file.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{(file.size / 1024).toFixed(0)} KB</p>
                </div>
                <button onClick={e => { e.stopPropagation(); setFile(null) }} className="ml-auto p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                  <X size={18} />
                </button>
              </div>
            ) : (
              <>
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-primary-50 transition-colors">
                  <Upload size={32} className="text-gray-400 group-hover:text-primary-500 transition-colors" />
                </div>
                <p className="font-medium text-gray-700 mb-1 text-base">Drop your resume here</p>
                <p className="text-sm text-gray-400">PDF or DOCX — up to 10MB</p>
              </>
            )}
          </div>

          <div>
            <label className="label">Target Industry (optional)</label>
            <select value={industry} onChange={e => setIndustry(e.target.value)} className="input appearance-none cursor-pointer">
              <option value="">General Technology</option>
              <option value="Software Engineering">Software Engineering</option>
              <option value="Data Science">Data Science</option>
              <option value="Product Management">Product Management</option>
              <option value="Finance">Finance / Banking</option>
              <option value="Marketing">Marketing</option>
              <option value="Consulting">Consulting</option>
            </select>
          </div>

          <button onClick={analyze} disabled={!file || loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 text-sm">
            {loading ? <><Loader2 size={18} className="animate-spin" /> Analyzing with AI...</> : <><FileText size={18} /> Analyze Resume</>}
          </button>
        </div>

        {/* Result */}
        {result && (
          <div className="space-y-5 animate-slide-up">
            {/* Score cards */}
            <div className="grid grid-cols-2 gap-4">
              <ScoreCard label="ATS Score" value={result.ats_score} color="#0d9488" />
              <ScoreCard label="Overall Score" value={result.overall_score} color="#3b82f6" />
              <ScoreCard label="Grammar" value={result.grammar_score} color="#8b5cf6" />
              <ScoreCard label="Formatting" value={result.formatting_score} color="#f59e0b" />
            </div>

            {/* Missing skills */}
            {result.missing_skills.length > 0 && (
              <div className="card p-5">
                <p className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <div className="w-7 h-7 bg-amber-100 rounded-lg flex items-center justify-center">
                    <AlertTriangle size={16} className="text-amber-500" />
                  </div> Missing Skills
                </p>
                <div className="flex flex-wrap gap-2">
                  {result.missing_skills.map(s => (
                    <span key={s} className="badge-amber">{s}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Suggestions */}
            <div className="card p-5">
              <p className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <div className="w-7 h-7 bg-primary-100 rounded-lg flex items-center justify-center">
                  <CheckCircle size={16} className="text-primary-500" />
                </div> Improvement Suggestions
              </p>
              <ul className="space-y-3">
                {result.suggestions.map((s, i) => (
                  <li key={i} className="flex gap-3 text-sm text-gray-700">
                    <span className="w-5 h-5 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            {result.industry && (
              <p className="text-sm text-gray-500 text-center">Detected industry: <span className="font-medium text-gray-700">{result.industry}</span></p>
            )}
          </div>
        )}

        {!result && !loading && (
          <div className="card p-10 flex items-center justify-center text-center">
            <div>
              <div className="w-20 h-20 bg-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-4">
                <FileText size={40} className="text-gray-300" />
              </div>
              <p className="text-gray-400 text-sm">Upload and analyze your resume<br/>to see your ATS score and suggestions</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function ScoreCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="card p-4 flex items-center gap-3">
      <div className="w-14 h-14 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart innerRadius="55%" outerRadius="85%" data={[{ value, fill: color }]} startAngle={90} endAngle={-270}>
            <RadialBar dataKey="value" cornerRadius={6} background={{ fill: '#f3f4f6' }} />
          </RadialBarChart>
        </ResponsiveContainer>
      </div>
      <div>
        <p className="text-xl font-bold text-gray-900">{value.toFixed(0)}</p>
        <p className="text-xs text-gray-500">{label}</p>
      </div>
    </div>
  )
}