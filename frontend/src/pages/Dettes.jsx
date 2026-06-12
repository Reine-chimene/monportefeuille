import { useEffect, useState } from 'react'
import Modal from '../components/Modal.jsx'
import { api, fmt, fmtDate } from '../api.js'

export default function Dettes() {
  const [liste, setListe] = useState([])
  const [ouvert, setOuvert] = useState(false)
  const [remboursement, setRemboursement] = useState(null) // dette en cours de remboursement
  const [montantRemb, setMontantRemb] = useState('')
  const [erreur, setErreur] = useState('')
  const [form, setForm] = useState({ personne: '', montant: '', type: 'on_me_doit', description: '' })

  const charger = () => api.get('/dettes').then(setListe).catch((e) => setErreur(e.message))
  useEffect(() => {
    charger()
  }, [])

  const enregistrer = async (e) => {
    e.preventDefault()
    setErreur('')
    try {
      await api.post('/dettes', { ...form, montant: parseFloat(form.montant) })
      setOuvert(false)
      setForm({ personne: '', montant: '', type: 'on_me_doit', description: '' })
      charger()
    } catch (err) {
      setErreur(err.message)
    }
  }

  const rembourser = async (e) => {
    e.preventDefault()
    const nouveau = remboursement.montant_rembourse + parseFloat(montantRemb)
    await api.put(`/dettes/${remboursement.id}`, { montant_rembourse: nouveau })
    setRemboursement(null)
    setMontantRemb('')
    charger()
  }

  const supprimer = async (id) => {
    if (!confirm('Supprimer cette dette ?')) return
    await api.delete(`/dettes/${id}`)
    charger()
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Dettes</h1>
          <p>Ce qu'on vous doit et ce que vous devez</p>
        </div>
        <button className="btn" onClick={() => setOuvert(true)}>+ Nouvelle dette</button>
      </div>

      {erreur && !ouvert && <div className="error-msg">{erreur}</div>}

      <div className="table-wrap">
        {liste.length === 0 ? (
          <div className="empty">Aucune dette enregistrée.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Personne</th>
                <th>Type</th>
                <th>Montant</th>
                <th>Remboursé</th>
                <th>Reste</th>
                <th>Statut</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {liste.map((d) => (
                <tr key={d.id}>
                  <td>{fmtDate(d.date)}</td>
                  <td>{d.personne}</td>
                  <td>
                    <span className={`badge ${d.type === 'on_me_doit' ? 'green' : 'red'}`}>
                      {d.type === 'on_me_doit' ? 'On me doit' : 'Je dois'}
                    </span>
                  </td>
                  <td>{fmt(d.montant)}</td>
                  <td>{fmt(d.montant_rembourse)}</td>
                  <td className="amount-out">{fmt(d.montant - d.montant_rembourse)}</td>
                  <td>
                    <span className={`badge ${d.statut === 'remboursee' ? 'green' : 'gold'}`}>
                      {d.statut === 'remboursee' ? 'Remboursée' : 'En cours'}
                    </span>
                  </td>
                  <td>
                    {d.statut === 'en_cours' && (
                      <button className="btn small secondary" onClick={() => setRemboursement(d)}>
                        Rembourser
                      </button>
                    )}{' '}
                    <button className="btn danger" onClick={() => supprimer(d.id)}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {ouvert && (
        <Modal titre="Nouvelle dette" onClose={() => setOuvert(false)}>
          {erreur && <div className="error-msg">{erreur}</div>}
          <form onSubmit={enregistrer}>
            <div className="type-toggle">
              <button
                type="button"
                className={form.type === 'on_me_doit' ? 'active-in' : ''}
                onClick={() => setForm({ ...form, type: 'on_me_doit' })}
              >
                On me doit
              </button>
              <button
                type="button"
                className={form.type === 'je_dois' ? 'active-out' : ''}
                onClick={() => setForm({ ...form, type: 'je_dois' })}
              >
                Je dois
              </button>
            </div>
            <div className="form-group">
              <label>Nom de la personne</label>
              <input
                required
                value={form.personne}
                onChange={(e) => setForm({ ...form, personne: e.target.value })}
              />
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

      {remboursement && (
        <Modal
          titre={`Remboursement — ${remboursement.personne}`}
          onClose={() => setRemboursement(null)}
        >
          <form onSubmit={rembourser}>
            <div className="form-group">
              <label>
                Reste à rembourser : {fmt(remboursement.montant - remboursement.montant_rembourse)}
              </label>
              <input
                type="number"
                min="0"
                step="any"
                required
                placeholder="Montant remboursé"
                value={montantRemb}
                onChange={(e) => setMontantRemb(e.target.value)}
              />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn secondary" onClick={() => setRemboursement(null)}>
                Annuler
              </button>
              <button type="submit" className="btn">Valider</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
