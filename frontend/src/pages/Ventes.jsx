import { useEffect, useState } from 'react'
import Modal from '../components/Modal.jsx'
import { api, fmt, fmtDate } from '../api.js'

export default function Ventes() {
  const [liste, setListe] = useState([])
  const [produits, setProduits] = useState([])
  const [clients, setClients] = useState([])
  const [ouvert, setOuvert] = useState(false)
  const [erreur, setErreur] = useState('')
  const [form, setForm] = useState({ produit_id: '', client_id: '', quantite: 1, prix_unitaire: '' })

  const charger = () => {
    api.get('/ventes').then(setListe).catch((e) => setErreur(e.message))
    api.get('/produits').then(setProduits).catch(() => {})
    api.get('/clients').then(setClients).catch(() => {})
  }
  useEffect(() => {
    charger()
  }, [])

  const choisirProduit = (id) => {
    const p = produits.find((x) => x.id === parseInt(id, 10))
    setForm({ ...form, produit_id: id, prix_unitaire: p ? p.prix_vente : '' })
  }

  const enregistrer = async (e) => {
    e.preventDefault()
    setErreur('')
    try {
      await api.post('/ventes', {
        produit_id: parseInt(form.produit_id, 10),
        client_id: form.client_id ? parseInt(form.client_id, 10) : null,
        quantite: parseInt(form.quantite, 10),
        prix_unitaire: form.prix_unitaire !== '' ? parseFloat(form.prix_unitaire) : null,
      })
      setOuvert(false)
      setForm({ produit_id: '', client_id: '', quantite: 1, prix_unitaire: '' })
      charger()
    } catch (err) {
      setErreur(err.message)
    }
  }

  const annuler = async (id) => {
    if (!confirm('Annuler cette vente ? La quantité sera remise en stock.')) return
    await api.delete(`/ventes/${id}`)
    charger()
  }

  const beneficeTotal = liste.reduce((s, v) => s + v.benefice, 0)
  const chiffreAffaires = liste.reduce((s, v) => s + v.total, 0)

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Ventes</h1>
          <p>
            Chiffre d'affaires : <b style={{ color: 'var(--blue)' }}>{fmt(chiffreAffaires)}</b> ·
            Bénéfice : <b style={{ color: 'var(--accent)' }}>{fmt(beneficeTotal)}</b>
          </p>
        </div>
        <button className="btn" onClick={() => setOuvert(true)}>+ Nouvelle vente</button>
      </div>

      {erreur && !ouvert && <div className="error-msg">{erreur}</div>}

      <div className="table-wrap">
        {liste.length === 0 ? (
          <div className="empty">Aucune vente enregistrée.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Produit</th>
                <th>Client</th>
                <th>Qté</th>
                <th>Prix unitaire</th>
                <th>Total</th>
                <th>Bénéfice</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {liste.map((v) => (
                <tr key={v.id}>
                  <td>{fmtDate(v.date)}</td>
                  <td>{v.produit_nom}</td>
                  <td>{v.client_nom || '—'}</td>
                  <td>{v.quantite}</td>
                  <td>{fmt(v.prix_unitaire)}</td>
                  <td>{fmt(v.total)}</td>
                  <td className="amount-in">{fmt(v.benefice)}</td>
                  <td>
                    <button className="btn danger" onClick={() => annuler(v.id)}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {ouvert && (
        <Modal titre="Nouvelle vente" onClose={() => setOuvert(false)}>
          {erreur && <div className="error-msg">{erreur}</div>}
          {produits.length === 0 ? (
            <div className="empty">
              Ajoutez d'abord un produit dans la page « Stock » avant d'enregistrer une vente.
            </div>
          ) : (
            <form onSubmit={enregistrer}>
              <div className="form-group">
                <label>Produit</label>
                <select required value={form.produit_id} onChange={(e) => choisirProduit(e.target.value)}>
                  <option value="">— Choisir un produit —</option>
                  {produits.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nom} ({p.quantite_stock} en stock)
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Client (facultatif)</label>
                <select
                  value={form.client_id}
                  onChange={(e) => setForm({ ...form, client_id: e.target.value })}
                >
                  <option value="">— Aucun —</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>{c.nom}</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Quantité</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.quantite}
                    onChange={(e) => setForm({ ...form, quantite: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Prix unitaire (FCFA)</label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    required
                    value={form.prix_unitaire}
                    onChange={(e) => setForm({ ...form, prix_unitaire: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn secondary" onClick={() => setOuvert(false)}>
                  Annuler
                </button>
                <button type="submit" className="btn">Enregistrer la vente</button>
              </div>
            </form>
          )}
        </Modal>
      )}
    </>
  )
}
