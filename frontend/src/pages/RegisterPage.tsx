import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'
import { Loader2, AlertCircle, ArrowRight } from 'lucide-react'

interface RegisterForm { full_name: string; email: string; password: string; confirm: string }

export default function RegisterPage() {
  const { register: registerUser } = useAuthStore()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterForm>()

  const onSubmit = async (data: RegisterForm) => {
    setLoading(true)
    try {
      await registerUser(data.email, data.full_name, data.password)
      toast.success('Account created! Complete your profile to get started.')
      navigate('/profile')
    } catch (e: any) {
      toast.error(e.response?.data?.detail || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-scale-in">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl mb-4 shadow-lg shadow-primary-600/25">
            <span className="text-white text-2xl font-bold tracking-wider">EBP</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Create your account</h1>
          <p className="text-gray-500 text-sm mt-2">Start your AI-powered career journey</p>
        </div>
        <div className="card p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="label">Full Name</label>
              <input {...register('full_name', { required: 'Name is required', minLength: { value: 2, message: 'Too short' } })}
                className="input" placeholder="Ravi Kumar" />
              {errors.full_name && <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.full_name.message}
              </p>}
            </div>
            <div>
              <label className="label">Email address</label>
              <input {...register('email', { required: 'Email required', pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' } })}
                className="input" type="email" placeholder="you@example.com" />
              {errors.email && <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.email.message}
              </p>}
            </div>
            <div>
              <label className="label">Password</label>
              <input {...register('password', { required: 'Password required', minLength: { value: 6, message: 'Min 6 characters' } })}
                className="input" type="password" placeholder="Min 6 characters" />
              {errors.password && <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.password.message}
              </p>}
            </div>
            <div>
              <label className="label">Confirm Password</label>
              <input {...register('confirm', { validate: v => v === watch('password') || 'Passwords do not match' })}
                className="input" type="password" placeholder="Repeat password" />
              {errors.confirm && <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                <AlertCircle size={12} /> {errors.confirm.message}
              </p>}
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-sm">
              {loading ? <><Loader2 size={16} className="animate-spin" /> Creating account...</> : 'Create Account'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-8">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 font-medium hover:underline inline-flex items-center gap-1">
              Sign in <ArrowRight size={12} />
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}