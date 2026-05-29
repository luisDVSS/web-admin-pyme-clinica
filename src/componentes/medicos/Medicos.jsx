import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "../module-common.css"
import "./Medicos.css"
import ConfirmModal from "../confirm-modal/ConfirmModal"
import Toast from "../toast/Toast"

const API = "https://tworkplate-api.onrender.com/api/medicos"
const API_EMP = "https://tworkplate-api.onrender.com/api/empleados"
const API_ESP = "https://tworkplate-api.onrender.com/api/especialidades"

const initialForm = {
  id_empleado: "",
  id_especialidad: "",
  cedula_profesional: "",
  nombre_completo: "",
  telefono: "",
  estado: "Activo",
}

export default function Medicos() {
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
  const [empleados, setEmpleados] = useState([])
  const [especialidades, setEspecialidades] = useState([])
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

  const fetchAux = async () => {
    try {
      const [empRes, espRes] = await Promise.all([
        fetch(API_EMP, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(API_ESP, { headers: { Authorization: `Bearer ${token}` } }),
      ])
      const empData = await empRes.json()
      const espData = await espRes.json()
      if (empData.success) setEmpleados(empData.data.filter((e) => e.tipo_empleado === "Medico"))
      if (espData.success) setEspecialidades(espData.data)
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    fetchItems()
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const openCreateModal = async () => {
    setForm(initialForm)
    setEditingId(null)
    setError("")
    setModalMode("create")
    await fetchAux()
  }

  const openEditModal = async (id) => {
    setError("")
    setSaving(true)
    setModalMode("edit")
    try {
      const [res, espRes] = await Promise.all([
        fetch(`${API}/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(API_ESP, { headers: { Authorization: `Bearer ${token}` } }),
      ])
      const data = await res.json()
      const espData = await espRes.json()
      if (!res.ok) throw new Error(data.message || "Error al obtener médico")
      if (espData.success) setEspecialidades(espData.data)
      const m = data.data
      setForm({
        id_empleado: m.id_empleado || "",
        id_especialidad: m.id_especialidad || "",
        cedula_profesional: m.cedula_profesional || "",
        nombre_completo: m.nombre_completo || "",
        telefono: m.telefono || "",
        estado: m.estado || "Activo",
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
          id_medico: Number(form.id_empleado),
          id_especialidad: Number(form.id_especialidad),
          cedula_profesional: form.cedula_profesional,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al crear médico")
      closeModal()
      setToast({ message: "Médico registrado exitosamente", type: "success" })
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
      const body = {
        id_especialidad: Number(form.id_especialidad),
        cedula_profesional: form.cedula_profesional,
        nombre_completo: form.nombre_completo,
        telefono: form.telefono,
        estado: form.estado,
      }
      const res = await fetch(`${API}/${editingId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al actualizar médico")
      closeModal()
      setToast({ message: "Médico actualizado exitosamente", type: "success" })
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
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al desactivar médico")
      setToast({ message: "Médico desactivado exitosamente", type: "success" })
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
          <h1>Médicos</h1>
          <p>Empleados de salud registrados en la clínica</p>
        </div>
        <button className="module-btn module-btn--primary" onClick={openCreateModal}>
          + Agregar médico
        </button>
      </div>

      <div className="module-card">
        <table className="module-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre completo</th>
              <th>Cédula profesional</th>
              <th>Teléfono</th>
              <th>Especialidad</th>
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
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: "2rem" }}>No hay médicos registrados</td>
              </tr>
            ) : (
              items.map((m) => (
                <tr key={m.id_medico}>
                  <td>{m.id_medico}</td>
                  <td>{m.nombre_completo} {m.apellidos}</td>
                  <td>{m.cedula_profesional}</td>
                  <td>{m.telefono}</td>
                  <td>{m.especialidad}</td>
                  <td>
                    <span className={`module-badge ${m.estado === "Activo" ? "module-badge--active" : "module-badge--inactive"}`}>
                      {m.estado}
                    </span>
                  </td>
                  <td>
                    <div className="module-actions">
                      <button
                        className="module-btn module-btn--sm module-btn--outline"
                        onClick={() => openEditModal(m.id_medico)}
                      >
                        Editar
                      </button>
                      <button
                        className="module-btn module-btn--sm module-btn--danger"
                        onClick={() => handleDelete(m.id_medico)}
                        disabled={deleting === m.id_medico}
                      >
                        {deleting === m.id_medico ? <span className="spinner spinner--sm" /> : "Eliminar"}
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
              <h2>Agregar médico</h2>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <form onSubmit={handleCreate}>
              {error && <div className="modal-error">{error}</div>}
              <div className="modal-body">
                <div className="form-group">
                  <label>Empleado</label>
                  <select name="id_empleado" value={form.id_empleado} onChange={handleChange} required>
                    <option value="">Seleccionar empleado</option>
                    {empleados.map((e) => (
                      <option key={e.id_empleado} value={e.id_empleado}>
                        {e.nombre_completo} {e.apellidos}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Especialidad</label>
                  <select name="id_especialidad" value={form.id_especialidad} onChange={handleChange} required>
                    <option value="">Seleccionar especialidad</option>
                    {especialidades.map((e) => (
                      <option key={e.id_especialidad} value={e.id_especialidad}>
                        {e.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Cédula profesional</label>
                  <input name="cedula_profesional" value={form.cedula_profesional} onChange={handleChange} required />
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
              <h2>Editar médico</h2>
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
                  <label>Teléfono</label>
                  <input name="telefono" value={form.telefono} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Especialidad</label>
                  <select name="id_especialidad" value={form.id_especialidad} onChange={handleChange} required>
                    <option value="">Seleccionar especialidad</option>
                    {especialidades.map((e) => (
                      <option key={e.id_especialidad} value={e.id_especialidad}>
                        {e.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Cédula profesional</label>
                  <input name="cedula_profesional" value={form.cedula_profesional} onChange={handleChange} required />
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
        title="Desactivar médico"
        message="¿Estás seguro de desactivar este médico? Cambiará su estado a Inactivo."
        confirmLabel="Desactivar"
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
