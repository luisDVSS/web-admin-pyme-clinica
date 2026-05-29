import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "../module-common.css"
import "./Especialidades.css"
import ConfirmModal from "../confirm-modal/ConfirmModal"
import Toast from "../toast/Toast"

const API = "https://tworkplate-api.onrender.com/api/especialidades"

const initialForm = { nombre: "", descripcion: "" }

export default function Especialidades() {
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
      if (!res.ok) throw new Error(data.message || "Error al obtener especialidad")
      setForm({ nombre: data.data.nombre || "", descripcion: data.data.descripcion || "" })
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
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al crear especialidad")
      closeModal()
      setToast({ message: "Especialidad creada exitosamente", type: "success" })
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
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al actualizar especialidad")
      closeModal()
      setToast({ message: "Especialidad actualizada exitosamente", type: "success" })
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
        setToast({ message: data.message || "No se puede eliminar: especialidad vinculada a un médico activo", type: "error" })
        return
      }
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al eliminar especialidad")
      setToast({ message: "Especialidad eliminada exitosamente", type: "success" })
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
          <h1>Especialidades</h1>
          <p>Catálogo de especialidades médicas</p>
        </div>
        <button className="module-btn module-btn--primary" onClick={openCreateModal}>
          + Nueva especialidad
        </button>
      </div>

      <div className="module-card">
        <table className="module-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Descripción</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} style={{ textAlign: "center", padding: "2rem" }}>
                  <span className="loading-text">
                    <span className="spinner spinner--sm" />
                    Cargando...
                  </span>
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ textAlign: "center", padding: "2rem" }}>No hay especialidades registradas</td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id_especialidad}>
                  <td>{item.id_especialidad}</td>
                  <td>{item.nombre}</td>
                  <td>{item.descripcion}</td>
                  <td>
                    <div className="module-actions">
                      <button
                        className="module-btn module-btn--sm module-btn--outline"
                        onClick={() => openEditModal(item.id_especialidad)}
                      >
                        Editar
                      </button>
                      <button
                        className="module-btn module-btn--sm module-btn--danger"
                        onClick={() => handleDelete(item.id_especialidad)}
                        disabled={deleting === item.id_especialidad}
                      >
                        {deleting === item.id_especialidad ? <span className="spinner spinner--sm" /> : "Eliminar"}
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
              <h2>Nueva especialidad</h2>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <form onSubmit={handleCreate}>
              {error && <div className="modal-error">{error}</div>}
              <div className="modal-body">
                <div className="form-group">
                  <label>Nombre</label>
                  <input name="nombre" value={form.nombre} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Descripción</label>
                  <textarea name="descripcion" value={form.descripcion} onChange={handleChange} rows={3} />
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
              <h2>Editar especialidad</h2>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <form onSubmit={handleEdit}>
              {error && <div className="modal-error">{error}</div>}
              <div className="modal-body">
                <div className="form-group">
                  <label>Nombre</label>
                  <input name="nombre" value={form.nombre} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Descripción</label>
                  <textarea name="descripcion" value={form.descripcion} onChange={handleChange} rows={3} />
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
        title="Eliminar especialidad"
        message="¿Estás seguro de eliminar esta especialidad?"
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
