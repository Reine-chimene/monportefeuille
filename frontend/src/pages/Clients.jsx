import { useEffect, useState } from 'react'
import Modal from '../components/Modal.jsx'
import { api, fmt, fmtDate } from '../api.js'

export default function Clients() {
  const [liste, setListe] = useState([])
  const [ouvert, setOuvert] = useState(false)
  const [depotPour, setDepotPour] = useState(null) // client pour lequel on ajoute un dépôt
  const [detail, setDetail] = useState(null) // client dont on regarde les dépôts
  const [depots, setDepots] = useState([])
  const [erreur, setErreur] = useState('')
  const [form, setForm] = useState({ nom: '', telephone: '', adresse: '', notes: '' })
  const [formDepot, setFormDepot] = useState({ montant: '', description: '' })

  const charger = () => api.get('/clients').then(setListe).catch((e) => setErreur(e.message))
  useEffect(() => {
    charger()
  }, [])

  const enregistrer = async (e) => {
    e.preventDefault()
    setErreur('')
    try {
      await api.post('/clients', form)
      setOuvert(false)
      setForm({ nom: '', telephone: '', adresse: '', notes: '' })
      charger()
    } catch (err) {
      setErreur(err.message)
    }
  }

  const ajouterDepot = async (e) => {
    e.preventDefault()
    await api.post('/clients/depots', {
      client_id: depotPour.id,
      montant: parseFloat(formDepot.montant),
      description: formDepot.description,
    })
    setDepotPour(null)
    setFormDepot({ montant: '', description: '' })
    charger()
  }

  const voirDepots = async (client) => {
    setDetail(client)
    setDepots(await api.get(`/clients/${client.id}/depots`))
  }

  const supprimer = async (id) => {
    if (!confirm('Supprimer ce client et tous ses dépôts ?')) return
    await api.delete(`/clients/${id}`)
    charger()
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Clients & dépôts</h1>
          <p>Vos clients et l'argent qu'ils ont déposé</p>
        </div>
        <button className="btn" onClick={() => setOuvert(true)}>+ Nouveau client</button>
      </div>

      {erreur && !ouvert && <div className="error-msg">{erreur}</div>}

      <div className="table-wrap">
        {liste.length === 0 ? (
          <div className="empty">Aucun client enregistré.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Nom</th>
                <th>Téléphone</th>
                <th>Adresse</th>
                <th>Total dépôts</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {liste.map((c) => (
                <tr key={c.id}>
                  <td>{c.nom}</td>
                  <td>{c.telephone || '—'}</td>
                  <td>{c.adresse || '—'}</td>
                  <td className="amount-in">{fmt(c.total_depots)}</td>
                  <td>
                    <button className="btn small" onClick={() => setDepotPour(c)}>+ Dépôt</button>{' '}
                    <button className="btn small secondary" onClick={() => voirDepots(c)}>
                      Historique
                    </button>{' '}
                    <button className="btn danger" onClick={() => supprimer(c.id)}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {ouvert && (
        <Modal titre="Nouveau client" onClose={() => setOuvert(false)}>
          {erreur && <div className="error-msg">{erreur}</div>}
          <form onSubmit={enregistrer}>
            <div className="form-group">
              <label>Nom</label>
              <input required value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Téléphone</label>
                <input
                  value={form.telephone}
                  onChange={(e) => setForm({ ...form, telephone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Adresse</label>
                <input
                  value={form.adresse}
                  onChange={(e) => setForm({ ...form, adresse: e.target.value })}
                />
              </div>
            </div>
            <div className="form-group">
              <label>Notes (facultatif)</label>
              <textarea
                rows="2"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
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

      {depotPour && (
        <Modal titre={`Dépôt de ${depotPour.nom}`} onClose={() => setDepotPour(null)}>
          <form onSubmit={ajouterDepot}>
            <div className="form-group">
              <label>Montant (FCFA)</label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={formDepot.montant}
                onChange={(e) => setFormDepot({ ...formDepot, montant: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Description (facultatif)</label>
              <input
                value={formDepot.description}
                onChange={(e) => setFormDepot({ ...formDepot, description: e.target.value })}
              />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn secondary" onClick={() => setDepotPour(null)}>
                Annuler
              </button>
              <button type="submit" className="btn">Enregistrer le dépôt</button>
            </div>
          </form>
        </Modal>
      )}

      {detail && (
        <Modal titre={`Dépôts de ${detail.nom}`} onClose={() => setDetail(null)}>
          {depots.length === 0 ? (
            <div className="empty">Aucun dépôt pour ce client.</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Montant</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {depots.map((d) => (
                  <tr key={d.id}>
                    <td>{fmtDate(d.date)}</td>
                    <td className="amount-in">{fmt(d.montant)}</td>
                    <td>{d.description || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="modal-actions">
            <button className="btn secondary" onClick={() => setDetail(null)}>Fermer</button>
          </div>
        </Modal>
      )}
    </>
  )
}
