import { useState } from 'react'
import api from '../utils/api'
import { PlacementPrediction } from '../types'
import toast from 'react-hot-toast'
import { TrendingUp, Loader2, DollarSign, Target, Lightbulb, Building2, AlertCircle } from 'lucide-react'

export default function PlacementPage() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<PlacementPrediction | null>(null)

  const predict = async () => {
    setLoading(true)
    try {
      const { data } = await api.post('/ai/placement-predict')
      setResult(data)
      toast.success('Placement prediction ready!')
    } catch { toast.error('Failed to predict — complete your profile first') }
    finally { setLoading(false) }
  }

  return (
    <div className="animate-slide-up">
      <h1 className="page-title">Placement Predictor AI</h1>
      <p className="page-sub">AI-powered placement probability, expected package, weak areas, and company recommendations</p>

      {!result ? (
        <div className="card p-8 max-w-lg">
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-primary-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <TrendingUp size={28} className="text-primary-600" />
            </div>
            <p className="text-sm text-gray-600 mb-6">
              Our AI will analyse your academic profile, skills, and market trends to predict your placement outcome
              and suggest the best path forward.
            </p>
            <button onClick={predict} disabled={loading} className="btn-primary flex items-center gap-2 mx-auto">
              {loading ? <><Loader2 size={16} className="animate-spin" /> Analysing...</> : <><TrendingUp size={16} /> Predict My Placement</>}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5 max-w-2xl animate-slide-up">
          {/* Probability + Package */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="card p-6 text-center">
              <p className="text-xs text-gray-500 uppercase tracking-wider font-medium mb-2">Placement Probability</p>
              <div className={`text-4xl font-bold mb-1 ${
                result.placement_probability >= 70 ? 'text-green-600' :
                result.placement_probability >= 40 ? 'text-amber-600' : 'text-red-600'
              }`}>
                {result.placement_probability}%
              </div>
              <p className="text-xs text-gray-400">Confidence: {result.confidence}</p>
              <div className="w-full bg-gray-100 rounded-full h-2.5 mt-3">
                <div className={`h-2.5 rounded-full ${
                  result.placement_probability >= 70 ? 'bg-green-500' :
                  result.placement_probability >= 40 ? 'bg-amber-500' : 'bg-red-500'
                }`} style={{ width: `${result.placement_probability}%` }} />
              </div>
            </div>
            <div className="card p-6 text-center">
              <p className="text-xs text-gray-500 uppercase tracking-wider font-medium mb-2">Expected Package</p>
              <p className="text-4xl font-bold text-primary-600 mb-1">₹{result.expected_package_lpa} LPA</p>
              <p className="text-xs text-gray-400">Estimated based on your profile</p>
            </div>
          </div>

          {/* Weak areas */}
          {result.weak_areas.length > 0 && (
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle size={16} className="text-amber-500" />
                <p className="font-semibold text-gray-800">Weak Areas</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {result.weak_areas.map(s => <span key={s} className="badge-amber">{s}</span>)}
              </div>
            </div>
          )}

          {/* Improvement plan */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb size={16} className="text-primary-600" />
              <p className="font-semibold text-gray-800">Improvement Plan</p>
            </div>
            <ul className="space-y-2">
              {result.improvement_plan.map((item, i) => (
                <li key={i} className="flex gap-3 text-sm text-gray-700">
                  <span className="w-5 h-5 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Predicted companies */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-3">
              <Building2 size={16} className="text-blue-500" />
              <p className="font-semibold text-gray-800">Predicted Companies</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {result.predicted_companies.map(c => (
                <span key={c} className="bg-blue-50 text-blue-700 text-sm font-medium px-3 py-1.5 rounded-lg border border-blue-100">
                  {c}
                </span>
              ))}
            </div>
          </div>

          {/* Tips */}
          {result.tips.length > 0 && (
            <div className="card p-5 bg-gradient-to-r from-primary-50 to-primary-100/50 border-primary-200">
              <div className="flex items-center gap-2 mb-3">
                <Target size={16} className="text-primary-600" />
                <p className="font-semibold text-primary-800">Pro Tips</p>
              </div>
              <ul className="space-y-1.5">
                {result.tips.map((t, i) => (
                  <li key={i} className="text-sm text-primary-700 flex gap-2">
                    <span>•</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
