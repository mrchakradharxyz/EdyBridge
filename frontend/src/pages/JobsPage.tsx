// JobsPage.tsx
import { useEffect, useState } from 'react'
import api from '../utils/api'
import { Job } from '../types'
import { MapPin, DollarSign, ExternalLink, Search } from 'lucide-react'
import toast from 'react-hot-toast'

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchJobs = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/student/jobs', { params: { search: search || undefined, job_type: type || undefined } })
      setJobs(data)
    } catch { toast.error('Failed to load jobs') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchJobs() }, [])

  const saveJob = async (id: number) => {
    try { await api.post(`/student/jobs/${id}/save`); toast.success('Job saved!') }
    catch (e: any) { toast.error(e.response?.data?.detail || 'Failed') }
  }

  return (
    <div>
      <h1 className="page-title">Job Recommendations</h1>
      <p className="page-sub">Jobs matched to your skills — sorted by best fit</p>
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} className="input pl-9" placeholder="Search jobs or companies..." />
        </div>
        <select value={type} onChange={e => setType(e.target.value)} className="input w-40">
          <option value="">All Types</option>
          <option value="internship">Internship</option>
          <option value="full-time">Full-time</option>
          <option value="remote">Remote</option>
        </select>
        <button onClick={fetchJobs} className="btn-primary">Search</button>
      </div>
      {loading ? <div className="text-center py-12 text-gray-400">Loading jobs...</div> : (
        <div className="space-y-3">
          {jobs.length === 0 ? <p className="text-center text-gray-400 py-12">No jobs found. Try adjusting filters.</p> : jobs.map(job => (
            <div key={job.id} className="card p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900">{job.title}</h3>
                    {job.match_score !== undefined && (
                      <span className={`badge-${job.match_score >= 70 ? 'green' : job.match_score >= 40 ? 'blue' : 'amber'}`}>
                        {job.match_score}% match
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 font-medium mb-2">{job.company} · <span className="badge-blue ml-1">{job.company_type}</span></p>
                  <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-2">
                    {job.location && <span className="flex items-center gap-1"><MapPin size={11} />{job.location}</span>}
                    {job.salary_range && <span className="flex items-center gap-1"><DollarSign size={11} />{job.salary_range}</span>}
                    {job.job_type && <span className="badge-purple">{job.job_type}</span>}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {job.skills_required.slice(0, 5).map(s => <span key={s} className="badge-blue">{s}</span>)}
                  </div>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <button onClick={() => saveJob(job.id)} className="btn-outline text-xs py-1.5">Save</button>
                  {job.apply_url && (
                    <a href={job.apply_url} target="_blank" rel="noopener noreferrer" className="btn-primary text-xs py-1.5 flex items-center gap-1">
                      Apply <ExternalLink size={11} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}