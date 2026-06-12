import { useEffect, useState } from 'react'
import Modal from '../components/Modal.jsx'
import { api, fmt } from '../api.js'

const FORM_VIDE = { nom: '', description: '', prix_achat: '', prix_vente: '', quantite_stock: '' }

export default function Stock() {
  const [liste, setListe] = useState([])
  const [ouvert, setOuvert] = useState(false)
  const [enEdition, setEnEdition] = useState(null)
  const [erreur, setErreur] = useState('')
  const [form, setForm] = useState(FORM_VIDE)

  const charger = () => api.get('/produits').then(setListe).catch((e) => setErreur(e.message))
  useEffect(() => {
    charger()
  }, [])

  const ouvrirCreation = () => {
    setEnEdition(null)
    setForm(FORM_VIDE)
    setOuvert(true)
  }

  const ouvrirEdition = (p) => {
    setEnEdition(p)
    setForm({
      nom: p.nom,
      description: p.description,
      prix_achat: p.prix_achat,
      prix_vente: p.prix_vente,
      quantite_stock: p.quantite_stock,
    })
    setOuvert(true)
  }

  const enregistrer = async (e) => {
    e.preventDefault()
    setErreur('')
    const data = {
      ...form,
      prix_achat: parseFloat(form.prix_achat),
      prix_vente: parseFloat(form.prix_vente),
      quantite_stock: parseInt(form.quantite_stock || 0, 10),
    }
    try {
      if (enEdition) await api.put(`/produits/${enEdition.id}`, data)
      else await api.post('/produits', data)
      setOuvert(false)
      charger()
    } catch (err) {
      setErreur(err.message)
    }
  }

  const supprimer = async (id) => {
    if (!confirm('Supprimer ce produit ?')) return
    await api.delete(`/produits/${id}`)
    charger()
  }

  const valeurTotale = liste.reduce((s, p) => s + p.prix_achat * p.quantite_stock, 0)
  const valeurVente = liste.reduce((s, p) => s + p.prix_vente * p.quantite_stock, 0)

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Stock (mèches & produits)</h1>
          <p>
            Valeur du stock : <b style={{ color: 'var(--gold)' }}>{fmt(valeurTotale)}</b> · Si tout est
            vendu : <b style={{ color: 'var(--accent)' }}>{fmt(valeurVente)}</b>
          </p>
        </div>
        <button className="btn" onClick={ouvrirCreation}>+ Nouveau produit</button>
      </div>

      {erreur && !ouvert && <div className="error-msg">{erreur}</div>}

      <div className="table-wrap">
        {liste.length === 0 ? (
          <div className="empty">Aucun produit. Ajoutez vos mèches pour suivre votre stock.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Produit</th>
                <th>Prix d'achat</th>
                <th>Prix de vente</th>
                <th>Bénéfice / unité</th>
                <th>En stock</th>
                <th>Valeur stock</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {liste.map((p) => (
                <tr key={p.id}>
                  <td>
                    <b>{p.nom}</b>
                    {p.description && (
                      <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{p.description}</div>
                    )}
                  </td>
                  <td>{fmt(p.prix_achat)}</td>
                  <td>{fmt(p.prix_vente)}</td>
                  <td className="amount-in">{fmt(p.prix_vente - p.prix_achat)}</td>
                  <td>
                    <span className={`badge ${p.quantite_stock > 0 ? 'blue' : 'red'}`}>
                      {p.quantite_stock}
                    </span>
                  </td>
                  <td>{fmt(p.prix_achat * p.quantite_stock)}</td>
                  <td>
                    <button className="btn small secondary" onClick={() => ouvrirEdition(p)}>
                      Modifier
                    </button>{' '}
                    <button className="btn danger" onClick={() => supprimer(p.id)}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {ouvert && (
        <Modal
          titre={enEdition ? `Modifier — ${enEdition.nom}` : 'Nouveau produit'}
          onClose={() => setOuvert(false)}
        >
          {erreur && <div className="error-msg">{erreur}</div>}
          <form onSubmit={enregistrer}>
            <div className="form-group">
              <label>Nom du produit (ex : Mèche brésilienne 30 pouces)</label>
              <input required value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Description (facultatif)</label>
              <input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Prix d'achat (FCFA)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={form.prix_achat}
                  onChange={(e) => setForm({ ...form, prix_achat: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Prix de vente (FCFA)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={form.prix_vente}
                  onChange={(e) => setForm({ ...form, prix_vente: e.target.value })}
                />
              </div>
            </div>
            <div className="form-group">
              <label>Quantité en stock</label>
              <input
                type="number"
                min="0"
                required
                value={form.quantite_stock}
                onChange={(e) => setForm({ ...form, quantite_stock: e.target.value })}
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
