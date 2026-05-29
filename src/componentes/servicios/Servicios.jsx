import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "../module-common.css"
import "./Servicios.css"
import ConfirmModal from "../confirm-modal/ConfirmModal"
import Toast from "../toast/Toast"

const API = "https://tworkplate-api.onrender.com/api/servicios"

const initialForm = {
  nombre_servicio: "",
  descripcion: "",
  costo: "",
  duracion_estimada: "",
}

export default function Servicios() {
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalMode, setModalMode] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [error, setError] = useState("")
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [toast, setToast] = useState({ message: "", type: "success" })

  const token = localStorage.getItem("token")

  const fetchItems = async () => {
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

  useEffect(() => {
    fetchItems()
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const openCreateModal = () => {
    setForm(initialForm)
    setEditingId(null)
    setError("")
    setModalMode("create")
  }

  const openEditModal = async (id) => {
    setError("")
    setSaving(true)
    setModalMode("edit")
    try {
      const res = await fetch(`${API}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al obtener servicio")
      const s = data.data
      setForm({
        nombre_servicio: s.nombre_servicio || "",
        descripcion: s.descripcion || "",
        costo: s.costo ?? "",
        duracion_estimada: s.duracion_estimada ?? "",
      })
      setEditingId(id)
    } catch (err) {
      setError(err.message)
      setModalMode(null)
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
          nombre_servicio: form.nombre_servicio,
          descripcion: form.descripcion,
          costo: Number(form.costo),
          duracion_estimada: Number(form.duracion_estimada),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al crear servicio")
      closeModal()
      setToast({ message: "Servicio creado exitosamente", type: "success" })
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
          costo: Number(form.costo),
          duracion_estimada: Number(form.duracion_estimada),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al actualizar servicio")
      closeModal()
      setToast({ message: "Servicio actualizado exitosamente", type: "success" })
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
    setDeleting(id)
    try {
      const res = await fetch(`${API}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.status === 409) {
        const data = await res.json()
        setToast({ message: data.message || "No se puede eliminar: el servicio tiene citas asociadas", type: "error" })
        return
      }
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al eliminar servicio")
      setToast({ message: "Servicio eliminado exitosamente", type: "success" })
      fetchItems()
    } catch (err) {
      setToast({ message: err.message, type: "error" })
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="module-page">
      <button className="module-back" onClick={() => navigate("/dashboard")}>
        <span className="module-back__arrow">&larr;</span> Volver al inicio
      </button>
      <div className="module-header">
        <div className="header-description">
          <h1>Servicios</h1>
          <p>Catálogo de servicios ofrecidos por la clínica</p>
        </div>
        <button className="module-btn module-btn--primary" onClick={openCreateModal}>
          + Nuevo servicio
        </button>
      </div>

      <div className="module-card">
        <table className="module-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Servicio</th>
              <th>Descripción</th>
              <th>Costo</th>
              <th>Duración (min)</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: "2rem" }}>
                  <span className="loading-text">
                    <span className="spinner spinner--sm" />
                    Cargando...
                  </span>
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: "2rem" }}>No hay servicios registrados</td>
              </tr>
            ) : (
              items.map((s) => (
                <tr key={s.id_servicio}>
                  <td>{s.id_servicio}</td>
                  <td>{s.nombre_servicio}</td>
                  <td>{s.descripcion}</td>
                  <td>${Number(s.costo).toLocaleString()}</td>
                  <td>{s.duracion_estimada}</td>
                  <td>
                    <div className="module-actions">
                      <button
                        className="module-btn module-btn--sm module-btn--outline"
                        onClick={() => openEditModal(s.id_servicio)}
                      >
                        Editar
                      </button>
                      <button
                        className="module-btn module-btn--sm module-btn--danger"
                        onClick={() => handleDelete(s.id_servicio)}
                        disabled={deleting === s.id_servicio}
                      >
                        {deleting === s.id_servicio ? <span className="spinner spinner--sm" /> : "Eliminar"}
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
              <h2>Nuevo servicio</h2>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <form onSubmit={handleCreate}>
              {error && <div className="modal-error">{error}</div>}
              <div className="modal-body">
                <div className="form-group">
                  <label>Nombre del servicio</label>
                  <input name="nombre_servicio" value={form.nombre_servicio} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Descripción</label>
                  <textarea name="descripcion" value={form.descripcion} onChange={handleChange} rows={3} />
                </div>
                <div className="form-group">
                  <label>Costo ($)</label>
                  <input type="number" step="0.01" min="0" name="costo" value={form.costo} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Duración estimada (minutos)</label>
                  <input type="number" min="1" name="duracion_estimada" value={form.duracion_estimada} onChange={handleChange} required />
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

      {modalMode === "edit" && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Editar servicio</h2>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <form onSubmit={handleEdit}>
              {error && <div className="modal-error">{error}</div>}
              <div className="modal-body">
                <div className="form-group">
                  <label>Nombre del servicio</label>
                  <input name="nombre_servicio" value={form.nombre_servicio} disabled />
                </div>
                <div className="form-group">
                  <label>Descripción</label>
                  <textarea name="descripcion" value={form.descripcion} disabled rows={3} />
                </div>
                <div className="form-group">
                  <label>Costo ($)</label>
                  <input type="number" step="0.01" min="0" name="costo" value={form.costo} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Duración estimada (minutos)</label>
                  <input type="number" min="1" name="duracion_estimada" value={form.duracion_estimada} onChange={handleChange} required />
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

      <ConfirmModal
        open={confirmDelete !== null}
        title="Eliminar servicio"
        message="¿Estás seguro de eliminar este servicio?"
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
