import { useEffect, useState } from 'react'
import Modal from '../components/Modal.jsx'
import { api, fmt, fmtDate } from '../api.js'

export default function Livreurs() {
  const [liste, setListe] = useState([])
  const [ouvert, setOuvert] = useState(false)
  const [remisePour, setRemisePour] = useState(null)
  const [detail, setDetail] = useState(null)
  const [remises, setRemises] = useState([])
  const [erreur, setErreur] = useState('')
  const [form, setForm] = useState({ nom: '', telephone: '' })
  const [formRemise, setFormRemise] = useState({ montant: '', description: '' })

  const charger = () => api.get('/livreurs').then(setListe).catch((e) => setErreur(e.message))
  useEffect(() => {
    charger()
  }, [])

  const enregistrer = async (e) => {
    e.preventDefault()
    setErreur('')
    try {
      await api.post('/livreurs', form)
      setOuvert(false)
      setForm({ nom: '', telephone: '' })
      charger()
    } catch (err) {
      setErreur(err.message)
    }
  }

  const ajouterRemise = async (e) => {
    e.preventDefault()
    await api.post('/livreurs/remises', {
      livreur_id: remisePour.id,
      montant: parseFloat(formRemise.montant),
      description: formRemise.description,
    })
    setRemisePour(null)
    setFormRemise({ montant: '', description: '' })
    charger()
  }

  const voirRemises = async (livreur) => {
    setDetail(livreur)
    setRemises(await api.get(`/livreurs/${livreur.id}/remises`))
  }

  const marquerRemis = async (remiseId) => {
    await api.put(`/livreurs/remises/${remiseId}/remis`)
    if (detail) setRemises(await api.get(`/livreurs/${detail.id}/remises`))
    charger()
  }

  const supprimer = async (id) => {
    if (!confirm('Supprimer ce livreur ?')) return
    await api.delete(`/livreurs/${id}`)
    charger()
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Livreurs</h1>
          <p>L'argent encaissé par vos livreurs lors des livraisons</p>
        </div>
        <button className="btn" onClick={() => setOuvert(true)}>+ Nouveau livreur</button>
      </div>

      {erreur && !ouvert && <div className="error-msg">{erreur}</div>}

      <div className="table-wrap">
        {liste.length === 0 ? (
          <div className="empty">Aucun livreur enregistré.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Nom</th>
                <th>Téléphone</th>
                <th>Argent en attente</th>
                <th>Déjà remis</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {liste.map((l) => (
                <tr key={l.id}>
                  <td>{l.nom}</td>
                  <td>{l.telephone || '—'}</td>
                  <td className="amount-out">{fmt(l.total_en_attente)}</td>
                  <td className="amount-in">{fmt(l.total_remis)}</td>
                  <td>
                    <button className="btn small" onClick={() => setRemisePour(l)}>+ Encaissement</button>{' '}
                    <button className="btn small secondary" onClick={() => voirRemises(l)}>Détails</button>{' '}
                    <button className="btn danger" onClick={() => supprimer(l.id)}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {ouvert && (
        <Modal titre="Nouveau livreur" onClose={() => setOuvert(false)}>
          {erreur && <div className="error-msg">{erreur}</div>}
          <form onSubmit={enregistrer}>
            <div className="form-group">
              <label>Nom</label>
              <input required value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Téléphone</label>
              <input
                value={form.telephone}
                onChange={(e) => setForm({ ...form, telephone: e.target.value })}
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

      {remisePour && (
        <Modal
          titre={`Encaissement par ${remisePour.nom}`}
          onClose={() => setRemisePour(null)}
        >
          <form onSubmit={ajouterRemise}>
            <div className="form-group">
              <label>Montant encaissé (FCFA)</label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={formRemise.montant}
                onChange={(e) => setFormRemise({ ...formRemise, montant: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Description (ex : livraison de Mme X)</label>
              <input
                value={formRemise.description}
                onChange={(e) => setFormRemise({ ...formRemise, description: e.target.value })}
              />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn secondary" onClick={() => setRemisePour(null)}>
                Annuler
              </button>
              <button type="submit" className="btn">Enregistrer</button>
            </div>
          </form>
        </Modal>
      )}

      {detail && (
        <Modal titre={`Encaissements de ${detail.nom}`} onClose={() => setDetail(null)}>
          {remises.length === 0 ? (
            <div className="empty">Aucun encaissement pour ce livreur.</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Montant</th>
                  <th>Statut</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {remises.map((r) => (
                  <tr key={r.id}>
                    <td>{fmtDate(r.date)}</td>
                    <td>{fmt(r.montant)}</td>
                    <td>
                      <span className={`badge ${r.statut === 'remis' ? 'green' : 'gold'}`}>
                        {r.statut === 'remis' ? 'Remis' : 'En attente'}
                      </span>
                    </td>
                    <td>
                      {r.statut === 'en_attente' && (
                        <button className="btn small" onClick={() => marquerRemis(r.id)}>
                          ✓ Reçu
                        </button>
                      )}
                    </td>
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
