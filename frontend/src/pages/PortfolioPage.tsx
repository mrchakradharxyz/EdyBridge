// PortfolioPage.tsx
import { useState } from 'react'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { Globe, Loader2, Download } from 'lucide-react'
import jsPDF from 'jspdf'

export default function PortfolioPage() {
  const [loading, setLoading] = useState(false)
  const [portfolio, setPortfolio] = useState<any>(null)

  const generate = async () => {
    setLoading(true)
    try {
      const { data } = await api.post('/ai/build-resume')
      setPortfolio(data)
      toast.success('Portfolio generated!')
    } catch (e: any) { toast.error(e.response?.data?.detail || 'Failed — complete your profile first') }
    finally { setLoading(false) }
  }

  const downloadPDF = () => {
    if (!portfolio) return
    const doc = new jsPDF()
    const r = portfolio.resume
    doc.setFontSize(20); doc.setTextColor(13, 148, 136)
    doc.text(portfolio.user.name, 20, 25)
    doc.setFontSize(10); doc.setTextColor(100, 116, 139)
    doc.text(portfolio.user.email, 20, 32)
    doc.setFontSize(11); doc.setTextColor(30, 41, 59)
    doc.text('SUMMARY', 20, 45); doc.setFontSize(9); doc.setTextColor(71, 85, 105)
    const summaryLines = doc.splitTextToSize(r.summary || '', 170)
    doc.text(summaryLines, 20, 52)
    let y = 52 + summaryLines.length * 5 + 8
    if (r.skills?.technical?.length) {
      doc.setFontSize(11); doc.setTextColor(30, 41, 59); doc.text('TECHNICAL SKILLS', 20, y); y += 7
      doc.setFontSize(9); doc.setTextColor(71, 85, 105)
      doc.text(r.skills.technical.join(' · '), 20, y); y += 10
    }
    if (r.projects?.length) {
      doc.setFontSize(11); doc.setTextColor(30, 41, 59); doc.text('PROJECTS', 20, y); y += 7
      r.projects.slice(0, 3).forEach((p: any) => {
        doc.setFontSize(10); doc.setTextColor(30, 41, 59); doc.text(p.name, 20, y); y += 5
        doc.setFontSize(9); doc.setTextColor(71, 85, 105)
        const lines = doc.splitTextToSize(p.description, 170)
        doc.text(lines, 20, y); y += lines.length * 4 + 4
      })
    }
    doc.save(`${portfolio.user.name.replace(' ', '_')}_Resume.pdf`)
    toast.success('PDF downloaded!')
  }

  return (
    <div>
      <h1 className="page-title">AI Portfolio Builder</h1>
      <p className="page-sub">Auto-generate an ATS-friendly resume and portfolio from your profile</p>
      <div className="card p-8 max-w-lg mb-6">
        <Globe size={32} className="text-primary-600 mb-3" />
        <p className="text-sm text-gray-600 mb-4">Your AI mentor will generate a complete, professional resume with summary, skills, projects, and achievements — all tailored to your target role.</p>
        <button onClick={generate} disabled={loading} className="btn-primary flex items-center gap-2">
          {loading ? <><Loader2 size={16} className="animate-spin" />Generating...</> : <><Globe size={16} />Generate Portfolio</>}
        </button>
      </div>

      {portfolio && (
        <div className="space-y-4 animate-slide-up max-w-2xl">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{portfolio.user.name}</h2>
                <p className="text-sm text-gray-500">{portfolio.user.email}</p>
              </div>
              <button onClick={downloadPDF} className="btn-primary flex items-center gap-2 text-sm">
                <Download size={14} />Download PDF
              </button>
            </div>
            {portfolio.resume.summary && (
              <div className="mb-3"><p className="text-xs font-semibold text-primary-600 uppercase mb-1">Summary</p><p className="text-sm text-gray-700">{portfolio.resume.summary}</p></div>
            )}
            {portfolio.resume.skills?.technical?.length > 0 && (
              <div className="mb-3"><p className="text-xs font-semibold text-primary-600 uppercase mb-1">Technical Skills</p>
                <div className="flex flex-wrap gap-1">{portfolio.resume.skills.technical.map((s: string) => <span key={s} className="badge-blue">{s}</span>)}</div>
              </div>
            )}
            {portfolio.resume.projects?.length > 0 && (
              <div><p className="text-xs font-semibold text-primary-600 uppercase mb-2">Projects</p>
                {portfolio.resume.projects.map((p: any, i: number) => (
                  <div key={i} className="mb-3 pl-3 border-l-2 border-primary-200">
                    <p className="font-medium text-sm text-gray-900">{p.name}</p>
                    <p className="text-xs text-gray-600">{p.description}</p>
                    <div className="flex flex-wrap gap-1 mt-1">{p.technologies?.map((t: string) => <span key={t} className="badge-green text-xs">{t}</span>)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}