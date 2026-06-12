import { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { api, fmt } from '../api.js'

function Stat({ label, value, couleur, sub }) {
  return (
    <div className="stat-card">
      <div className="label">{label}</div>
      <div className={`value ${couleur || ''}`}>{value}</div>
      {sub && <div className="sub">{sub}</div>}
    </div>
  )
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    api
      .get('/dashboard')
      .then(setData)
      .catch((e) => setErreur(e.message))
  }, [])

  if (erreur) return <div className="error-msg">{erreur}</div>
  if (!data) return <div className="empty">Chargement…</div>

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Tableau de bord</h1>
          <p>Vue d'ensemble de votre argent et de votre business</p>
        </div>
      </div>

      <div className="stats-grid">
        <Stat
          label="Solde actuel"
          value={fmt(data.solde)}
          couleur={data.solde >= 0 ? 'green' : 'red'}
          sub={`Entrées : ${fmt(data.total_entrees)} · Sorties : ${fmt(data.total_sorties)}`}
        />
        <Stat label="Dépenses ce mois" value={fmt(data.depenses_mois)} couleur="red" />
        <Stat
          label="Bénéfice total (ventes)"
          value={fmt(data.benefice_total)}
          couleur="green"
          sub={`30 derniers jours : ${fmt(data.benefice_30j)}`}
        />
        <Stat
          label="Chiffre d'affaires"
          value={fmt(data.chiffre_affaires)}
          couleur="blue"
        />
        <Stat
          label="Valeur du stock"
          value={fmt(data.valeur_stock)}
          couleur="gold"
          sub={`Valeur à la vente : ${fmt(data.valeur_stock_vente)}`}
        />
        <Stat
          label="Argent chez les livreurs"
          value={fmt(data.argent_livreurs)}
          couleur="gold"
        />
        <Stat
          label="Dépôts des clients"
          value={fmt(data.total_depots_clients)}
          couleur="blue"
          sub={`${data.nb_clients} client(s) enregistré(s)`}
        />
        <Stat
          label="Dettes"
          value={fmt(data.on_me_doit)}
          couleur="green"
          sub={`On me doit ${fmt(data.on_me_doit)} · Je dois ${fmt(data.je_dois)}`}
        />
      </div>

      <div className="chart-card">
        <h3>Entrées et sorties — 6 derniers mois</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data.historique}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="mois" stroke="#94a3b8" fontSize={12} />
            <YAxis stroke="#94a3b8" fontSize={12} />
            <Tooltip
              formatter={(v) => fmt(v)}
              contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 10 }}
            />
            <Legend />
            <Bar dataKey="entrees" name="Entrées" fill="#10b981" radius={[6, 6, 0, 0]} />
            <Bar dataKey="sorties" name="Sorties" fill="#ef4444" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  )
}
