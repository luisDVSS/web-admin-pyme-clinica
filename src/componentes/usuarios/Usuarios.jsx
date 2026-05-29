import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "../module-common.css"
import ConfirmModal from "../confirm-modal/ConfirmModal"
import Toast from "../toast/Toast"

const API = "https://tworkplate-api.onrender.com/api/usuarios"
const API_EMP = "https://tworkplate-api.onrender.com/api/empleados"
const API_MED = "https://tworkplate-api.onrender.com/api/medicos"

const initialForm = {
  id_empleado: "",
  id_medico: "",
  nombre_usuario: "",
  password: "",
  rol: "Medico",
  estado: "Activo",
}

export default function Usuarios() {
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [empleados, setEmpleados] = useState([])
  const [medicos, setMedicos] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalMode, setModalMode] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [toast, setToast] = useState({ message: "", type: "success" })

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

  const fetchEmpleados = async () => {
    try {
      const res = await fetch(API_EMP, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setEmpleados(data.data)
    } catch {
      // ignore
    }
  }

  const fetchMedicos = async () => {
    try {
      const res = await fetch(API_MED, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setMedicos(data.data)
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    fetchItems()
    fetchEmpleados()
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const openCreateModal = async () => {
    setForm(initialForm)
    setEditingId(null)
    setError("")
    setModalMode("create")
    await Promise.all([fetchEmpleados(), fetchMedicos()])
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
      if (!res.ok) throw new Error(data.message || "Error al obtener usuario")
      const u = data.data
      setForm({
        id_empleado: u.id_empleado || "",
        id_medico: u.id_medico || "",
        nombre_usuario: u.nombre_usuario || "",
        password: "",
        rol: u.rol || "",
        estado: u.estado || "Activo",
      })
      setEditingId(id)
      await fetchEmpleados()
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
          id_empleado: Number(form.id_empleado),
          ...(form.rol === "Medico" && { id_medico: Number(form.id_empleado) }),
          nombre_usuario: form.nombre_usuario,
          password: form.password,
          rol: form.rol,
          estado: form.estado,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al crear usuario")
      closeModal()
      setToast({ message: "Usuario creado exitosamente", type: "success" })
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
        nombre_usuario: form.nombre_usuario,
        rol: form.rol,
        estado: form.estado,
      }
      if (form.password) body.password = form.password

      const res = await fetch(`${API}/${editingId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al actualizar usuario")
      closeModal()
      setToast({ message: "Usuario actualizado exitosamente", type: "success" })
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
      if (!res.ok) throw new Error(data.message || "Error al eliminar usuario")
      setToast({ message: "Usuario eliminado exitosamente", type: "success" })
      fetchItems()
    } catch (err) {
      setToast({ message: err.message, type: "error" })
    }
  }

  const empleadoNombre = (id) => {
    const emp = empleados.find((e) => e.id_empleado === id)
    return emp ? `${emp.nombre_completo} ${emp.apellidos || ""}`.trim() : "—"
  }

  return (
    <div className="module-page">
      <button className="module-back" onClick={() => navigate("/dashboard")}>
        <span className="module-back__arrow">&larr;</span> Volver al inicio
      </button>
      <div className="module-header">
        <div className="header-description">
          <h1>Usuarios del Sistema</h1>
          <p>Credenciales de acceso para empleados</p>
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
              <th>Usuario</th>
              <th>Empleado</th>
              <th>Rol</th>
              <th>Estado</th>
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
                <td colSpan={6} style={{ textAlign: "center", padding: "2rem" }}>
                  No hay usuarios registrados
                </td>
              </tr>
            ) : (
              items.map((u) => (
                <tr key={u.id_usuario}>
                  <td>{u.id_usuario}</td>
                  <td>{u.nombre_usuario}</td>
                  <td>{u.empleado?.nombre_completo ? `${u.empleado.nombre_completo} ${u.empleado.apellidos || ""}`.trim() : (typeof u.empleado === "string" ? u.empleado : empleadoNombre(u.id_empleado))}</td>
                  <td>
                    <span className={`module-badge ${
                      u.rol === "Administrador"
                        ? "module-badge--active"
                        : u.rol === "Medico"
                        ? "module-badge--pending"
                        : ""
                    }`}>
                      {u.rol}
                    </span>
                  </td>
                  <td>
                    <span className={`module-badge ${
                      u.estado === "Activo"
                        ? "module-badge--active"
                        : "module-badge--inactive"
                    }`}>
                      {u.estado}
                    </span>
                  </td>
                  <td>
                    <div className="module-actions">
                      <button
                        className="module-btn module-btn--sm module-btn--warning"
                        onClick={() => openEditModal(u.id_usuario)}
                      >
                        Editar
                      </button>
                      <button
                        className="module-btn module-btn--sm module-btn--danger"
                        onClick={() => handleDelete(u.id_usuario)}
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
              <h2>Nuevo usuario del sistema</h2>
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
                          #{e.id_empleado} — {e.nombre_completo} {e.apellidos || ""} ({e.tipo_empleado})
                        </option>
                      ))}
                    </select>
                  </div>
                <div className="form-group">
                  <label>Nombre de usuario</label>
                  <input name="nombre_usuario" value={form.nombre_usuario} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Contraseña</label>
                  <input type="password" name="password" value={form.password} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Rol</label>
                  <select name="rol" value={form.rol} onChange={handleChange}>
                    <option>Administrador</option>
                    <option>Medico</option>
                    <option>Recepcionista</option>
                  </select>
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
                  <label>Empleado</label>
                  <input value={empleadoNombre(Number(form.id_empleado))} disabled />
                </div>
                <div className="form-group">
                  <label>Nombre de usuario</label>
                  <input name="nombre_usuario" value={form.nombre_usuario} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Nueva contraseña</label>
                  <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Dejar vacío para no cambiar" />
                </div>
                <div className="form-group">
                  <label>Rol</label>
                  <select name="rol" value={form.rol} onChange={handleChange}>
                    <option>Administrador</option>
                    <option>Medico</option>
                    <option>Recepcionista</option>
                  </select>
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
        title="Eliminar usuario"
        message="¿Estás seguro de eliminar este usuario? Perderá el acceso al sistema."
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
