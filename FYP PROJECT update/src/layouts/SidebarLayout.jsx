import { Outlet } from "react-router-dom"
import Sidebar from "../components/layout/Sidebar"
import Navbar from "../components/layout/Navbar"

export default function SidebarLayout() {
  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-auto bg-gray-100">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
