import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import CyberBackground from './CyberBackground'

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#0A0A0F' }}>
      <CyberBackground />
      <Navbar />
      <main className="pt-16 flex-1 relative z-10">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  )
}
