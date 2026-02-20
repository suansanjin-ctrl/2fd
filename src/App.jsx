import { NavLink, Route, Routes } from 'react-router-dom'
import './App.css'
import Dashboard from './pages/Dashboard.jsx'
import Bills from './pages/Bills.jsx'
import Properties from './pages/Properties.jsx'
import Tenants from './pages/Tenants.jsx'
import Leases from './pages/Leases.jsx'
import ImportPage from './pages/Import.jsx'
import Backup from './pages/Backup.jsx'

function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>房东收租</h1>
          <p>离线可用 · IndexedDB 本地存储</p>
        </div>
        <nav className="app-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/bills"
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            账单
          </NavLink>
          <NavLink
            to="/properties"
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            房源
          </NavLink>
          <NavLink
            to="/tenants"
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            租客
          </NavLink>
          <NavLink
            to="/leases"
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            合同
          </NavLink>
          <NavLink
            to="/import"
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            导入
          </NavLink>
          <NavLink
            to="/backup"
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            备份
          </NavLink>
        </nav>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/bills" element={<Bills />} />
          <Route path="/properties" element={<Properties />} />
          <Route path="/tenants" element={<Tenants />} />
          <Route path="/leases" element={<Leases />} />
          <Route path="/import" element={<ImportPage />} />
          <Route path="/backup" element={<Backup />} />
        </Routes>
      </main>
      <footer className="app-footer">
        <span>本地数据仅存于当前浏览器。</span>
      </footer>
    </div>
  )
}

export default App
