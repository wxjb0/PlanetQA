import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useUserStore } from '@/store/userStore'
import { useQuestionStore } from '@/store/questionStore'

export default function Navbar() {
  const { isLoggedIn, user, logout } = useUserStore()
  const { setQuery } = useQuestionStore()
  const navigate = useNavigate()
  const [searchValue, setSearchValue] = useState('')

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const keyword = searchValue.trim() || undefined
    setQuery({ keyword, page: 1 })
    if (window.location.pathname !== '/') {
      navigate('/')
    }
  }

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 z-50"
      style={{
        background: 'rgba(10, 10, 15, 0.85)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(0, 240, 255, 0.25)',
        boxShadow: '0 0 20px rgba(0, 240, 255, 0.1)',
      }}>
      <div className="max-w-6xl mx-auto h-full flex items-center justify-between px-6 gap-6">
        <Link to="/" className="flex items-center gap-2 no-underline shrink-0">
          <div className="w-8 h-8 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #00F0FF, #FF00E5)', clipPath: 'polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)' }}>
            <i className="fa-solid fa-globe text-sm" style={{ color: '#0A0A0F' }}></i>
          </div>
          <span className="font-[family-name:var(--font-display)] font-bold text-lg tracking-wider" style={{ color: '#FFFFFF' }}>
            PLANET<span style={{ color: '#00F0FF' }}>QA</span>
          </span>
        </Link>

        <form onSubmit={handleSearch} className="flex-1 max-w-md">
          <div className="relative">
            <i className="fa-regular fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: '#475569', fontSize: '20px' }}></i>
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="搜索问题..."
              className="w-full pl-10 pr-4 py-2 text-sm transition-all outline-none"
              style={{
                background: '#161622',
                color: '#E2E8F0',
                border: '1px solid rgba(0, 240, 255, 0.15)',
                borderRadius: '4px',
                fontSize: '14px',
              }}
              onFocus={(e) => { e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.5)'; e.currentTarget.style.boxShadow = '0 0 15px rgba(0, 240, 255, 0.15)' }}
              onBlur={(e) => { e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.15)'; e.currentTarget.style.boxShadow = 'none' }}
            />
          </div>
        </form>

        <div className="flex items-center gap-4 shrink-0">
          {isLoggedIn ? (
            <>
              <Link
                to="/publish"
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium no-underline transition-all"
                style={{
                  background: 'linear-gradient(135deg, #00F0FF, #00C4D4)',
                  color: '#0A0A0F',
                  borderRadius: '4px',
                  fontWeight: 600,
                  boxShadow: '0 0 15px rgba(0, 240, 255, 0.3)',
                }}
              >
                <i className="fa-solid fa-plus" style={{ fontSize: '20px' }}></i>
                提问
              </Link>
              {user?.isAdmin && (
                <Link
                  to="/admin"
                  className="flex items-center gap-1 no-underline transition-colors"
                  style={{ color: '#94A3B8', fontSize: '14px' }}
                >
                  <i className="fa-solid fa-gear" style={{ fontSize: '20px' }}></i>
                  管理
                </Link>
              )}
              <Link
                to="/user"
                className="flex items-center gap-2 no-underline transition-colors"
                style={{ color: '#E2E8F0', fontSize: '14px' }}
              >
                <div className="w-8 h-8 flex items-center justify-center overflow-hidden"
                  style={{ background: 'rgba(0, 240, 255, 0.1)', border: '1px solid rgba(0, 240, 255, 0.2)', borderRadius: '4px' }}>
                  {user?.avatar ? (
                    <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <i className="fa-regular fa-user text-primary" style={{ fontSize: '20px' }}></i>
                  )}
                </div>
                <span>{user?.username || '用户'}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 transition-colors bg-transparent border-none cursor-pointer"
                style={{ color: '#94A3B8', fontSize: '14px' }}
              >
                <i className="fa-solid fa-right-from-bracket" style={{ fontSize: '20px' }}></i>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="no-underline transition-colors"
                style={{ color: '#E2E8F0', fontSize: '14px' }}
              >
                登录
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-medium no-underline transition-all"
                style={{
                  background: 'linear-gradient(135deg, #00F0FF, #00C4D4)',
                  color: '#0A0A0F',
                  borderRadius: '4px',
                  fontWeight: 600,
                }}
              >
                注册
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
