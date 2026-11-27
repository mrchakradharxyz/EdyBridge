import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import api from '../utils/api'
import { StudentProfile } from '../types'
import toast from 'react-hot-toast'
import { User, Loader2, Save } from 'lucide-react'

export default function ProfilePage() {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [skillInput, setSkillInput] = useState('')
  const [skills, setSkills] = useState<string[]>([])
  const [interestInput, setInterestInput] = useState('')
  const [interests, setInterests] = useState<string[]>([])
  const { register, handleSubmit, reset } = useForm<StudentProfile>()

  useEffect(() => {
    setLoading(true)
    api.get('/student/profile').then(r => {
      reset(r.data); setSkills(r.data.skills || []); setInterests(r.data.interests || [])
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]); setSkillInput('')
    }
  }
  const addInterest = () => {
    if (interestInput.trim() && !interests.includes(interestInput.trim())) {
      setInterests([...interests, interestInput.trim()]); setInterestInput('')
    }
  }

  const onSubmit = async (data: any) => {
    setSaving(true)
    try {
      await api.put('/student/profile', { ...data, skills, interests })
      toast.success('Profile updated!')
    } catch { toast.error('Failed to save') }
    finally { setSaving(false) }
  }

  if (loading) return <div className="text-center py-12 text-gray-400">Loading profile...</div>

  return (
    <div className="animate-slide-up">
      <h1 className="page-title">My Profile</h1>
      <p className="page-sub">Complete your profile for personalized AI recommendations</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
        {/* Academic */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
              <User size={16} className="text-primary-600" />
            </div>
            <p className="text-lg font-semibold text-gray-800">Academic Details</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="label">College</label><input {...register('college')} className="input" placeholder="JNTU Hyderabad" /></div>
            <div><label className="label">Degree</label>
              <select {...register('degree')} className="input appearance-none cursor-pointer">
                <option>B.Tech</option><option>B.Sc</option><option>BCA</option><option>MCA</option><option>M.Tech</option><option>MBA</option>
              </select>
            </div>
            <div><label className="label">Branch</label><input {...register('branch')} className="input" placeholder="Computer Science" /></div>
            <div><label className="label">Graduation Year</label><input {...register('graduation_year', { valueAsNumber: true })} type="number" className="input" placeholder="2025" /></div>
            <div><label className="label">CGPA</label><input {...register('cgpa', { valueAsNumber: true })} type="number" step="0.01" className="input" placeholder="8.5" /></div>
            <div><label className="label">Target Role</label><input {...register('target_role')} className="input" placeholder="Full Stack Developer" /></div>
            <div><label className="label">LinkedIn URL</label><input {...register('linkedin_url')} className="input" placeholder="https://linkedin.com/in/..." /></div>
            <div><label className="label">GitHub URL</label><input {...register('github_url')} className="input" placeholder="https://github.com/..." /></div>
          </div>
        </div>

        {/* Skills */}
        <div className="card p-6">
          <p className="section-title mb-5">Technical Skills</p>
          <div className="flex gap-3 mb-4">
            <input value={skillInput} onChange={e => setSkillInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())}
              className="input flex-1" placeholder="Add a skill (press Enter)" />
            <button type="button" onClick={addSkill} className="btn-secondary px-5">Add</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {skills.map(s => (
              <span key={s} className="badge-blue flex items-center gap-1.5 pr-2 py-1 pl-3 group transition-all">
                {s}
                <button type="button" onClick={() => setSkills(skills.filter(x => x !== s))} 
                  className="text-blue-400 hover:text-red-500 transition-colors">
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Interests */}
        <div className="card p-6">
          <p className="section-title mb-5">Interests</p>
          <div className="flex gap-3 mb-4">
            <input value={interestInput} onChange={e => setInterestInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addInterest())}
              className="input flex-1" placeholder="Add an interest (press Enter)" />
            <button type="button" onClick={addInterest} className="btn-secondary px-5">Add</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {interests.map(i => (
              <span key={i} className="badge-green flex items-center gap-1.5 pr-2 py-1 pl-3 group transition-all">
                {i}
                <button type="button" onClick={() => setInterests(interests.filter(x => x !== i))} 
                  className="text-green-400 hover:text-red-500 transition-colors">
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 py-3 px-8 text-sm">
          {saving ? <><Loader2 size={16} className="animate-spin" />Saving...</> : <><Save size={16} />Save Profile</>}
        </button>
      </form>
    </div>
  )
}