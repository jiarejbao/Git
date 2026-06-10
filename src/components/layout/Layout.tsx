import type { ReactNode } from 'react'
import Sidebar from './Sidebar'
import MobileNav from './MobileNav'

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-bg text-text">
      <Sidebar />
      <MobileNav />
      <main className="lg:pl-[264px]">
        <div className="mx-auto w-full max-w-[1180px] px-5 py-8 sm:px-8 lg:px-12 lg:py-12">{children}</div>
      </main>
    </div>
  )
}
