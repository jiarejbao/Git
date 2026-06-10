import { Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Layout from './components/layout/Layout'
import IntroPage from './pages/IntroPage'
import SetupPage from './pages/SetupPage'
import CommandsPage from './pages/CommandsPage'
import PracticePage from './pages/PracticePage'

export default function App() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    window.scrollTo({ top: 0 })
  }, [pathname, hash])

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<IntroPage />} />
        <Route path="/setup" element={<SetupPage />} />
        <Route path="/commands" element={<CommandsPage />} />
        <Route path="/practice" element={<PracticePage />} />
        <Route path="*" element={<IntroPage />} />
      </Routes>
    </Layout>
  )
}
