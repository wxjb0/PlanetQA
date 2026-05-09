import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center text-center">
      <h1 className="font-bold mb-4 neon-text" style={{ fontSize: '80px', color: '#00F0FF', fontFamily: 'var(--font-display)' }}>404</h1>
      <p className="mb-6" style={{ color: '#94A3B8' }}>页面不存在</p>
      <Link
        to="/"
        className="flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium no-underline transition-all"
        style={{
          background: 'linear-gradient(135deg, #00F0FF, #00C4D4)',
          color: '#0A0A0F',
          borderRadius: '4px',
          fontWeight: 600,
          boxShadow: '0 0 15px rgba(0, 240, 255, 0.3)',
        }}
      >
        <i className="fa-solid fa-house" style={{ fontSize: '20px' }}></i>
        返回首页
      </Link>
    </div>
  )
}
