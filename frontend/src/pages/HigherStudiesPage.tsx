// HigherStudiesPage.tsx
import { GraduationCap, ExternalLink } from 'lucide-react'

const items = [
  { title: 'GATE 2025', tag: 'Exam', color: 'blue', desc: 'Graduate Aptitude Test in Engineering for M.Tech/MS admissions in IITs, NITs, IIITs. Conducted by IITs/IISc. Syllabus covers core engineering subjects. Score valid for 3 years.', links: [{ label: 'Official Site', url: 'https://gate2025.iitr.ac.in' }] },
  { title: 'ICET (AP & TS)', tag: 'Exam', color: 'green', desc: 'Integrated Common Entrance Test for MBA/MCA admissions in Andhra Pradesh and Telangana universities. Tests quantitative, analytical, and communication skills.', links: [{ label: 'TS ICET', url: 'https://tsicet.nic.in' }, { label: 'AP ICET', url: 'https://apicet.net.in' }] },
  { title: 'M.Tech Admission', tag: 'Degree', color: 'purple', desc: 'Post-graduation in technical disciplines. Requires valid GATE score. IITs (top), NITs (good), State universities (accessible). Stipend of ₹12,400/month for GATE-qualified students at IITs.', links: [] },
  { title: 'MBA Programs', tag: 'Degree', color: 'amber', desc: 'Master of Business Administration. CAT for IIMs, GMAT for international schools, MAT/CMAT for state colleges. Specializations: Finance, Marketing, HR, Operations, Business Analytics.', links: [{ label: 'CAT', url: 'https://iimcat.ac.in' }] },
  { title: 'Scholarships', tag: 'Finance', color: 'red', desc: 'National Scholarship Portal (NSP) for central govt scholarships. Merit-cum-Means scholarship for minority students. Vidyasaarathi by NSE Foundation. Sitaram Jindal Foundation for technical students.', links: [{ label: 'NSP Portal', url: 'https://scholarships.gov.in' }] },
  { title: 'Study Abroad — MS', tag: 'International', color: 'green', desc: 'GRE for US/Canada universities. IELTS/TOEFL for language proficiency. Top destinations: USA (Stanford, MIT, CMU), Germany (TU Munich — tuition-free), Canada, UK. DAAD scholarships for Germany.', links: [] },
]

export default function HigherStudiesPage() {
  return (
    <div>
      <h1 className="page-title">Higher Studies Guidance</h1>
      <p className="page-sub">Information on GATE, ICET, M.Tech, MBA, Scholarships and MS abroad</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item) => {
          const colors: Record<string, string> = { blue: 'badge-blue', green: 'badge-green', purple: 'badge-purple', amber: 'badge-amber', red: 'badge-red' }
          return (
            <div key={item.title} className="card p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-2 mb-2">
                <GraduationCap size={18} className="text-primary-600" />
                <h3 className="font-semibold text-gray-900">{item.title}</h3>
                <span className={colors[item.color]}>{item.tag}</span>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed mb-3">{item.desc}</p>
              {item.links.length > 0 && (
                <div className="flex gap-2">
                  {item.links.map(l => (
                    <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer"
                      className="text-xs flex items-center gap-1 text-primary-600 hover:underline">
                      {l.label} <ExternalLink size={10} />
                    </a>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}