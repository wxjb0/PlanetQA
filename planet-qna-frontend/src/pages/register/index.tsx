import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useUserStore } from '@/store/userStore'
import { register as registerApi, login } from '@/api/user'
import { registerSchema, type RegisterFormData } from '@/validations/auth.schema'

export default function RegisterPage() {
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { setAuth, fetchUser } = useUserStore()
  const navigate = useNavigate()

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data: RegisterFormData) => {
    setError('')
    setLoading(true)
    try {
      await registerApi(data)
      const res = await login({ email: data.email, password: data.password })
      const { token, user } = res.data.data
      setAuth(token, user)
      await fetchUser()
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : '注册失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center">
      <div className="w-full max-w-sm p-8 neon-glow" style={{ background: '#12121A', borderRadius: '6px' }}>
        <h1 className="text-xl font-semibold text-center mb-6" style={{ color: '#FFFFFF', fontFamily: 'var(--font-display)', letterSpacing: '0.05em' }}>注册</h1>

        {error && (
          <div className="text-sm px-4 py-2 mb-4" style={{ background: 'rgba(255, 51, 102, 0.1)', color: '#FF3366', borderRadius: '4px', border: '1px solid rgba(255, 51, 102, 0.2)' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs mb-1.5" style={{ color: '#94A3B8' }}>用户名</label>
            <div className="relative">
              <i className="fa-regular fa-user absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#475569', fontSize: '20px' }}></i>
              <input
                type="text"
                {...register('username')}
                placeholder="请输入用户名"
                className="w-full pl-10 pr-4 py-2.5 text-sm outline-none transition-all"
                style={{ background: '#161622', color: '#E2E8F0', border: '1px solid rgba(0, 240, 255, 0.15)', borderRadius: '4px' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.5)'; e.currentTarget.style.boxShadow = '0 0 15px rgba(0, 240, 255, 0.15)' }}
                onBlur={(e) => { e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.15)'; e.currentTarget.style.boxShadow = 'none' }}
              />
            </div>
            {errors.username && <p className="text-xs mt-1" style={{ color: '#FF3366' }}>{errors.username.message}</p>}
          </div>

          <div>
            <label className="block text-xs mb-1.5" style={{ color: '#94A3B8' }}>邮箱</label>
            <div className="relative">
              <i className="fa-regular fa-envelope absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#475569', fontSize: '20px' }}></i>
              <input
                type="email"
                {...register('email')}
                placeholder="请输入邮箱"
                className="w-full pl-10 pr-4 py-2.5 text-sm outline-none transition-all"
                style={{ background: '#161622', color: '#E2E8F0', border: '1px solid rgba(0, 240, 255, 0.15)', borderRadius: '4px' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.5)'; e.currentTarget.style.boxShadow = '0 0 15px rgba(0, 240, 255, 0.15)' }}
                onBlur={(e) => { e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.15)'; e.currentTarget.style.boxShadow = 'none' }}
              />
            </div>
            {errors.email && <p className="text-xs mt-1" style={{ color: '#FF3366' }}>{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-xs mb-1.5" style={{ color: '#94A3B8' }}>密码</label>
            <div className="relative">
              <i className="fa-regular fa-lock absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#475569', fontSize: '20px' }}></i>
              <input
                type="password"
                {...register('password')}
                placeholder="请输入密码"
                className="w-full pl-10 pr-4 py-2.5 text-sm outline-none transition-all"
                style={{ background: '#161622', color: '#E2E8F0', border: '1px solid rgba(0, 240, 255, 0.15)', borderRadius: '4px' }}
                onFocus={(e) => { e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.5)'; e.currentTarget.style.boxShadow = '0 0 15px rgba(0, 240, 255, 0.15)' }}
                onBlur={(e) => { e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.15)'; e.currentTarget.style.boxShadow = 'none' }}
              />
            </div>
            {errors.password && <p className="text-xs mt-1" style={{ color: '#FF3366' }}>{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 text-sm font-medium border-none cursor-pointer transition-all disabled:opacity-50"
            style={{
              background: 'linear-gradient(135deg, #00F0FF, #00C4D4)',
              color: '#0A0A0F',
              borderRadius: '4px',
              fontWeight: 600,
              boxShadow: '0 0 20px rgba(0, 240, 255, 0.3)',
            }}
          >
            {loading ? '注册中...' : '注册'}
          </button>
        </form>

        <p className="text-center text-xs mt-4" style={{ color: '#94A3B8' }}>
          已有账号？{' '}
          <Link to="/login" className="no-underline hover:underline" style={{ color: '#00F0FF' }}>
            登录
          </Link>
        </p>
      </div>
    </div>
  )
}
