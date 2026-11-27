import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import api from '../utils/api'
import { Dashboard } from '../types'
import { FileText, Compass, BarChart2, Mic, TrendingUp, Map, Briefcase, Bot, ArrowRight, AlertCircle } from 'lucide-react'
import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts'

const quickLinks = [
  { to: '/resume',    icon: FileText,    label: 'Analyze Resume',    color: 'blue', gradient: 'from-blue-500 to-blue-600' },
  { to: '/career',    icon: Compass,     label: 'Explore Careers',   color: 'green', gradient: 'from-green-500 to-emerald-600' },
  { to: '/skill-gap', icon: BarChart2,   label: 'Skill Gap',         color: 'amber', gradient: 'from-amber-500 to-orange-600' },
  { to: '/interview', icon: Mic,         label: 'Mock Interview',    color: 'purple', gradient: 'from-purple-500 to-violet-600' },
  { to: '/placement', icon: TrendingUp,  label: 'Predict Placement', color: 'red', gradient: 'from-red-500 to-rose-600' },
  { to: '/roadmap',   icon: Map,         label: 'Get Roadmap',       color: 'teal', gradient: 'from-teal-500 to-cyan-600' },
  { to: '/jobs',      icon: Briefcase,   label: 'Browse Jobs',       color: 'indigo', gradient: 'from-indigo-500 to-blue-600' },
  { to: '/mentor',    icon: Bot,         label: 'Ask AI Mentor',     color: 'pink', gradient: 'from-pink-500 to-rose-600' },
]

export default function DashboardPage() {
  const { user } = useAuthStore()
  const [data, setData] = useState<Dashboard | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/student/dashboard').then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  const score = data?.resume_score ?? 0

  return (
    <div className="animate-slide-up">
      {/* Header */}
      <div className="mb-8">
        <h1 className="page-title">
          Good {getGreeting()}, <span className="gradient-text">{user?.full_name?.split(' ')[0]}</span> 👋
        </h1>
        <p className="text-sm text-gray-500 italic mt-1">"From Resume to Roadmap — Your AI Career Companion."</p>
      </div>

      {/* Profile incomplete banner */}
      {data && !data.profile_complete && (
        <Link to="/profile" className="flex items-center gap-3 bg-gradient-to-r from-amber-50 to-amber-100 border border-amber-200 rounded-2xl px-5 py-4 mb-8 hover:from-amber-100 hover:to-amber-200 transition-all group">
          <div className="w-9 h-9 bg-amber-200 rounded-xl flex items-center justify-center shrink-0">
            <AlertCircle size={18} className="text-amber-600" />
          </div>
          <p className="text-sm text-amber-800 font-medium flex-1">Complete your profile to get personalized AI recommendations</p>
          <ArrowRight size={16} className="text-amber-600 ml-auto shrink-0 transition-transform group-hover:translate-x-1" />
        </Link>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Resume Score" value={loading ? '—' : data?.resume_score ? `${data.resume_score}/100` : 'Not analyzed'} sub="Upload to check" color="blue" />
        <StatCard label="Skills Added" value={loading ? '—' : data?.skills_count ?? 0} sub="In your profile" color="green" />
        <StatCard label="Roadmaps" value={loading ? '—' : data?.roadmaps_count ?? 0} sub="Career plans saved" color="purple" />
        <StatCard label="Mock Interviews" value={loading ? '—' : data?.interview_sessions_count ?? 0} sub="Sessions completed" color="amber" />
      </div>

      {/* Resume score gauge + quick links */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Gauge */}
        <div className="card p-6 flex flex-col items-center justify-center lg:col-span-1">
          <p className="text-sm font-semibold text-gray-700 mb-4">Resume Score</p>
          <div className="w-36 h-36 relative">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart innerRadius="60%" outerRadius="90%" data={[{ value: score, fill: '#0d9488' }]} startAngle={90} endAngle={-270}>
                <RadialBar dataKey="value" cornerRadius={10} background={{ fill: '#f0fdf4' }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <p className="text-3xl font-bold text-gray-900">{score > 0 ? score : '—'}</p>
                <p className="text-xs text-gray-500 mt-1">{score > 0 ? getScoreLabel(score) : 'Upload resume'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1.5 h-5 bg-gradient-to-b from-primary-500 to-primary-700 rounded-full" />
            <p className="text-sm font-semibold text-gray-800">Your Profile</p>
          </div>
          <div className="space-y-3 text-sm">
            <Row label="Target Role" value={data?.target_role || 'Not set'} highlight />
            <Row label="Branch" value={data?.quick_stats?.branch || 'Not set'} />
            <Row label="CGPA" value={data?.quick_stats?.cgpa ? `${data.quick_stats.cgpa}` : 'Not set'} />
            <Row label="Graduation" value={data?.quick_stats?.graduation_year ? `${data.quick_stats.graduation_year}` : 'Not set'} />
            <Row label="Skill Assessments" value={data?.skill_assessments_count ?? 0} />
          </div>
          <Link to="/profile" className="btn-outline text-xs mt-5 inline-flex items-center gap-1">
            Edit Profile <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* Quick Links */}
      <div>
        <div className="flex items-center gap-2 mb-5">
          <div className="w-1.5 h-5 bg-gradient-to-b from-primary-500 to-primary-700 rounded-full" />
          <p className="section-title mb-0">Quick Actions</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickLinks.map(({ to, icon: Icon, label, color, gradient }) => (
            <Link key={to} to={to}
              className="card p-5 flex flex-col items-center gap-3 hover:shadow-card-hover transition-all hover:-translate-y-1 group"
            >
              <div className={`w-12 h-12 bg-gradient-to-br ${gradient} rounded-2xl flex items-center justify-center shadow-lg shadow-${color}-500/20 group-hover:shadow-${color}-500/30 transition-shadow`}>
                <Icon size={22} className="text-white" />
              </div>
              <span className="text-sm font-medium text-gray-700 text-center group-hover:text-primary-600 transition-colors">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, sub, color }: { label: string; value: any; sub: string; color: string }) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-700', 
    green: 'bg-green-50 text-green-700',
    purple: 'bg-purple-50 text-purple-700', 
    amber: 'bg-amber-50 text-amber-700',
    red: 'bg-red-50 text-red-700',
    teal: 'bg-teal-50 text-teal-700',
    indigo: 'bg-indigo-50 text-indigo-700',
    pink: 'bg-pink-50 text-pink-700'
  }
  return (
    <div className="card p-5 text-center">
      <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider font-medium">{label}</p>
      <p className={`text-2xl font-bold px-3 py-1 rounded-lg inline-block ${colors[color]}`}>{value}</p>
      <p className="text-xs text-gray-400 mt-2">{sub}</p>
    </div>
  )
}

function Row({ label, value, highlight = false }: { label: string; value: any; highlight?: boolean }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
      <span className="text-gray-500 text-sm">{label}</span>
      <span className={`font-medium text-sm ${highlight ? 'text-primary-700' : 'text-gray-800'}`}>{value}</span>
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'
}

function getScoreLabel(score: number) {
  if (score >= 80) return 'Excellent ✨'
  if (score >= 60) return 'Good — improve it'
  return 'Needs work'
}