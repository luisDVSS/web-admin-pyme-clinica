import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "../module-common.css"
import "./Pacientes.css"
import Toast from "../toast/Toast"

const API = "https://tworkplate-api.onrender.com/api/pacientes"

const initialForm = {
  nombre: "",
  apellidos: "",
  fecha_nacimiento: "",
  telefono: "",
  email: "",
  curp: "",
  rfc: "",
}

export default function Pacientes() {
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalMode, setModalMode] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [busqueda, setBusqueda] = useState("")
  const [toast, setToast] = useState({ message: "", type: "success" })

  const token = localStorage.getItem("token")

  const fetchItems = async (q) => {
    setLoading(true)
    try {
      const url = q ? `${API}?busqueda=${encodeURIComponent(q)}` : API
      const res = await fetch(url, {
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

  const handleSearch = (e) => {
    e.preventDefault()
    fetchItems(busqueda)
  }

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
      if (!res.ok) throw new Error(data.message || "Error al obtener paciente")
      const p = data.data
      setForm({
        nombre: p.nombre || "",
        apellidos: p.apellidos || "",
        fecha_nacimiento: p.fecha_nacimiento || "",
        telefono: p.telefono || "",
        email: p.email || "",
        curp: p.curp || "",
        rfc: p.rfc || "",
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
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al crear paciente")
      closeModal()
      setToast({ message: "Paciente registrado exitosamente", type: "success" })
      fetchItems(busqueda)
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
          telefono: form.telefono,
          email: form.email,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Error al actualizar paciente")
      closeModal()
      setToast({ message: "Paciente actualizado exitosamente", type: "success" })
      fetchItems(busqueda)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="module-page">
      <button className="module-back" onClick={() => navigate("/dashboard")}>
        <span className="module-back__arrow">&larr;</span> Volver al inicio
      </button>
      <div className="module-header">
        <div className="header-description">
          <h1>Pacientes</h1>
          <p>Registro de pacientes de la clínica</p>
        </div>
        <button className="module-btn module-btn--primary" onClick={openCreateModal}>
          + Nuevo paciente
        </button>
      </div>

      <form className="search-bar" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Buscar por nombre, apellidos, CURP o RFC..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <button type="submit" className="module-btn module-btn--primary">
          Buscar
        </button>
        {busqueda && (
          <button
            type="button"
            className="module-btn module-btn--outline"
            onClick={() => { setBusqueda(""); fetchItems("") }}
          >
            Limpiar
          </button>
        )}
      </form>

      <div className="module-card">
        <table className="module-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Apellidos</th>
              <th>Teléfono</th>
              <th>Email</th>
              <th>CURP</th>
              <th>RFC</th>
              <th>Registro</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} style={{ textAlign: "center", padding: "2rem" }}>
                  <span className="loading-text">
                    <span className="spinner spinner--sm" />
                    Cargando...
                  </span>
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: "center", padding: "2rem" }}>
                  {busqueda ? "Sin resultados para esa búsqueda" : "No hay pacientes registrados"}
                </td>
              </tr>
            ) : (
              items.map((p) => (
                <tr key={p.id_paciente}>
                  <td>{p.id_paciente}</td>
                  <td>{p.nombre}</td>
                  <td>{p.apellidos}</td>
                  <td>{p.telefono}</td>
                  <td>{p.email}</td>
                  <td>{p.curp}</td>
                  <td>{p.rfc || "—"}</td>
                  <td>{p.fecha_registro ? p.fecha_registro.split("T")[0] : "—"}</td>
                  <td>
                    <div className="module-actions">
                      <button
                        className="module-btn module-btn--sm module-btn--outline"
                        onClick={() => openEditModal(p.id_paciente)}
                      >
                        Editar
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
              <h2>Nuevo paciente</h2>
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
                  <label>Apellidos</label>
                  <input name="apellidos" value={form.apellidos} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Fecha de nacimiento</label>
                  <input type="date" name="fecha_nacimiento" value={form.fecha_nacimiento} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Teléfono</label>
                  <input name="telefono" value={form.telefono} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" name="email" value={form.email} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>CURP</label>
                  <input name="curp" value={form.curp} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>RFC</label>
                  <input name="rfc" value={form.rfc} onChange={handleChange} />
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
              <h2>Editar paciente</h2>
              <button className="modal-close" onClick={closeModal}>&times;</button>
            </div>
            <form onSubmit={handleEdit}>
              {error && <div className="modal-error">{error}</div>}
              <div className="modal-body">
                <div className="form-group">
                  <label>Nombre</label>
                  <input name="nombre" value={form.nombre} disabled />
                </div>
                <div className="form-group">
                  <label>Apellidos</label>
                  <input name="apellidos" value={form.apellidos} disabled />
                </div>
                <div className="form-group">
                  <label>Fecha de nacimiento</label>
                  <input name="fecha_nacimiento" value={form.fecha_nacimiento} disabled />
                </div>
                <div className="form-group">
                  <label>Teléfono</label>
                  <input name="telefono" value={form.telefono} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" name="email" value={form.email} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>CURP</label>
                  <input name="curp" value={form.curp} disabled />
                </div>
                <div className="form-group">
                  <label>RFC</label>
                  <input name="rfc" value={form.rfc} disabled />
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

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
    </div>
  )
}
