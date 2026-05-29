import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "../module-common.css"
import "./Pagos.css"
import ConfirmModal from "../confirm-modal/ConfirmModal"
import Toast from "../toast/Toast"

const API = "https://tworkplate-api.onrender.com/api/pagos"
const API_CITAS = "https://tworkplate-api.onrender.com/api/citas"

const initialForm = {
  id_cita: "",
  monto_total: "",
  metodo_pago: "Efectivo",
}

export default function Pagos() {
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalMode, setModalMode] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [toast, setToast] = useState({ message: "", type: "success" })
  const [citas, setCitas] = useState([])

  const token = localStorage.getItem("token")

  const fetchItems = async () => {
    setLoading(true)
    try {
      const res = await fetch(API, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setItems(data.data)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  const fetchCitas = async () => {
    try {
      const res = await fetch(API_CITAS, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setCitas(data.data)
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    fetchItems()
    fetchCitas()
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const openCreateModal = async () => {
    setForm(initialForm)
    setEditingId(null)
    setError("")
    setModalMode("create")
    await fetchCitas()
  }

  const openViewModal = async (id) => {
    setError("")
    setSaving(true)
    setModalMode("view")
    setForm(initialForm)
    try {
      const res = await fetch(`${API}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || data.error || "Error al obtener pago")
      const p = data.data || data
      setForm({
        id_cita: p.id_cita ?? "",
        monto_total: p.monto_total ?? "",
        metodo_pago: p.metodo_pago || "",
      })
      setEditingId(id)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const openEditModal = async (id) => {
    setError("")
    setSaving(true)
    setModalMode("edit")
    setForm(initialForm)
    try {
      const res = await fetch(`${API}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || data.error || "Error al obtener pago")
      const p = data.data || data
      setForm({
        id_cita: p.id_cita ?? "",
        monto_total: p.monto_total ?? "",
        metodo_pago: p.metodo_pago || "",
      })
      setEditingId(id)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const closeModal = () => {
    setModalMode(null)
    setEditingId(null)
    setForm(initialForm)
    setError("")
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setError("")
    setSaving(true)
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id_cita: Number(form.id_cita),
          monto_total: Number(form.monto_total),
          metodo_pago: form.metodo_pago,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || data.error || "Error al registrar pago")
      closeModal()
      setToast({ message: "Pago registrado exitosamente", type: "success" })
      fetchItems()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = async (e) => {
    e.preventDefault()
    setError("")
    setSaving(true)
    try {
      const res = await fetch(`${API}/${editingId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          monto_total: Number(form.monto_total),
          metodo_pago: form.metodo_pago,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || data.error || "Error al actualizar pago")
      closeModal()
      setToast({ message: "Pago actualizado exitosamente", type: "success" })
      fetchItems()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = (id) => {
    setConfirmDelete(id)
  }

  const executeDelete = async () => {
    const id = confirmDelete
    setConfirmDelete(null)
    try {
      const res = await fetch(`${API}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || data.error || "Error al eliminar pago")
      setToast({ message: "Pago eliminado exitosamente", type: "success" })
      fetchItems()
    } catch (err) {
      setToast({ message: err.message, type: "error" })
    }
  }

  const formatFecha = (fh) => {
    if (!fh) return "—"
    const d = new Date(fh)
    if (isNaN(d.getTime())) return fh
    return d.toLocaleDateString("es-MX", {
      year: "numeric", month: "short", day: "numeric",
    })
  }

  return (
    <div className="module-page">
      <button className="module-back" onClick={() => navigate("/dashboard")}>
        <span className="module-back__arrow">&larr;</span> Volver al inicio
      </button>
      <div className="module-header">
        <div className="header-description">
          <h1>Pagos</h1>
          <p>Registro de pagos y facturación</p>
        </div>
        <button className="module-btn module-btn--primary" onClick={openCreateModal}>
          + Registrar pago
        </button>
      </div>

      <div className="module-card">
        <table className="module-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Cita</th>
              <th>Paciente</th>
              <th>Monto total</th>
              <th>Método de pago</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: "2rem" }}>
                  <span className="loading-text">
                    <span className="spinner spinner--sm" />
                    Cargando...
                  </span>
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: "2rem" }}>No hay pagos registrados</td>
              </tr>
            ) : (
              items.map((p) => (
                <tr key={p.id_pago}>
                  <td>{p.id_pago}</td>
                  <td>#{p.id_cita}</td>
                  <td>{p.paciente}</td>
                  <td>${(p.monto_total ?? 0).toLocaleString("es-MX", { minimumFractionDigits: 2 })}</td>
                  <td>{p.metodo_pago}</td>
                  <td>{formatFecha(p.fecha_pago || p.created_at)}</td>
                  <td>
                    <div className="module-actions">
                      <button
                        className="module-btn module-btn--sm module-btn--outline"
                        onClick={() => openViewModal(p.id_pago)}
                      >
                        Ver
                      </button>
                      <button
                        className="module-btn module-btn--sm module-btn--warning"
                        onClick={() => openEditModal(p.id_pago)}
                      >
                        Editar
                      </button>
                      <button
                        className="module-btn module-btn--sm module-btn--danger"
                        onClick={() => handleDelete(p.id_pago)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalMode === "create" && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Registrar pago</h2>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <form onSubmit={handleCreate}>
              {error && <div className="modal-error">{error}</div>}
              <div className="modal-body">
                <div className="form-group">
                  <label>Cita</label>
                  <select name="id_cita" value={form.id_cita} onChange={handleChange} required>
                    <option value="">Seleccionar cita</option>
                    {citas
                      .filter((c) => c.estado === "Completada")
                      .map((c) => (
                        <option key={c.id_cita} value={c.id_cita}>
                          #{c.id_cita} — {c.paciente} — {c.fecha_hora?.split("T")[0] || ""}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Monto total</label>
                  <input
                    type="number"
                    name="monto_total"
                    value={form.monto_total}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Método de pago</label>
                  <select name="metodo_pago" value={form.metodo_pago} onChange={handleChange} required>
                    <option>Efectivo</option>
                    <option>Tarjeta</option>
                    <option>Transferencia</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="module-btn module-btn--outline" onClick={closeModal}>Cancelar</button>
                <button type="submit" className="module-btn module-btn--primary" disabled={saving}>
                  {saving ? <><span className="spinner spinner--sm" /> Guardando...</> : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalMode === "view" && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Detalle de pago #{editingId || ""}</h2>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            {error && !saving && <div className="modal-error">{error}</div>}
            {saving ? (
              <div className="modal-body" style={{ textAlign: "center", padding: "2rem" }}>
                <span className="loading-text">
                  <span className="spinner spinner--sm" />
                  Cargando...
                </span>
              </div>
            ) : (
              <div className="modal-body">
                <div className="detalle-grid">
                  <div className="detalle-item">
                    <span className="detalle-label">Cita</span>
                    <p className="detalle-value">#{form.id_cita}</p>
                  </div>
                  <div className="detalle-item">
                    <span className="detalle-label">Monto total</span>
                    <p className="detalle-value">${Number(form.monto_total).toLocaleString("es-MX", { minimumFractionDigits: 2 })}</p>
                  </div>
                  <div className="detalle-item">
                    <span className="detalle-label">Método de pago</span>
                    <p className="detalle-value">{form.metodo_pago}</p>
                  </div>
                </div>
              </div>
            )}
            <div className="modal-footer">
              <button type="button" className="module-btn module-btn--outline" onClick={closeModal}>Cerrar</button>
            </div>
          </div>
        </div>
      )}

      {modalMode === "edit" && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Editar pago #{editingId || ""}</h2>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            {error && !saving && <div className="modal-error">{error}</div>}
            {saving ? (
              <div className="modal-body" style={{ textAlign: "center", padding: "2rem" }}>
                <span className="loading-text">
                  <span className="spinner spinner--sm" />
                  Cargando...
                </span>
              </div>
            ) : (
              <form onSubmit={handleEdit}>
                <div className="modal-body">
                  <div className="form-group">
                    <label>Monto total</label>
                    <input
                      type="number"
                      name="monto_total"
                      value={form.monto_total}
                      onChange={handleChange}
                      step="0.01"
                      min="0"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Método de pago</label>
                    <select name="metodo_pago" value={form.metodo_pago} onChange={handleChange} required>
                      <option>Efectivo</option>
                      <option>Tarjeta</option>
                      <option>Transferencia</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="module-btn module-btn--outline" onClick={closeModal}>Cancelar</button>
                  <button type="submit" className="module-btn module-btn--primary" disabled={saving}>
                    {saving ? "Guardando..." : "Guardar"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmDelete !== null}
        title="Eliminar pago"
        message="¿Estás seguro de eliminar este pago? Esta acción es permanente."
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        danger
        onConfirm={executeDelete}
        onCancel={() => setConfirmDelete(null)}
      />
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
    </div>
  )
}
