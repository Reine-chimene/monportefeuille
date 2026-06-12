import { NavLink, Route, Routes } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import Transactions from './pages/Transactions.jsx'
import Dettes from './pages/Dettes.jsx'
import Clients from './pages/Clients.jsx'
import Livreurs from './pages/Livreurs.jsx'
import Stock from './pages/Stock.jsx'
import Ventes from './pages/Ventes.jsx'

const liens = [
  { to: '/', label: 'Tableau de bord', icon: '📊' },
  { to: '/transactions', label: 'Entrées / Sorties', icon: '💸' },
  { to: '/ventes', label: 'Ventes', icon: '🛒' },
  { to: '/stock', label: 'Stock (mèches)', icon: '📦' },
  { to: '/clients', label: 'Clients & dépôts', icon: '👥' },
  { to: '/livreurs', label: 'Livreurs', icon: '🛵' },
  { to: '/dettes', label: 'Dettes', icon: '🤝' },
]

export default function App() {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="logo">
          <img src="/icon-192.png" alt="" />
          Mon Portefeuille
        </div>
        {liens.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.to === '/'} className="nav-link">
            <span>{l.icon}</span> {l.label}
          </NavLink>
        ))}
      </aside>

      <main className="content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/ventes" element={<Ventes />} />
          <Route path="/stock" element={<Stock />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/livreurs" element={<Livreurs />} />
          <Route path="/dettes" element={<Dettes />} />
        </Routes>
      </main>

      <nav className="bottom-nav">
        {liens.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.to === '/'}>
            <span className="icon">{l.icon}</span>
            {l.label.split(' ')[0]}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
