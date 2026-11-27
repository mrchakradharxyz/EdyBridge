// CoursesPage.tsx
import { useEffect, useState } from 'react'
import api from '../utils/api'
import { Course } from '../types'
import { BookOpen, ExternalLink, Star, Search } from 'lucide-react'

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [search, setSearch] = useState('')
  const [isFree, setIsFree] = useState<string>('')
  const [level, setLevel] = useState('')

  const fetchCourses = () => {
    api.get('/student/courses', { params: { search: search || undefined, is_free: isFree !== '' ? isFree === 'true' : undefined, level: level || undefined } })
      .then(r => setCourses(r.data))
  }

  useEffect(() => { fetchCourses() }, [])

  return (
    <div>
      <h1 className="page-title">Course Recommendations</h1>
      <p className="page-sub">Best courses and certifications based on your skill gaps</p>
      <div className="flex gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} className="input pl-8" placeholder="Search courses..." />
        </div>
        <select value={isFree} onChange={e => setIsFree(e.target.value)} className="input w-32">
          <option value="">All</option><option value="true">Free</option><option value="false">Paid</option>
        </select>
        <select value={level} onChange={e => setLevel(e.target.value)} className="input w-36">
          <option value="">All Levels</option><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
        </select>
        <button onClick={fetchCourses} className="btn-primary">Search</button>
      </div>
      {courses.length === 0 ? (
        <p className="text-center text-gray-400 py-12">No courses yet. Add via Admin panel.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map(c => (
            <div key={c.id} className="card p-4 hover:shadow-md transition-shadow flex flex-col">
              <div className="flex items-start justify-between mb-2">
                <span className="badge-blue text-xs">{c.provider}</span>
                <span className={c.is_free ? 'badge-green' : 'badge-amber'}>{c.is_free ? 'Free' : 'Paid'}</span>
              </div>
              <p className="font-semibold text-gray-900 mb-1 flex-1">{c.title}</p>
              <div className="flex gap-2 text-xs text-gray-500 mb-2">
                {c.level && <span className="badge-purple">{c.level}</span>}
                {c.duration && <span>⏱ {c.duration}</span>}
                {c.rating && <span className="flex items-center gap-0.5"><Star size={11} className="text-amber-400" />{c.rating}</span>}
              </div>
              <div className="flex flex-wrap gap-1 mb-3">
                {c.skills_covered.slice(0, 4).map(s => <span key={s} className="badge-blue">{s}</span>)}
              </div>
              <a href={c.url} target="_blank" rel="noopener noreferrer"
                className="btn-outline text-xs flex items-center justify-center gap-1 mt-auto">
                View Course <ExternalLink size={11} />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}