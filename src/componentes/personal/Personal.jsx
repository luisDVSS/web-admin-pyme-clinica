import { useState, useEffect, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import "../module-common.css"
import "./Personal.css"
import ConfirmModal from "../confirm-modal/ConfirmModal"
import Toast from "../toast/Toast"

const API = "https://tworkplate-api.onrender.com/api/empleados"

const initialForm = {
  nombre_completo: "",
  apellidos: "",
  tipo_empleado: "Recepcionista",
  fecha_contratacion: "",
  email: "",
  telefono: "",
  estado: "Activo",
}

export default function Personal() {
  const navigate = useNavigate()
  const [empleados, setEmpleados] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalMode, setModalMode] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [error, setError] = useState("")
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [confirmEdit, setConfirmEdit] = useState(false)
  const [originalForm, setOriginalForm] = useState(null)
  const [toast, setToast] = useState({ message: "", type: "success" })

  const token = localStorage.getItem("token")

  const fetchEmpleados = async () => {
    try {
      const res = await fetch(API, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setEmpleados(data.data)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEmpleados()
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
      if (!res.ok) throw new Error(data.message || "Error al obtener empleado")
      const emp = data.data
      const loaded = {
        nombre_completo: emp.nombre_completo || "",
        apellidos: emp.apellidos || "",
        tipo_empleado: emp.tipo_empleado || "",
        fecha_contratacion: emp.fecha_contratacion || "",
        email: emp.email || "",
        telefono: emp.telefono || "",
        estado: emp.estado || "Activo",
      }
      setForm(loaded)
      setOriginalForm(loaded)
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
    setOriginalForm(null)
    setError("")
    setConfirmEdit(false)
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
      if (!res.ok) throw new Error(data.message || "Error al crear empleado")
      closeModal()
      fetchEmpleados()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = async (e) => {
    e.preventDefault()
    setError("")

    const changed = {}
    if (form.nombre_completo !== originalForm?.nombre_completo) changed.nombre_completo = form.nombre_completo
    if (form.telefono !== originalForm?.telefono) changed.telefono = form.telefono
    if (form.estado !== originalForm?.estado) changed.estado = form.estado

    if (Object.keys(changed).length === 0) {
      closeModal()
      return
    }

    setConfirmEdit(true)
  }

  const executeEdit = async () => {
    setConfirmEdit(false)
    setSaving(true)
    try {
      const res = await fetch(`${API}/${editingId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nombre_completo: form.nombre_completo,
          telefono: form.telefono,
          estado: form.estado,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al actualizar empleado")
      closeModal()
      fetchEmpleados()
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
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al desactivar empleado")
      setToast({ message: "Empleado dado de baja exitosamente", type: "success" })
      fetchEmpleados()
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
          <h1>Personal & Accesos</h1>
          <p>Usuarios del sistema con sus roles y permisos</p>
        </div>
        <button className="module-btn module-btn--primary" onClick={openCreateModal}>
          + Nuevo usuario
        </button>
      </div>

      <div className="module-card">
        <table className="module-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre completo</th>
              <th>Tipo</th>
              <th>Email</th>
              <th>Teléfono</th>
              <th>Estado</th>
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
            ) : empleados.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: "2rem" }}>
                  No hay empleados registrados
                </td>
              </tr>
            ) : (
              empleados.map((emp) => (
                <tr key={emp.id_empleado}>
                  <td>{emp.id_empleado}</td>
                  <td>{emp.nombre_completo} {emp.apellidos}</td>
                  <td>
                    <span className={`module-badge ${
                      emp.tipo_empleado === "Administrador"
                        ? "module-badge--active"
                        : emp.tipo_empleado === "Medico"
                        ? "module-badge--pending"
                        : ""
                    }`}>
                      {emp.tipo_empleado}
                    </span>
                  </td>
                  <td>{emp.email}</td>
                  <td>{emp.telefono}</td>
                  <td>
                    <span className={`module-badge ${
                      emp.estado === "Activo"
                        ? "module-badge--active"
                        : "module-badge--inactive"
                    }`}>
                      {emp.estado}
                    </span>
                  </td>
                  <td>
                    <div className="module-actions">
                      <button
                        className="module-btn module-btn--sm module-btn--outline"
                        onClick={() => openEditModal(emp.id_empleado)}
                      >
                        Editar
                      </button>
                      <button
                        className="module-btn module-btn--sm module-btn--danger"
                        onClick={() => handleDelete(emp.id_empleado)}
                        disabled={deleting === emp.id_empleado}
                      >
                        {deleting === emp.id_empleado ? "..." : "Eliminar"}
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
              <h2>Nuevo usuario</h2>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <form onSubmit={handleCreate}>
              {error && <div className="modal-error">{error}</div>}
              <div className="modal-body">
                <div className="form-group">
                  <label>Nombre completo</label>
                  <input name="nombre_completo" value={form.nombre_completo} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Apellidos</label>
                  <input name="apellidos" value={form.apellidos} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Tipo de empleado</label>
                  <select name="tipo_empleado" value={form.tipo_empleado} onChange={handleChange}>
                    <option>Administrador</option>
                    <option>Recepcionista</option>
                    <option>Medico</option>
                    <option>Otro</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Fecha de contratación</label>
                  <input type="date" name="fecha_contratacion" value={form.fecha_contratacion} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" name="email" value={form.email} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Teléfono</label>
                  <input name="telefono" value={form.telefono} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Estado</label>
                  <select name="estado" value={form.estado} onChange={handleChange}>
                    <option>Activo</option>
                    <option>Inactivo</option>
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

      {modalMode === "edit" && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Editar usuario</h2>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <form onSubmit={handleEdit}>
              {error && <div className="modal-error">{error}</div>}
              <div className="modal-body">
                <div className="form-group">
                  <label>Nombre completo</label>
                  <input name="nombre_completo" value={form.nombre_completo} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Apellidos</label>
                  <input name="apellidos" value={form.apellidos} disabled />
                </div>
                <div className="form-group">
                  <label>Tipo de empleado</label>
                  <input name="tipo_empleado" value={form.tipo_empleado} disabled />
                </div>
                <div className="form-group">
                  <label>Fecha de contratación</label>
                  <input name="fecha_contratacion" value={form.fecha_contratacion} disabled />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" name="email" value={form.email} disabled />
                </div>
                <div className="form-group">
                  <label>Teléfono</label>
                  <input name="telefono" value={form.telefono} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Estado</label>
                  <select name="estado" value={form.estado} onChange={handleChange}>
                    <option>Activo</option>
                    <option>Inactivo</option>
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

      <ConfirmModal
        open={confirmDelete !== null}
        title="Desactivar empleado"
        message="¿Estás seguro de desactivar este empleado? Cambiará su estado a Inactivo."
        confirmLabel="Desactivar"
        cancelLabel="Cancelar"
        danger
        onConfirm={executeDelete}
        onCancel={() => setConfirmDelete(null)}
      />
      <ConfirmModal
        open={confirmEdit}
        title="Guardar cambios"
        message="¿Estás seguro de guardar los cambios realizados?"
        confirmLabel="Guardar"
        cancelLabel="Cancelar"
        onConfirm={executeEdit}
        onCancel={() => setConfirmEdit(false)}
      />
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
    </div>
  )
}
