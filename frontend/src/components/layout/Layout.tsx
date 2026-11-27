import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import {
  LayoutDashboard, FileText, Compass, BarChart2, Briefcase,
  Mic, Code2, BookOpen, Map, Bot, TrendingUp, User,
  Globe, GraduationCap, Heart, Settings, LogOut, ChevronRight
} from 'lucide-react'

const navItems = [
  { to: '/dashboard',      icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/resume',         icon: FileText,        label: 'Resume Analyzer' },
  { to: '/career',         icon: Compass,         label: 'Career Engine' },
  { to: '/skill-gap',      icon: BarChart2,       label: 'Skill Gap' },
  { to: '/jobs',           icon: Briefcase,       label: 'Jobs' },
  { to: '/interview',      icon: Mic,             label: 'Interview Prep' },
  { to: '/coding',         icon: Code2,           label: 'Coding Practice' },
  { to: '/courses',        icon: BookOpen,        label: 'Courses' },
  { to: '/roadmap',        icon: Map,             label: 'Roadmap' },
  { to: '/mentor',         icon: Bot,             label: 'AI Mentor' },
  { to: '/placement',      icon: TrendingUp,      label: 'Placement AI' },
  { to: '/soft-skills',    icon: Heart,           label: 'Soft Skills' },
  { to: '/portfolio',      icon: Globe,           label: 'Portfolio' },
  { to: '/higher-studies', icon: GraduationCap,   label: 'Higher Studies' },
  { to: '/profile',        icon: User,            label: 'Profile' },
]

export default function Layout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/20 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white/80 backdrop-blur-sm border-r border-gray-200/60 flex flex-col shrink-0 shadow-sm">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-gray-100/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-700 rounded-xl flex items-center justify-center shadow-lg shadow-primary-600/20">
              <span className="text-white text-sm font-bold tracking-wider">EBP</span>
            </div>
            <div>
              <p className="text-base font-bold text-gray-900 leading-tight">Edu-Bright</p>
              <p className="text-xs text-primary-600 font-medium">Path</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to} to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive
                    ? 'bg-gradient-to-r from-primary-50 to-primary-100 text-primary-800 shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} className={`${isActive ? 'text-primary-600' : 'text-gray-400 group-hover:text-gray-600'} transition-colors`} />
                  <span className="flex-1">{label}</span>
                  {isActive && <div className="w-1.5 h-1.5 bg-primary-500 rounded-full shadow-sm animate-pulse-slow" />}
                </>
              )}
            </NavLink>
          ))}

          {user?.role === 'admin' && (
            <NavLink to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium mt-4 border transition-all duration-200 ${
                  isActive ? 'bg-amber-50 text-amber-700 border-amber-200'
                           : 'text-amber-600 border-amber-100 hover:bg-amber-50/50'
                }`
              }
            >
              <Settings size={18} />
              <span>Admin Panel</span>
            </NavLink>
          )}
        </nav>

        {/* User */}
        <div className="p-4 border-t border-gray-100/60 bg-gray-50/30">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white transition-all duration-200 cursor-pointer group shadow-sm hover:shadow-md">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center shrink-0 shadow-inner">
              <span className="text-primary-700 text-sm font-semibold">
                {user?.full_name?.[0]?.toUpperCase() || 'U'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate group-hover:text-gray-900">{user?.full_name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
            <button onClick={handleLogout} title="Logout" className="p-1.5 rounded-lg hover:bg-red-50 transition-colors">
              <LogOut size={15} className="text-gray-400 group-hover:text-red-500 transition-colors" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-8 max-w-7xl mx-auto animate-fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  )
}