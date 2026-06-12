import { useEffect, useState } from 'react'
import Modal from '../components/Modal.jsx'
import { api, fmt, fmtDate } from '../api.js'

const CATEGORIES = [
  'Vente',
  'Achat marchandise',
  'Transport',
  'Nourriture',
  'Loyer',
  'Téléphone / Internet',
  'Salaire',
  'Famille',
  'Santé',
  'Autre',
]

export default function Transactions() {
  const [liste, setListe] = useState([])
  const [ouvert, setOuvert] = useState(false)
  const [erreur, setErreur] = useState('')
  const [form, setForm] = useState({ type: 'entree', montant: '', categorie: 'Vente', description: '' })

  const charger = () => api.get('/transactions').then(setListe).catch((e) => setErreur(e.message))
  useEffect(() => {
    charger()
  }, [])

  const enregistrer = async (e) => {
    e.preventDefault()
    setErreur('')
    try {
      await api.post('/transactions', { ...form, montant: parseFloat(form.montant) })
      setOuvert(false)
      setForm({ type: 'entree', montant: '', categorie: 'Vente', description: '' })
      charger()
    } catch (err) {
      setErreur(err.message)
    }
  }

  const supprimer = async (id) => {
    if (!confirm('Supprimer cette opération ?')) return
    await api.delete(`/transactions/${id}`)
    charger()
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Entrées / Sorties</h1>
          <p>Toutes vos opérations d'argent</p>
        </div>
        <button className="btn" onClick={() => setOuvert(true)}>+ Nouvelle opération</button>
      </div>

      {erreur && !ouvert && <div className="error-msg">{erreur}</div>}

      <div className="table-wrap">
        {liste.length === 0 ? (
          <div className="empty">Aucune opération pour le moment. Cliquez sur « Nouvelle opération ».</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Catégorie</th>
                <th>Description</th>
                <th>Montant</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {liste.map((t) => (
                <tr key={t.id}>
                  <td>{fmtDate(t.date)}</td>
                  <td>
                    <span className={`badge ${t.type === 'entree' ? 'green' : 'red'}`}>
                      {t.type === 'entree' ? 'Entrée' : 'Sortie'}
                    </span>
                  </td>
                  <td>{t.categorie}</td>
                  <td>{t.description || '—'}</td>
                  <td className={t.type === 'entree' ? 'amount-in' : 'amount-out'}>
                    {t.type === 'entree' ? '+' : '−'} {fmt(t.montant)}
                  </td>
                  <td>
                    <button className="btn danger" onClick={() => supprimer(t.id)}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {ouvert && (
        <Modal titre="Nouvelle opération" onClose={() => setOuvert(false)}>
          {erreur && <div className="error-msg">{erreur}</div>}
          <form onSubmit={enregistrer}>
            <div className="type-toggle">
              <button
                type="button"
                className={form.type === 'entree' ? 'active-in' : ''}
                onClick={() => setForm({ ...form, type: 'entree' })}
              >
                ↓ Entrée d'argent
              </button>
              <button
                type="button"
                className={form.type === 'sortie' ? 'active-out' : ''}
                onClick={() => setForm({ ...form, type: 'sortie' })}
              >
                ↑ Sortie / Dépense
              </button>
            </div>
            <div className="form-group">
              <label>Montant (FCFA)</label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={form.montant}
                onChange={(e) => setForm({ ...form, montant: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Catégorie</label>
              <select
                value={form.categorie}
                onChange={(e) => setForm({ ...form, categorie: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Description (facultatif)</label>
              <input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn secondary" onClick={() => setOuvert(false)}>
                Annuler
              </button>
              <button type="submit" className="btn">Enregistrer</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
